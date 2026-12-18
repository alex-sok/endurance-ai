-- Apply independently of portal credential or permission changes.
-- These are small tables. Stop on lock contention or unexpected scale instead
-- of waiting behind traffic. Use a reviewed concurrent build on larger tables.
do $tune$
declare
  target record;
  rel regclass;
  large boolean;
  candidate regclass;
begin
  perform pg_catalog.set_config('lock_timeout','750ms',true);

  -- Don't duplicate a valid btree with the FK as its leading key.
  for target in select * from (values
    ('portal_chunks','document_id'),
    ('portal_chunks','portal_id'),
    ('portal_documents','portal_id'),
    ('portal_leads','portal_id'),
    ('portal_leads','session_id'),
    ('portal_messages','portal_id'),
    ('portal_messages','session_id')
  ) as targets(tbl,col)
  loop
    rel := pg_catalog.format('public.%I',target.tbl)::regclass;
    if exists (
      select 1 from pg_catalog.pg_index i
      join pg_catalog.pg_class c on c.oid=i.indexrelid
      join pg_catalog.pg_am am on am.oid=c.relam
      join pg_catalog.pg_attribute a on a.attrelid=i.indrelid and a.attnum=i.indkey[0]
      where i.indrelid=rel and a.attname=target.col and am.amname='btree'
        and i.indisready and i.indisvalid and i.indpred is null
    ) then continue; end if;

    if pg_catalog.pg_table_size(rel) > 32*1024*1024 then
      raise exception 'Use a concurrent index build for %',rel;
    end if;
    execute pg_catalog.format('create index %I on public.%I (%I)',
      target.tbl || '_' || target.col || '_idx',target.tbl,target.col);
  end loop;

  -- Retain site_messages_session_id_idx for session deletion cascades.
  -- Only retire the original, unused definitions on small tables. New usage,
  -- changed definitions and larger datasets all warrant another review.
  for target in select * from (values
    ('portal_chunks','embedding','ivfflat','vector_cosine_ops',0),
    ('site_leads','email','btree','text_ops',0),
    ('site_messages','created_at','btree','timestamptz_ops',3)
  ) as targets(tbl,col,method,opclass,flags)
  loop
    rel := pg_catalog.format('public.%I',target.tbl)::regclass;
    candidate := pg_catalog.to_regclass(pg_catalog.format('public.%I',target.tbl || '_' || target.col || '_idx'));
    if candidate is null then continue; end if;
    if not exists (
      select 1 from pg_catalog.pg_index i
      join pg_catalog.pg_class c on c.oid=i.indexrelid
      join pg_catalog.pg_am am on am.oid=c.relam
      join pg_catalog.pg_attribute a on a.attrelid=i.indrelid and a.attnum=i.indkey[0]
      join pg_catalog.pg_opclass o on o.oid=i.indclass[0]
      join pg_catalog.pg_stat_user_indexes s on s.indexrelid=i.indexrelid
      where i.indexrelid=candidate and i.indrelid=rel and a.attname=target.col
        and am.amname=target.method and o.opcname=target.opclass and i.indoption[0]=target.flags
        and i.indnatts=1 and i.indpred is null and s.idx_scan=0
        and i.indisvalid and i.indisready and not i.indisunique
        and not i.indisreplident and not i.indisclustered
        and (case when target.method='ivfflat' then c.reloptions=array['lists=100'] else c.reloptions is null end)
    ) then continue; end if;
    execute pg_catalog.format('select exists(select from public.%I offset 999 limit 1)',target.tbl) into large;
    if not large then
      execute pg_catalog.format('drop index %s restrict',candidate);
    end if;
  end loop;
end
$tune$;

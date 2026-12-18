-- Read-only check for missing FK lookup indexes. A covered schema returns no rows.
select f.conrelid::regclass as child_table, f.conname as foreign_key
from pg_catalog.pg_constraint f
where f.contype='f' and f.connamespace='public'::regnamespace
  and not exists (
    select from pg_catalog.pg_index i
    join pg_catalog.pg_class c on c.oid=i.indexrelid
    join pg_catalog.pg_am am on am.oid=c.relam
    where i.indrelid=f.conrelid and i.indisvalid and i.indisready
      and am.amname='btree' and i.indpred is null
      and i.indnkeyatts>=cardinality(f.conkey)
      and (i.indkey::smallint[])[0:cardinality(f.conkey)-1] @> f.conkey
  )
order by 1,2;

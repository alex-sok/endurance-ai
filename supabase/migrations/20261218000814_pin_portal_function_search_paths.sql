-- Keep the existing bodies, invoker rights, grants and trigger dependencies.
-- portal_chunks is in public. pgvector lives in extensions on Supabase and
-- in public in some local databases. Only trusted roles may create there.
do $pin$
declare
  vector_schema name;
begin
  select n.nspname into strict vector_schema
  from pg_catalog.pg_extension e
  join pg_catalog.pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'vector' and n.nspname in ('extensions', 'public');

  if exists (
    select 1 from pg_catalog.pg_namespace n
    where n.nspname in ('public', 'extensions')
      and (pg_catalog.has_schema_privilege('anon', n.oid, 'CREATE')
        or pg_catalog.has_schema_privilege('authenticated', n.oid, 'CREATE'))
  ) then
    raise exception 'Portal function lookup requires trusted schemas';
  end if;

  alter function public.set_updated_at()
    set search_path = pg_catalog, pg_temp;
  execute pg_catalog.format(
    'alter function public.match_chunks(%I.vector, uuid, integer, double precision)
       set search_path = pg_catalog, public, extensions, pg_temp',
    vector_schema
  );
end
$pin$;

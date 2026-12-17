-- Only the trusted server can select portal material. The website validates
-- the current session before returning content, sections, PDFs or search hits.
begin;
revoke all on table public.portals, public.portal_sections, public.portal_chunks
  from public, anon, authenticated;
drop policy if exists "Public can view published portals" on public.portals;
drop policy if exists "Public can view sections of published portals" on public.portal_sections;
drop policy if exists "Public can search chunks of published portals" on public.portal_chunks;
alter table public.portals enable row level security;
alter table public.portal_sections enable row level security;
alter table public.portal_chunks enable row level security;

-- Cover old and new signatures even if the extension schema differs.
do $lockdown$
declare target regprocedure;
begin
  for target in
    select p.oid::regprocedure from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='match_chunks'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', target);
    execute format('grant execute on function %s to service_role', target);
  end loop;
end
$lockdown$;
update public.portals set password_hint = null where password_hint is not null;
commit;

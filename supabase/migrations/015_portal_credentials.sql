-- Apply once, immediately after 014, during the approved portal cutover.
-- Retain every portal and section. Quarantine credentials from historical seeds.
begin;
set local lock_timeout = '5s';
alter table public.portals add column credential_epoch uuid,
  add column enroll_until timestamptz;
update public.portals set password_hash = null, is_published = false
 where slug in ('capfund1', 'general-trucking')
    or password_hash is null
    or password_hash !~ '^\$2[aby]\$(1[0-4])\$[./A-Za-z0-9]{53}$';
update public.portals set credential_epoch = gen_random_uuid() where password_hash is not null;

-- A server-controlled epoch invalidates every prior session on a credential or
-- visibility change, even after the portal is published a second time.
create function public.manage_portal_epoch() returns trigger
language plpgsql set search_path = pg_catalog as $$
begin
  if tg_op='UPDATE' and old.enroll_until is not null and new.enroll_until is null
     and new.password_hash is not null
     and (old.enroll_until <= clock_timestamp() or new.password_hash is not distinct from old.password_hash) then
    raise exception 'Enrollment cannot be completed';
  end if;
  if new.password_hash is null then
    new.enroll_until := null;
    new.credential_epoch := null;
  elsif tg_op = 'INSERT' or old.password_hash is distinct from new.password_hash
    or old.is_published is distinct from new.is_published then
    new.credential_epoch := gen_random_uuid();
  else
    new.credential_epoch := old.credential_epoch;
  end if;
  return new;
end $$;
revoke all on function public.manage_portal_epoch() from public, anon, authenticated;
create trigger manage_portal_epoch before insert or update on public.portals
for each row execute function public.manage_portal_epoch();
alter table public.portals add constraint require_portal_credential check (
  not is_published or (credential_epoch is not null and password_hash is not null
    and password_hash ~ '^\$2[aby]\$(1[0-4])\$[./A-Za-z0-9]{53}$')
);
alter table public.portals add constraint no_portal_hints check (password_hint is null);

revoke all on public.portal_documents, public.portal_events, public.portal_leads,
 public.portal_messages, public.portal_sessions, public.site_events, public.site_sessions,
 public.site_messages, public.site_leads, public.waitlist from public, anon, authenticated;
commit;

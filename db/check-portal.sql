-- Run with the database owner after 014 and 015. No row contents are returned.
begin read only;
do $check$
declare
  rel regclass;
  fn regprocedure;
  actor text;
  privilege text;
begin
  foreach rel in array array[
    'public.portals'::regclass, 'public.portal_sections', 'public.portal_documents',
    'public.portal_chunks','public.portal_events','public.portal_sessions','public.portal_messages',
    'public.portal_leads','public.site_sessions','public.site_events','public.site_messages',
    'public.site_leads','public.waitlist'
  ] loop
    if not (select relrowsecurity from pg_class where oid = rel) then
      raise exception 'Missing row security on %',rel;
    end if;
    if not has_table_privilege('service_role',rel,'SELECT') then
      raise exception 'Missing service read grant on %',rel;
    end if;
    foreach actor in array array['anon','authenticated'] loop
      foreach privilege in array array['SELECT','INSERT','UPDATE','REFERENCES'] loop
        if has_any_column_privilege(actor,rel,privilege) then
          raise exception 'Unexpected % grant to % on %',privilege,actor,rel;
        end if;
      end loop;
      if has_table_privilege(actor,rel,'DELETE,TRUNCATE,TRIGGER') then
        raise exception 'Unexpected write grant to % on %',actor,rel;
      end if;
    end loop;
  end loop;
  if not has_table_privilege('service_role','public.portals','UPDATE')
     or not has_table_privilege('service_role','public.portal_sessions','INSERT') then
    raise exception 'Missing portal enrollment privileges';
  end if;
  for fn in select oid::regprocedure from pg_proc
    where pronamespace='public'::regnamespace and proname='match_chunks'
  loop
    if has_function_privilege('anon',fn,'execute') or has_function_privilege('authenticated',fn,'execute')
       or not has_function_privilege('service_role',fn,'execute') then
      raise exception 'Incorrect search function grants';
    end if;
  end loop;
  if not found then raise exception 'Search function missing'; end if;
  if exists (select 1 from public.portals where password_hint is not null
    or (is_published and (password_hash is null or credential_epoch is null))) then
    raise exception 'Published portal credential check failed';
  end if;
  if not exists(select 1 from pg_trigger where tgrelid='public.portals'::regclass
      and tgname='manage_portal_epoch' and tgenabled in ('O','A')) then
    raise exception 'Credential invalidation trigger missing';
  end if;
end $check$;
commit;

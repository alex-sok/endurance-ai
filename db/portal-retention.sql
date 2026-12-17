-- Operator-only rehearsal. Runs as a transaction that rolls back by default.
-- Set the cutoffs to the approved values and check for holds before execution.
-- Limit to the website's secondary copies. Never delete a CRM account here.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';
create temporary table cutoffs on commit drop as
  select now() - interval '30 days' as activity, now() - interval '90 days' as leads;
delete from public.portal_leads where created_at < (select leads from cutoffs);
delete from public.site_leads where created_at < (select leads from cutoffs);
delete from public.waitlist where created_at < (select leads from cutoffs);
-- Preserve a recent inquiry independently of the session being expired.
update public.portal_leads set session_id = null
where session_id in (select id from public.portal_sessions
  where coalesce(last_seen_at,started_at) < (select activity from cutoffs));
delete from public.portal_sessions where coalesce(last_seen_at,started_at) < (select activity from cutoffs);
delete from public.site_sessions where coalesce(last_seen_at,started_at) < (select activity from cutoffs);
-- Session references cascade. Bound any old rows on newer, ongoing sessions too.
delete from public.portal_events where created_at < (select activity from cutoffs);
delete from public.site_events where created_at < (select activity from cutoffs);
delete from public.portal_messages where created_at < (select activity from cutoffs);
delete from public.site_messages where created_at < (select activity from cutoffs);
rollback;

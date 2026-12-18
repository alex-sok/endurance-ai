-- Run as the migration owner in a dedicated, empty database. Provision the
-- website_runtime LOGIN separately, with no elevated roles or schema ownership.
begin;
revoke create on schema public from public;
create schema if not exists web;
revoke all on schema web from public;
create table if not exists web.limits (
  id text primary key check (length(id)=64),
  hits integer not null,
  expires timestamptz not null
);
create table if not exists web.receipts (
  id text primary key check (length(id)=64),
  payload text not null check (octet_length(payload)<=2048),
  expires timestamptz not null
);
create index if not exists limits_expiry on web.limits(expires);
create index if not exists receipts_expiry on web.receipts(expires);
create table if not exists web.companies (
  token text primary key check (length(token)=64),
  owner text not null check (owner in ('alex','ramzy')),
  state text not null check (state in ('pending','new','existing')),
  started timestamptz not null default now()
);
alter table web.companies add column if not exists account_id uuid;
create index if not exists pending_companies on web.companies(started,owner) where state='pending';
create table if not exists web.rotation (
  singleton boolean primary key check (singleton), balance integer not null default 0
);
insert into web.rotation (singleton) values (true) on conflict do nothing;

-- Serialize only the short reservation and finalization transactions, never
-- the CRM request. Only a confirmed new CRM company changes the balance.
drop function if exists web.reserve(text);
drop function if exists web.finalize(text,boolean);
create or replace function web.reserve(company text)
returns table (host text, pending boolean, crm_id uuid)
language plpgsql security definer set search_path = pg_catalog, web as $$
declare
  delta integer;
  prior web.companies;
begin
  select balance into delta from web.rotation where singleton for update;
  select * into prior from web.companies where token=company;
  if found then
    if prior.state='pending' then
      update web.companies set started=now() where token=company;
    end if;
    return query select prior.owner, prior.state='pending', prior.account_id;
    return;
  end if;
  select delta + coalesce(sum(case when c.owner='alex' then 1 else -1 end),0)
    into delta from web.companies c where c.state='pending' and c.started > now()-interval '2 minutes';
  host := case when delta<=0 then 'alex' else 'ramzy' end;
  insert into web.companies (token,owner,state) values (company,host,'pending');
  pending := true;
  return next;
end $$;

create or replace function web.finalize(company text, is_new boolean, account uuid)
returns void language plpgsql security definer set search_path = pg_catalog, web as $$
declare assigned text;
begin
  perform 1 from web.rotation where singleton for update;
  update web.companies set account_id=account,state=case when is_new then 'new' else 'existing' end
    where token=company and state='pending' returning owner into assigned;
  if is_new and assigned is not null then
    update web.rotation set balance=balance + case when assigned='alex' then 1 else -1 end where singleton;
  end if;
end $$;

-- Opportunistic cleanup avoids a scheduled job that would wake idle compute.
create or replace function web.expire_records()
returns trigger language plpgsql security definer set search_path = pg_catalog, web as $$
begin
  if random() < 0.05 then
    delete from web.receipts where expires <= now();
    delete from web.limits where expires <= now();
    delete from web.companies where state='pending' and started < now()-interval '7 days';
  end if;
  return null;
end $$;
create or replace trigger expire_records after insert on web.limits
  for each statement execute function web.expire_records();

revoke all on all tables in schema web from public;
revoke all on all functions in schema web from public;
grant usage on schema web to website_runtime;
grant select,insert,update on web.limits to website_runtime;
grant select,insert,update,delete on web.receipts to website_runtime;
grant execute on function web.reserve(text),web.finalize(text,boolean,uuid) to website_runtime;
commit;

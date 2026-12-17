-- Retained for schema compatibility. No hints are populated.
alter table portals add column if not exists password_hint text;

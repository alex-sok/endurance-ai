-- Provision access through the administrative service after migration.
update portals set is_published = false, password_hash = null
where slug = 'capfund1';

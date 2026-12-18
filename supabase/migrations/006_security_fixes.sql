-- Passwords are provisioned outside migrations. Full grants are restricted in 014.
revoke select (password_hash) on portals from anon;

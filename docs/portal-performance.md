# Portal query performance

A website deployment does not apply either the [index migration](../supabase/migrations/20261218002353_tune_portal_indexes.sql) or [Auth pool configuration](../db/auth-pool.json). The website’s Neon database is separate from the Supabase database used by portal search and Auth. Target only the intended Supabase project and preserve the existing site permissions. The isolated tests run with `node --test --test-force-exit scripts/portal-performance.test.mjs`.

## Connection allocation

The reviewed database limit is 60. Supabase Auth [calculates the cap](https://github.com/supabase/auth/blob/master/internal/storage/dial.go) by truncating the chosen percentage of `max_connections`. At 17%, the limit stays at ten today and scales to twenty at 120. Check `show max_connections` before changing an environment with different sizing.

For an authorized project, set **Authentication → Performance** to a percentage of 17. The [Management API](https://supabase.com/docs/reference/api/v1-update-auth-service-config) equivalent is to PATCH only the two properties in `db/auth-pool.json` at `/v1/projects/{ref}/config/auth`. Confirm the saved unit and amount, Auth health and sign-in availability. Restore the previous unit of `connections` and value of 10 if a regression occurs. Never put a management token in a website build.

## Index decisions

- Cover the seven missing child keys on portal chunks, documents, leads and messages. A valid, unfiltered B-tree with the same first column already covers the lookup. The migration avoids building a second one.
- Keep `site_messages_session_id_idx` even when the advisor reports zero scans. Foreign-key cascades from site sessions need the leading session key. Dropping it would create another [unindexed foreign key](https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys).
- For small collections, use exact cosine ranking after filtering by portal. The 100-list IVFFlat index had no scans. Review [vector indexing](https://github.com/pgvector/pgvector#ivfflat) again if query time grows. Monitor both latency and the quality of the ranked results.
- The site lead list orders by creation time and retains its time index. Email lookups and site-wide message time filters did not use their indexes. Reassess the message time index if scheduled retention or history queries become frequent.

The migration only retires those three reviewed index definitions with zero recorded scans on tables under 1,000 rows. Check the statistics window and current plans before applying, especially after a reset. The row and size limits are conservative rollout guards. They do not predict the optimal plan for every database.

## Verification and recovery

Apply the single migration in a quiet window. It uses a short lock timeout and stops before building a new index on a table over 32 MiB. If a table has grown, review a concurrent build separately. Never replay old seed migrations against an existing database.

Run [the coverage query](../db/check-portal-indexes.sql) as a database operator. Expect zero rows. Recheck the Supabase advisors and verify portal-filtered search and session deletion in a disposable fixture. Recently created or rarely used foreign-key indexes can appear in the [unused index](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index) report until normal traffic uses them. Keep necessary coverage and review actual plans before removing indexes.

To recover an older query plan, restore only the previously removed indexes that are needed. Run each statement separately outside a transaction, with pgvector in the search path. Check existing definitions before running these commands. Keep the foreign-key indexes unless a separate review confirms they should be removed.

```sql
create index concurrently if not exists site_leads_email_idx
  on public.site_leads(email);
create index concurrently if not exists site_messages_created_at_idx
  on public.site_messages(created_at desc);
create index concurrently if not exists portal_chunks_embedding_idx
  on public.portal_chunks using ivfflat (embedding vector_cosine_ops) with (lists=100);
```

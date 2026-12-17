# Staging release and identity

GitHub branch `staging` deploys to the Vercel custom environment `staging` at https://test.endurancelabs.ai. The public marketing routes require no login. The production branch is `main`. Keep shared production credentials out of the staging scope, including Supabase, portal secrets, marketing services, messaging and AI keys. Do not promote a staging build directly to production.

## Website data

Use a dedicated empty Postgres project. Create a login named `website_runtime` with no role memberships or schema ownership. As the migration owner, apply [the website schema](../db/001_website.sql). The runtime uses the pooled TLS connection and cannot list the company table. Its only company operations are reserve and finalize. Keep the migration owner credential off the deployment.

Set the following secrets in the staging environment only.

- `WEBSITE_DATABASE_URL` holds the restricted pooled connection.
- `WEBSITE_SESSION_SECRET` and `WEBSITE_ROUTING_SECRET` are independent random secrets of at least 32 bytes. Rotating the former invalidates active sessions, receipts and counters. Changing the latter changes the lookup keys for returning companies. Plan any rotation around pending bookings and preserve routing continuity.
- `ENDURANCE_CRM_KEY` authorizes account, contact and note writes. Staging submissions reach the existing Endurance CRM and a confirmed time sends a real invitation. Automated tests use isolated fixtures.

New company reservations balance between Alex and Ramzy. An existing CRM account keeps its owner. The routing table retains keyed company identifiers, CRM account IDs and reservations. It contains no form copy. Counters and receipts expire on read, with physical cleanup on subsequent traffic. Unfinalized routing rows age out after seven days. A booking with an uncertain outcome stays locked for one hour. Check the CRM before any manual retry.

## Private features and service credentials

Without a separate staging portal backend the private portal and admin flows fail closed. Configure `STAGING_SUPABASE_URL`, `STAGING_SUPABASE_ANON_KEY` and `STAGING_SUPABASE_SERVICE_KEY` together only for an isolated instance. Apply the portal migrations through [014](../supabase/migrations/014_private_portal_access.sql) there. Never run portal migrations against the website routing project. Admin access requires a verified email listed in `WEBSITE_ADMIN_EMAILS` and an enrolled TOTP factor. Logout revokes the active server session.

Access gates use `STAGING_LOGISTICS_PASSWORD`, `STAGING_INVESTMENTS_PASSWORD` and `COPPERLINE_PASSWORD`. Proposals use `PREVIEW_PROPOSAL_DATABASE_URL`. Integration names are `STAGING_PORTAL_PUBLISH_SECRET`, `STAGING_NOTION_API_TOKEN`, `STAGING_OPENAI_API_KEY`, `STAGING_SLACK_WEBHOOK` and `STAGING_WEBHOOK_SIGNING_KEY`. Only accept uploaded Notion attachments from approved hosts. The public staging advisor uses GPT-4.1 mini through Vercel AI Gateway with the deployment identity unless a dedicated `STAGING_XAI_API_KEY` is present. Private portal requests require the separate staging key and never take this gateway path. Public analytics require an explicit `endurance_analytics=yes` cookie and respect DNT and GPC. No marketing tracker is loaded.

For a portal webhook, send the event ID (8–128 letters, digits, underscores or hyphens) as `x-webhook-id`, Unix seconds as `x-webhook-timestamp` and a lowercase hexadecimal HMAC-SHA256 as `x-webhook-signature`. Sign the path, timestamp, event ID and exact UTF-8 request body joined by line feeds. Use a dedicated key of at least 32 bytes. The clock tolerance is five minutes. Replays on the same path are blocked for 24 hours. Delivery is at most once per ID. Investigate delivery failures before reissuing an event.

## Verification

Run these checks under Node 24 with no production environment loaded.

```sh
npm ci --ignore-scripts
npm audit
node --test --test-force-exit scripts/*.test.mjs
VERCEL_ENV=preview VERCEL_TARGET_ENV=staging npm run build
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview
```

With the restricted staging environment available, `node scripts/check-website-crm.mjs` checks the role, CRM validation and public calendar availability. It uses an empty account request that must be rejected and never confirms a slot. To regenerate mobile media, run `node scripts/optimize-media.mjs` with ffmpeg installed.

## Before a separate production release

- Rotate the two historical portal credentials and any production credentials previously shared with previews. Invalidate older sessions and review existing preview deployments and repository history. Updating the current tree does not revoke old credentials.
- Verify the active portal database grants and credential rotation in isolation. Apply migration 014 only during a separately approved rollout. Update the webhook senders to the signed format and enroll approved admins.
- Provision independent production storage, secrets and CRM access. Plan owner continuity for accounts created before the migration. Confirm the release checks against an isolated CRM and calendar before live traffic. Configure retention and deletion across any enabled analytics, CRM and notification systems.
- Keep the public staging domain separate from other previews. Review remaining preview permissions, optional toolbar injection and same-origin trusted demo upstreams. The current script policy permits inline scripts for static Next.js hydration. Test a hash or nonce policy before further tightening it.

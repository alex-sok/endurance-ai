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

Without a separate staging portal backend the private portal and admin flows fail closed. Configure `STAGING_SUPABASE_URL`, `STAGING_SUPABASE_ANON_KEY` and `STAGING_SUPABASE_SERVICE_KEY` together only for an isolated instance. Apply the portal migrations through [015](../supabase/migrations/015_portal_credentials.sql) there. Verify effective permissions with the read-only [portal check](../db/check-portal.sql). Never run portal migrations against the website routing project. Admin access requires a verified email listed in `WEBSITE_ADMIN_EMAILS` and an enrolled TOTP factor. Logout revokes the active server session.

Access gates use `STAGING_LOGISTICS_PASSWORD`, `STAGING_INVESTMENTS_PASSWORD` and `COPPERLINE_PASSWORD`. Proposals use `PREVIEW_PROPOSAL_DATABASE_URL`. Integration names are `STAGING_PORTAL_PUBLISH_SECRET`, `STAGING_NOTION_API_TOKEN`, `STAGING_OPENAI_API_KEY`, `STAGING_SLACK_WEBHOOK` and `STAGING_WEBHOOK_SIGNING_KEY`. Only accept uploaded Notion attachments from approved hosts. The public staging advisor uses GPT-4.1 mini through Vercel AI Gateway with the deployment identity unless a dedicated `STAGING_XAI_API_KEY` is present. Private portal requests require the separate staging key and never take this gateway path. Public analytics require an explicit `endurance_analytics=yes` cookie and respect DNT and GPC. No marketing tracker is loaded.

For a portal webhook, send the event ID (8–128 letters, digits, underscores or hyphens) as `x-webhook-id`, Unix seconds as `x-webhook-timestamp` and a lowercase hexadecimal HMAC-SHA256 as `x-webhook-signature`. Sign the path, timestamp, event ID and exact UTF-8 request body joined by line feeds. Use a dedicated key of at least 32 bytes. The clock tolerance is five minutes. Replays on the same path are blocked for 24 hours. Delivery is at most once per ID. Investigate delivery failures before reissuing an event.

## Verification

Run these checks under Node 24 with no production environment loaded.

```sh
npm run check:secrets
npm ci --ignore-scripts
npm audit
node --test --test-force-exit scripts/*.test.mjs
VERCEL_ENV=preview VERCEL_TARGET_ENV=staging npm run build
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview
```

With the restricted staging environment available, `node scripts/check-website-crm.mjs` checks the role, CRM validation and public calendar availability. It uses an empty account request that must be rejected and never confirms a slot. To regenerate mobile media, run `node scripts/optimize-media.mjs` with ffmpeg installed.

GitHub Actions checks pushes and pull requests to `staging` using a read-only checkout with no deployment credentials. The workflow scans the current tree for common secret formats, audits installed packages, runs the offline suite and builds the site. This runs alongside Vercel deployment. A green deployment alone does not imply that CI passed. Git history, other refs and provider-side revocation require separate review.

## Document security

Build through `npm run build`. The post-build step adds a second, hash-based script policy before the first script in each static Next document. Keep the meta tag and script bytes intact through delivery. Both that policy and the broader response header apply. Local HTML demos use a script hash policy in the response header. Dynamic booking, private Next pages and sign-in screens use a fresh nonce and no-store. Check the deployed pages in a fresh browser after any rendering or CDN changes. Legacy external demo rewrites remain trusted same-origin code. Review their ownership and content separately before exposing new upstreams.

## Portal access

An administrator sets a unique, random setup code on creation or reset. Use a password manager, at least 12 characters and at most 72 UTF-8 bytes. Share it through an approved secure channel only. Codes expire in 24 hours. The first visitor must exchange the code for a different password before receiving a session. One exchange succeeds at most. Reset the code if it expires. A password change or visibility change invalidates prior sessions. Portal access is still shared per portal. It does not verify ownership of the email entered by each visitor.

## Before an approved production rollout

1. Run `npm run check:release` with the authorized Vercel CLI. This queries binding names, scopes and branch settings without decrypting values. Keep Vercel Authentication on ordinary previews and maintain only the intended public staging domain exception. Check the test domain and an older preview anonymously after each change.
2. Treat the two historically seeded portal passwords as compromised. Revoke them, check for reuse, review access logs and coordinate credential rotation before relying on any history cleanup. Replace keys previously shared across environments, including any production keys used in development. Reissue service credentials at the provider and invalidate old sessions. Never restore the old grants, hints, credentials or exposed builds during a rollback.
3. Provision separate production website storage, independent signing and routing secrets and a scoped CRM integration using the website setup above. Preserve existing CRM ownership. Verify durable counters, duplicate booking protection and both hosts in a sandbox. Use independent credentials for gated products. Without an investments password that feature stays closed.
4. Back up the portal database and rehearse the release on an isolated copy. During an approved maintenance window, pause legacy portal access and apply [014](../supabase/migrations/014_private_portal_access.sql) and [015](../supabase/migrations/015_portal_credentials.sql) in order. Migration 015 unpublishes the two historical seeds and any portal without a supported credential. Confirm the [portal check](../db/check-portal.sql) passes before enabling access. Confirm enrollment, reset, revocation and expiry against the new backend. Reissue setup codes and republish only approved portals.
5. Set `WEBSITE_ADMIN_EMAILS` to verified, TOTP-enrolled admins and verify denial for everyone else. Configure the independent `WEBSITE_WEBHOOK_SIGNING_KEY` and update each sender to use the signing format above. Verify a delivery and replay rejection against a test sink. Advisor transcript scoring is off unless `WEBSITE_ADVISOR_SCORING=enabled` is explicitly approved in production. Keep Slack destinations restricted to the expected HTTPS webhook service.
6. Agree on legal holds and retention for website activity, CRM, notifications and backups. The [retention rehearsal](../db/portal-retention.sql) rolls back by default and is not scheduled. It models 30 days for activity and 90 days for website lead copies. Run it only on an isolated copy while evaluating those windows.
7. Review the exact production diff and all CI checks. Build fresh with production bindings only during the approved release. If a release fails, disable affected routes and restore a compatible, secured build. Verify public access, indexing, forms, scheduling, signed webhooks and authenticated flows before reopening traffic.

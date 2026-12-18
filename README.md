This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployments

Vercel builds each push to `staging` and publishes the latest successful build at [test.endurancelabs.ai](https://test.endurancelabs.ai). The project's custom staging environment tracks the exact branch name `staging`.

Production at [endurancelabs.ai](https://endurancelabs.ai) tracks `main` separately. A push to `staging` leaves production unchanged.

## Environment

`PORTAL_PUBLISH_SECRET` — server-only bearer for `POST /api/internal/portals/sections`. Unset denies every request (fail closed). Must match CRM. No production default. Do not reuse `SUPABASE_WEBHOOK_SECRET`.

## Public website release

The public release preserves existing customer portal passwords, proposal sessions and private demo cookies. It uses the current portal schema and notification sender. Do not apply the separate portal enrollment migrations or replace the sender during this release.

Mission Control requires a confirmed account on the production `WEBSITE_ADMIN_EMAILS` allowlist, a verified authenticator and a successful MFA challenge. The previous shared password and old admin cookies no longer grant access. Keep the allowlist restricted to Alex Sok and Ramzy Azar. Each must finish their own enrollment before signing in. Admin enrollment can follow the public launch.

The public forms save inquiries in Endurance CRM. Booking and company routing use the dedicated website database. Production does not require an additional waitlist table in the portal database.

The workflow runs the release build for pull requests to `main` on a disposable runner with no production credentials. Vercel tracks `main` for production. Merging is the release action. Keep the pull request in draft until launch approval.

Before release, check production binding scopes, confirm provider key rotation and a usable recovery point, and verify that the candidate includes the team's latest public work. No portal database or sender changes are needed. During verification, check that the public site is indexable, legacy admin sign-in is denied, existing client portals remain gated and disabled portals stay closed. Use approved records for any live CRM, notification or calendar check. If recovery is needed, keep administrative access closed and preserve portal restrictions. Reverting to the previous admin implementation would restore password-only access.

Run the release checks under Node 24 without production secrets loaded.

```sh
npm ci --ignore-scripts
npm run check:secrets
npm run check:release
npm audit --include=dev --audit-level=low
npm run lint -- --max-warnings=0
node --test --test-force-exit scripts/*.test.mjs
VERCEL_ENV=production VERCEL_TARGET_ENV=production npm run build
python3 scripts/check-seo.py --built-only
```

The environment check reads Vercel binding names and scopes. The tests use synthetic credentials and local fixtures. For the deployed site, run `python3 scripts/check-seo.py https://endurancelabs.ai` and recheck anonymous access to the private pages.

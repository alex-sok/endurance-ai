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

Production uses the existing Mission Control password, portal access codes, proposal sessions and private demo cookies. Portal notifications still use the existing shared webhook credential. The admin MFA, one-time portal enrollment and signed webhook changes on staging require a separate database and sender rollout. Keep these routes together at release time.

The public forms save inquiries in Endurance CRM. Booking and company routing use the dedicated website database. Production does not require an additional waitlist table in the portal database.

### Booking confirmations

The CRM owns the calendar invitation. After the website records a successful booking, Resend sends a separate HTML and plain-text confirmation from `notifications@endurancelabs.ai`. Replies go to the assigned host. The booking ID is the email idempotency key. An email failure leaves the booking intact. Check the provider before retrying an email, and never replay a booking to resend mail.

Google Calendar sends the only invitation and handles RSVPs and updates. A separate calendar file can cause Google to assign a new Meet room when imported through Apple Calendar. The branded email directs guests to the original invitation first. Its **Join Google Meet** button and plain-text link use the same validated CRM URL. If that URL is missing or invalid, the email points guests to the invitation alone.

Use [the staging preview](https://test.endurancelabs.ai/book/confirmation-preview) to review both hosts or download a sample email. The preview uses fictional details and opens the Google Meet home page. It creates no records. **Submitting the actual booking form on staging still writes to the live CRM and calendar.** Only Alex and Ramzy at endurancelabs.ai, including their plus addresses, can receive branded confirmations from staging.

Set `BOOKING_RESEND_API_KEY` as a server-only secret for the target environment. Use separate sending-only keys restricted to endurancelabs.ai. A production release needs its own key to deliver the additional email. Branch previews and local development do not send.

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

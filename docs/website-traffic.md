# Daily website traffic

The private Vercel schedule in `vercel.json` runs at 8 AM America/Los_Angeles every day. It reports on the previous Pacific calendar day and compares it with the same weekday a week earlier. Vercel can start the Pro schedule within the scheduled minute. It runs independently of GitHub Actions.

The production project needs its system `VERCEL_PROJECT_ID` and three production-only secrets.

- `WEBSITE_TRAFFIC_OWNER_ID` identifies the Vercel team.
- `WEBSITE_TRAFFIC_METRICS_TOKEN` is limited to the website project. The function only reads Vercel Web Analytics aggregates. Rotate it in Vercel account settings and redeploy after replacing the secret.
- `WEBSITE_TRAFFIC_SLACK_WEBHOOK` belongs to the Endurance Website Traffic app in #website-traffic. The separate lead webhook is never used for reports.

The existing website database keeps a short-lived delivery receipt per day. An uncertain Slack response leaves the receipt pending to prevent duplicate posts. Check the channel before investigating an uncertain delivery. The function logs the report date and status only.

## Reading the numbers

The job reads the [project Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api). This report counts opted-in production visits and events only. It ranks pages and referrals by page views and omits server request and bot numbers. An empty day means no opted-in views were recorded. A failed query for the current day's visits stops delivery.

The optional local report with `--requests` requires Observability access through the Vercel CLI. Public requests are successful HTML GETs on the production host for paths in the current public page inventory. The comparison uses the same inventory for both dates. Bot labels come from Vercel. A request without a label can still be automation. Rankings count only requests without a bot label. External referrers are grouped into known search, AI and social services or other sites. No raw referral URLs, IP addresses, names, chat text or form values appear in the report.

Visitor and view counts come from opted-in public Web Analytics activity, excluding identified bots. A recorded demo interaction means a visitor engaged with the sample workspace. Booking confirmations count the browser's success event, once per document, and do not measure attendance or all CRM bookings. Analytics stays off by default and respects Do Not Track and Global Privacy Control.

## Checking delivery

Run `node scripts/preview-traffic.mjs` with Node 24 and a signed-in Vercel CLI to preview the totals locally. It never calls Slack. Run `node --test scripts/website-traffic.test.mjs scripts/site-metrics.test.mjs` for fixture tests.

Inspect the production schedule and its run history in Vercel under Observability → Schedules. Manually invoking it outside 8:00 AM Pacific checks metrics access without sending. To stop delivery, disable the schedule in Vercel.

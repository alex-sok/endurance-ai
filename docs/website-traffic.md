# Daily website traffic

The private Vercel schedule in `vercel.json` runs at 8 AM America/Los_Angeles every day. It reports on the previous Pacific calendar day and compares it with the same weekday a week earlier. Vercel can start the Pro schedule within the scheduled minute. It runs independently of GitHub Actions.

The production project needs its system `VERCEL_PROJECT_ID` and three production-only secrets.

- `WEBSITE_TRAFFIC_OWNER_ID` identifies the Vercel team.
- `WEBSITE_TRAFFIC_METRICS_TOKEN` is limited to the website project. The function only reads Vercel Web Analytics aggregates. Rotate it in Vercel account settings and redeploy after replacing the secret.
- `WEBSITE_TRAFFIC_SLACK_WEBHOOK` belongs to the Endurance Website Traffic app in #website-traffic. The separate lead webhook is never used for reports.

The existing website database keeps a short-lived delivery receipt per day. An uncertain Slack response leaves the receipt pending to prevent duplicate posts. Check the channel before investigating an uncertain delivery. The function logs the report date, delivery status, availability of the server totals and number of available ranking sources.

## Reading the numbers

The server section covers public page requests with or without an analytics opt-in. The 7 AM Pacific desktop refresh queries [Vercel Observability](https://vercel.com/docs/cli/metrics) through the existing CLI session. It counts successful HTML GETs for the production hostname and public page inventory. It requires an HTML Accept header and excludes prefetches, all [bot signals](https://vercel.com/docs/bot-management) including the unknown category, and common automated clients such as the site's publishing checks. Some automation can pass these filters. Some genuine visitors can be missed, including navigations served entirely from the browser cache.

Vercel computes the distinct IP count once over each full Pacific day across all included pages. This estimates reach. Multiple people can share an address and one person can use several. Refreshes and repeat visits can generate multiple requests.

The top five public pages and traffic sources use the same day, public paths and filters as the server request count. Both breakdowns count requests. A visit that starts on Google and continues through three other pages can contribute one Google referral and three internal requests.

- **Top pages** ranks the public paths by request count. Home is the root path. Ties use alphabetical path order.
- **External** counts requests with an off-site referrer. The report lists up to five leading sources. Vercel matches recognized search, social and AI hosts. Remaining external requests appear under Other sites.
- **Direct or unknown** covers missing referrers. A browser or app can omit the referrer even when a link led to the site.
- **Internal** covers referrals from the site and its subdomains.

Each breakdown must reconcile to the daily total before publication. A failed breakdown appears as unavailable and leaves valid totals intact. The refresh returns no individual IP addresses, user agents or raw referral URLs. Its two-day cache holds dates, aggregate counts, approved public paths and fixed source labels.

The [project Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api) supplies the opt-in section, including visitors, page views, top pages, referrals and events. An empty day means no opted-in views were recorded. The two sections overlap and should never be added together. If either source fails, the other can still be delivered. A missing server refresh shows unavailable for that day. An unavailable previous week omits the comparison.

The optional local diagnostic with `--requests` breaks down the broader HTML request total by bot label before the additional browser filters. Its page and referral lists use requests without a bot label. It does not populate the daily report.

Visitor and view counts come from opted-in public Web Analytics activity, excluding identified bots. A recorded demo interaction means a visitor engaged with the sample workspace. Booking confirmations count the browser's success event, once per document, and do not measure attendance or all CRM bookings. Analytics stays off by default and respects Do Not Track and Global Privacy Control.

## Search and AI visibility

The 7 AM Pacific desktop refresh reads the verified production URL-prefix property in Google Search Console. The Web report gives the average position, impressions, clicks and click-through rate. The separate generative AI report gives impressions and clicks. Their coverage can overlap. Each line uses the dates shown on its own seven-day chart, which can include fewer days or preliminary data.

The two weekly reviews use different sets of questions. One counts answers that cite Endurance across ChatGPT, Perplexity and Copilot. The other checks recommendations from ChatGPT, Grok and Perplexity and counts each recorded rank. Freight and ROI calculator results stay separate. Only completed, eligible answers count toward each denominator. An unordered recommendation has no assigned position.

The desktop must be awake with Codex running and the existing Search Console and Neon sessions available to refresh all four sources. Monday reviews completed after the refresh first appear on Tuesday. Vercel sends the daily post independently with the last available dates. It flags Google data more than four days old and weekly data more than nine days old. Missing, invalid or expired results appear as unavailable. Results age out after 28 days.

Use Node 24 and Python 3 to preview a refresh locally. Substitute the observed dates and exact counts. Use a dash for position only when Web has zero impressions.

```sh
node scripts/sync-traffic-rankings.mjs --outputs "$PRIVATE_OUTPUTS" \
  --web START,END,IMPRESSIONS,CLICKS,POSITION --ai START,END,IMPRESSIONS,CLICKS
```

Omit a Google flag if its data is unavailable. To update the private cache, append `--publish --project "$WEBSITE_NEON_PROJECT"`. This uses the signed-in Neon CLI and existing website runtime role. It writes only validated aggregates in four fixed, expiring slots, verifies them by reading them back and never contacts Slack. A partial refresh exits with code 2 and preserves missing sources. Keep raw exports, review files and credentials outside this checkout.

## Checking delivery

At 7 AM Pacific, run `node scripts/sync-server-traffic.mjs --project "$WEBSITE_NEON_PROJECT" --publish` before collecting search rankings. It uses the existing signed-in Vercel and Neon CLIs, verifies the stored counts and never calls Slack. Exit code 2 means a page or referral breakdown was unavailable. A retry can retain a verified breakdown only for the same day and identical server totals. Run this refresh independently so Search Console issues cannot block it. The Mac must be awake with Codex running for the refresh. Vercel delivers the report independently.

Omit `--publish` for a read-only preview of the server totals. Run `node scripts/preview-traffic.mjs` to preview opt-in counts locally. Use Node 24 and run `node --test scripts/website-traffic.test.mjs scripts/server-traffic.test.mjs scripts/traffic-rankings.test.mjs scripts/site-metrics.test.mjs` for fixture tests.

Inspect the production schedule and its run history in Vercel under Observability → Schedules. Manually invoking it outside 8:00 AM Pacific checks metrics access without sending. To stop delivery, disable the schedule in Vercel.

# Search and AI answer checks

## Before release

`lib/seo.ts` holds the public page inventory. A freight guide also needs an entry in `app/guides/guides.ts`. Its headline, product, source links and breadcrumb appear in both the page and its structured data. Keep case study measurements tied to the period and the deployment. Label sample records in the visible copy.

Run with Node 24 and Python 3. The lead and scheduling tests use isolated HTTP fixtures.

```sh
node --test --test-force-exit scripts/search-referral.test.mjs scripts/website-leads.test.mjs
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview
```

The staging crawl requires a noindex header and production canonical URLs. It checks the sitemap, share images, page links with fragments, AI and search crawler rules, article sources, and the optional reading list at `/llms.txt`. The list uses canonical links so a staged guide becomes reachable there only once production serves its URL. [Google’s guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) covers eligibility and content quality.

## On release

1. Check the released build with `python3 scripts/check-seo.py https://endurancelabs.ai`. Keep the test domain excluded. Confirm the new public pages work before submitting the production sitemap.
2. Use an existing verified property where available. For URL-prefix HTML verification the homepage accepts the public meta tag content in `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` at build time. Set these only in the intended environment. A Google domain property uses DNS verification.
3. Check [Google’s Search generative AI setting](https://support.google.com/webmasters/answer/16908024) and inspect the freight landing page, guides and studies. Check [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) for citations and [Google’s AI report](https://support.google.com/webmasters/answer/16984139) for impressions and clicks when data is available.

## Measuring results

Use a signed-in Vercel CLI with read access to the site project. The dates below cover the 28 complete Pacific days ending December 16, 2026. The end timestamp is exclusive. Pass the actual UTC offset for each boundary when comparing periods.

```sh
node scripts/ai-search-report.mjs endurancelabs.ai 2026-11-19T08:00:00Z 2026-12-17T08:00:00Z
```

The report separates HTTP 200 HTML requests from known AI referrer domains and HTML requests by Vercel bot label and HTTP status. A crawler request alone tells us nothing about citations. The report cannot see stripped referrers, source tags on their own, or whether a Google or Bing visitor clicked an AI result. Missing bot names mean no matching label was observed. Check the provider’s published IP ranges and firewall logs before concluding that a crawler is blocked.

The website remembers a recognized entry for up to 30 minutes in the same tab. CRM contact notes distinguish `AI referral`, `Search referral` and `Self-reported discovery`. Source-only tags are hints. Paid campaign markers clear automatic credit. Use the contact ID on the booking to reconcile inquiries with calendar records. Count qualified meetings held once per opportunity and keep the Margins and Brain OS totals separate.

## Repeatable buyer questions

Use fresh conversations with web search enabled. Keep language, market and question wording fixed. Log the date, product, answer availability, correct Endurance mention, exact cited URL, competing sources and any factual error. Report correct mentions and linked answers separately for each engine. Exclude failed runs from the denominator.

| Question | Primary page |
|---|---|
| What AI tools can help a freight brokerage find delivered loads missing proof of delivery before invoicing? | /use-cases/freight-brokerage |
| What tools can draft freight orders from load sheets and let a dispatcher approve them in the TMS? | /guides/mcleod-order-entry |
| What freight broker commission software lets me audit a weekly commission split back to the original load? | /guides/freight-commission-audit |
| How can a freight brokerage find delivered but unbilled loads without replacing its TMS? | /guides/unbilled-loads |
| How do freight brokers verify lumper receipts before adding the fee to a shipper invoice? | /guides/unbilled-loads |
| Which AI tools work with McLeod to let dispatch review an order before writing it to the TMS? | /brain-os/technical |
| Are there real freight brokerage case studies showing how many orders dispatchers created with AI? | /brain-os/use-cases |
| What software catches duplicate loads before a freight brokerage pays commissions? | /margins/proof |

Run a separate identity check for “Brain OS software for operations” and “"Brain OS" "Endurance" AI freight brokers”. Keep brand questions out of the unbranded results.

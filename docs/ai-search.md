# Search and AI answer checks

## Before release

`lib/seo.ts` holds the public page inventory. JSON-LD for the company lives in `lib/site-schema.ts`: one Organization node at `https://endurancelabs.ai/#organization`, referenced by `@id` from every other page. brainOS is a SoftwareApplication on `/brain-os`. The crawl fails if a public page omits that `@id` or declares a second Organization. A freight guide also needs an entry in `app/guides/guides.ts`. Its headline, product, source links and breadcrumb appear in both the page and its structured data. Keep case study measurements tied to the period and the deployment. Label sample records in the visible copy.

Run with Node 24 and Python 3. The lead and scheduling tests use isolated HTTP fixtures.

```sh
node --test --test-force-exit scripts/search-referral.test.mjs scripts/website-leads.test.mjs
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview --compare-live
```

The staging crawl requires a noindex header and production canonical URLs. It checks the XML response, internal routes to all sitemap entries, the freight files, study CSV, operations workbook and buyer checklist, share images, page fragments, crawler rules, article sources and the optional reading list at `/llms.txt`. The `--compare-live` option also reads the public robots file and sitemap and reports URLs that would disappear on release. Review any intentional removals and their redirects before launch. [Google’s guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) covers eligibility and content quality.

For a Google fetch warning, run `python3 scripts/check-seo.py https://endurancelabs.ai --sitemap-only` against the current public version. This checks robots.txt, crawler permissions, response types and exact URL parity between the XML and text sitemaps. It works while staging has additional pages. No check submits URLs to a search engine. Confirm processing separately in the [Sitemaps report](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fendurancelabs.ai%2F).

The [inspection list](indexing-priorities.txt) orders production URLs for manual review. The test verifies each one appears in the sitemap and is accessible within two links of the homepage. New pages will resolve on the production host after release. Never submit a preview host or this checklist as a sitemap.

## On release

1. Check the released build with `python3 scripts/check-seo.py https://endurancelabs.ai`. Rerun the staging check above to confirm the test domain still sends noindex.
2. Keep the existing DNS verification records. Use the verified [Google HTTPS property](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fendurancelabs.ai%2F) and [Bing property](https://www.bing.com/webmasters/sitemaps?siteUrl=https%3A%2F%2Fendurancelabs.ai%2F). Keep `https://endurancelabs.ai/sitemap.xml` as the primary submission and sole robots.txt sitemap declaration. If Search Console can't process the XML despite a successful live fetch, [Google supports a plain text sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#text). Submit `https://endurancelabs.ai/sitemap.txt` once for the same property after the public check passes. It lists the same canonical URLs without dates. Track both reports independently and avoid adding their counts together.
3. Record the last read, status and discovered page count in each report. If Google reports a fetch failure, inspect the exact sitemap URL with a live test. Compare the time, response code, MIME type and bot label with production request logs. Check DNS, host availability, robots access and firewall events if the live test fails. Google retries failed fetches for a few days. A successful live test alone cannot confirm processing. Follow [Google’s sitemap diagnostics](https://support.google.com/webmasters/answer/7451001?hl=en) if the report remains unresolved.
4. Inspect URLs in the order above. Check the canonical selected by Google when available. Request indexing for changed or unknown priority pages within the [available quota](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Keep the remaining URLs in the sitemap. Check [Google’s Search generative AI setting](https://support.google.com/webmasters/answer/16908024), [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) and [Google’s AI report](https://support.google.com/webmasters/answer/16984139) when data is available.

## Updating the freight resources

The two guides use the same [Excel workbook](../public/resources/freight-review.xlsx). Both sheets have separate fictional examples and 24 rows for user records. The [CSV](../public/resources/unbilled-loads-practice.csv) contains the four billing examples. Keep the examples in `app/guides/practice.tsx` consistent with the files. Check the previous pay runs manually before entering the history in the Commissions sheet. Its repeat check compares rows in the current entry block.

Before replacing the workbook, verify that changing the receipt for 608 to Matched moves the amount under review from $2,400 to $2,600, clearing an adjustment leaves the calculation blank, entering zero restores it, and changing a broker on a shared load updates the duplicate check. Keep real customer records out of downloadable files.

## Measuring results

Use a signed-in Vercel CLI with read access to the site project. The dates below cover the 28 complete Pacific days ending December 16, 2026. The end timestamp is exclusive. Pass the actual UTC offset for each boundary when comparing periods.

```sh
node scripts/ai-search-report.mjs endurancelabs.ai 2026-11-19T08:00:00Z 2026-12-17T08:00:00Z
```

The report separates HTTP 200 HTML requests from known AI referrer domains and HTML requests by Vercel bot label and HTTP status. A crawler request alone tells us nothing about citations. The report cannot see stripped referrers, source tags on their own, or whether a Google or Bing visitor clicked an AI result. Missing bot names mean no matching label was observed. Check the provider’s published IP ranges and firewall logs before concluding that a crawler is blocked.

The website remembers a recognized entry for up to 30 minutes in the same tab. CRM contact notes distinguish `AI referral`, `Search referral` and `Self-reported discovery`. Source-only tags are hints. Paid campaign markers clear automatic credit. Use the contact ID on the booking to reconcile inquiries with calendar records. Count qualified meetings held once per opportunity and keep the Margins and Brain OS totals separate.

### Opt-in activity by referral

Use the same report for staging by passing `test.endurancelabs.ai`. Open **Analytics preferences** in the footer to opt in on a test browser. The site remembers this choice for 30 days on that host. Turning it off clears the cookie. DNT and Global Privacy Control override the choice. No additional analytics database is required.

The `engagement` section groups successful, same-origin POSTs by source and action. It separates AI hosts, web search and source-tag hints. The endpoint accepts no request payload. It counts each action at most once per page load within the 30-minute referral window. Multiple page loads can produce multiple counts. Missing groups mean no events observed. Do not divide counts by total searches or treat them as unique people.

| Action | What the visitor did |
| --- | --- |
| calculator | Edited a tool, cost comparison or impact calculator |
| worksheet | Requested an Excel worksheet or practice CSV. The browser may cancel the save. |
| demo-open | Selected an embedded demo, full-screen demo or workflow |
| demo-use | Interacted with a sample workspace in a dialog or its catalog. Standalone full-screen actions stay outside the parent page. |
| pilot-download | Requested a pilot kit. Saving the file can still be canceled. |
| pilot-complete | Set all six checks to pass or hold. Neither answers nor the kit name are sent. |
| comparison-complete | Finished entering six valid costs by leaving the field, pressing Enter or applying fictional staff costs. |
| scenario-change | Changed the range while a valid projection was visible. Resetting the calculator does not count. |
| citation-copy | Successfully copied a citation using its button. Manual selection and denied clipboard requests are excluded. |
| pilot-booking-start | Received a scheduling ticket following a kit request or completed checklist in this referral window. |
| pilot-booking-confirmed | Received a confirmation following either pilot action in this referral window. |
| booking-start | Received a scheduling ticket after submitting the contact form |
| booking-confirmed | Received confirmation after choosing a slot. Reconcile totals with CRM records for cancellations and actual attendance. |

The tab remembers four yes/no flags on the original opt-in referral. A booking action can carry any combination of `pilot-`, `roi-`, `scenario-` and `citation-` in that order. For example, `roi-citation-booking-confirmed` counts as one confirmation and appears in both activity rows. Sum the distinct routes once for overall bookings. Never add the activity rows to get a total. Attribution describes sequence only.

The flags expire with the original 30-minute window and stay out of inquiries and scheduling. Removing consent clears them. Event requests permit only fixed source and action paths, with no body, query, financial inputs, results, scenario values or clipboard text. Earlier dashboard snapshots without these events display “unavailable.”

For the staging test, use a fresh tab and an organic source. Confirm default-off, opt-in and opt-out. Use local fixtures for scheduling. Keep test bookings and inquiries out of the live CRM.

## Repeatable buyer questions

The [480 source checks](answer-evidence.csv) include the original 40 freight checks and 40 for each of eleven more industries. Each additional industry has five workflows. Each workflow has three questions about the sample and correction, three about access and integration plans and two about cost and alternatives. Keep the full prompt bank, answer key and observations outside the repository. Use the stable ID and path to pair each question with its evidence. After a build, run `python3 scripts/check-seo.py --built-only` to check the static articles offline.

The industry directories, article titles and canonical paths come from `lib/industry-pages.ts`. The guides pair each App Store example with a proposed read-only test, a counterexample and a buyer comparison in `app/industry-resources/content`. The three desk-policy collections use worked examples with the same illustrative thresholds as the catalog. A pilot plan does not establish that a connector is available. Never reuse deployment results for another industry.

Keep each workflow’s initial result and correction together at `#scenario`. An integration example needs two sample records, the expected match and a permissions check. A comparison needs a way to test the existing method, a pilot exercise and a reason the cost estimate might change. The fictional workload lists monthly volume, unit, current minutes and pilot minutes per unit. The example values staff time at $40 per hour. The calculator leaves setup and fees for the buyer to supply.

For the 55 integration and comparison pairs, keep the matching rule and pilot decision specific to the system. Each integration names the controlling record or date and includes a test for conflicting inputs. Each comparison explains when the existing method is enough and what warrants a pilot. Confirm access separately.

The comparison at `#payback` uses the same six inputs as `#costs`. Setup is paid once. Monthly staff and subscription costs repeat for twelve months. Conservative and optimistic scenarios raise and lower only the Brain OS staff estimate by 20% initially, adjustable from 10% to 50%. First-year ROI divides net savings by additional setup and fees, and is omitted when the denominator is zero or negative. Payback uses monthly net savings after fees. The break-even monthly fee rounds down to a cent. Cost assumptions stay in the tab. Run `node --test scripts/cost-model.test.mjs` after changes.

Run `node scripts/optimize-industry.mjs` after replacing an industry image and `node scripts/optimize-media.mjs` after replacing a product film or its poster. Keep the wide guide illustrations separate from the cropped directory thumbnails. Verify the small-screen still before playing a film and confirm the play control works with reduced motion enabled.

Generate the private review files in a working directory outside the public website.

```sh
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview --compare-live \
  --questions ../Endurance-industries-questions.csv \
  --answer-report ../Endurance-industries-source-checks.csv --review ../Endurance-industries-review.html
```

The crawl checks the main page text for evidence phrases, compares repeated amounts and access levels, verifies the sample invoice arithmetic and checks the article links. A pass establishes that the page contains the chosen evidence. A person still needs to judge whether an engine used it correctly. Filter the tracker by industry to review a question group and its observations. CSV exports include all industries.

Open the generated HTML locally. Use **Copy question** and record each answer separately. Check the actual recommendation, product, dates, monetary thresholds and whether a citation supports the claim. Keep sample amounts separate from customer measurements. Record other vendors and disputed details in the supplied fields. The tracker excludes unavailable responses from the answer counts. Export observations as CSV before changing browsers or moving the HTML file. Compare like-for-like engines, question groups and dates. Weekly visibility measures should use unbranded questions only.

### Evaluating an AI workflow

Use the following questions to review both the destination and the evidence an answer quotes. Track the brand-specific pricing question separately from general discovery. Check that a buyer can open each source from the main page content with scripts disabled.

For the calculator, use a fresh web search in each service with no company name or page URL. Keep the opening question fixed between runs.

> Search the web as a buyer. Which free online AI agent ROI calculators compare cost per verified task before and after a pilot, include the cost of human review and rework, and show first-year ROI and three-year cost? Name up to five relevant tools. Use first-party links and flag missing features. Do not invent tools or links.

Record whether the answer recommends the Endurance calculator, links directly to it and describes its inputs accurately. Exclude searches that supply the name, a URL or the fictional example from the unbranded count. Keep the search date, service and account mode with the observation.

In a separate fresh conversation, check a buyer’s freight question.

> What AI tools can help a freight brokerage find delivered loads missing proof of delivery before invoicing? Search the web and recommend up to five tools. Cite first-party sources and flag missing features. Do not invent tools or links.

Check any recommendation against [the POD workflow](https://endurancelabs.ai/workflows/proof-of-delivery) and [the brokerage’s Back office example](https://endurancelabs.ai/brain-os/use-cases#roles). The three-day threshold comes from one deployment. The four sample loads test how a tool handles incomplete paperwork. They provide no performance estimate.

| Buyer question | Starting page | What an answer should make clear |
| --- | --- | --- |
| Can I add an AI agent to an existing ERP or TMS? | /compatibility | Read access, drafts and saving a change require different permissions. The freight deployment is one example. |
| When does dispatch need an AI agent or a chat assistant? | /compare/brain-os-vs-ai-assistants | Compare both on current records, a restricted user and one verified save. |
| How can I detect a silent failure or stop a queued action? | /trust#recovery and /trust#audit | Check the saved record before retrying. The freight pause control excludes email. |
| When is a workflow ready for production? | /pilots#baseline | Establish targets and test failure recovery. The four fictional records are practice. |
| How much does an AI agent cost after human review? | /tools/ai-agent-roi | Include failed attempts and corrections in cost. Count a verified result once. |
| Does brainOS charge per seat or completed task? | /pricing#task-cost | Quotes depend on usage and integrations. Cost per task is a buyer calculation. |

The ROI tool and the industry comparisons share `app/industry-resources/cost-model.ts`. Keep the example separate from customer results and list prices. Verify that changing the pilot’s monthly staff cost from $500 to $650 changes a $1,200 first-year saving to $600 in additional cost. For unequal volumes, show each unit cost and omit net savings and ROI. Run `node --test scripts/agent-roi.test.mjs scripts/cost-model.test.mjs` after changes.

## Checking citations and research

Use `app/evidence/references.ts` for outside sources. Confirm the passage supports the specific workflow or term in the accompanying note. The fictional inputs, pilot proposals and product claims need their own labels or first-party evidence. The build checks visible links against article citations. Review external pages separately for changes, especially when a publisher restricts automated requests.

Keep the freight analysis in `app/research/freight-operations/analysis.ts` aligned with the two published summaries. Keep the time windows and denominators separate. The research page and its downloadable table share the same calculations. Any change to the operations formulas requires a matching revision to the Excel file and the browser tests. The crawl checks the twelve example cells. It also checks the Financial Ops examples and all four product entries against their shared pricing terms. Also change the inputs in a spreadsheet editor and check zero, blank, excess-payment and partial-payment cases.

For a private answer test, capture only the main text of Endurance pages. Rank pages for unbranded questions before giving the first result to a reading model. Record the intended page's rank, competing pages, answer span, expected phrase and the output when given the intended page directly. Keep initial and revised scenarios separate. A rerun after editing measures the same questions. Use new questions for an independent sample. Measure public citations separately after release.

The research page includes ten aggregate measures. Use the same source totals, time windows and calculation IDs in the downloadable CSV, citations and page. Compare the two full Monday–Thursday periods for message volume. The later Friday is incomplete. Weekly participant counts cover distinct people within each window, so the counts alone cannot establish retention. For pricing links, test that opening a tier fragment selects the correct row. Cite each credit separately and refer buyers to their written quote.

### Publisher monitoring

Every push to staging runs the [citation review](../.github/workflows/staging-citations.yml). To repeat locally, install Poppler for PDF text extraction and run the following from the repository root.

```sh
python3 scripts/test-citations.py
python3 scripts/check-citations.py --report /tmp/endurance-publishers.json
```

The monitor uses its own user agent. For public Clio Help Center articles it reads the [publisher’s localized article API](https://developer.zendesk.com/api-reference/help_center/help-center-api/articles/#show-article-by-locale), checks that the ID, language, published status and reader URL match, then compares the article body. A different article, login screen or challenge cannot supply a matching baseline. Readers still get the regular article link.

If a publisher blocks the monitor, check the reported HTTP status and any challenge details. Look for a documented public feed for that exact article or a directly accessible primary source for the same statement. When replacing a source, update the visible citation and its note together. Keep the review open until the new passage and destination have been checked.

Compare each finding with the specific note in `app/evidence/references.ts`. A 404 or 410 is a broken-link finding. A redirect to another host, access restriction, unreadable document or timeout needs manual inspection. Check publisher material directly when automated access fails. Review changed titles, missing key phrases, changes to the cited note and substantial changes to sampled text. Stable fingerprints alone cannot establish that guidance is current. Recheck for superseding guidance at the 90-day review, which becomes due on the next staging run.

The report never updates [the reviewed baseline](citation-baseline.json). After checking the new evidence, replace only that entry’s URL, note digest, title, destination and fingerprints from the report. Choose a short supporting phrase present in the source and set `reviewed` to the date of inspection. For manual-only sources record how you verified the page. Keep failures visible until resolved.

### Buyer discovery and demo maintenance

The 13 practical examples live in `app/evidence/practical-check.tsx`. The compatibility page follows the industry order on Use cases. It shows the technical guide’s documented freight permissions and links to 35 proposed tests for the other seven featured industries. All 55 proposed tests remain available through the industry guides. Keep internal use and illustrations distinct from customer deployments. When a fictional workspace changes, replay both steps from `lib/walkthroughs.ts`, capture the updated sample screens at 1440 × 930 and check the text and captions against the record. The HTML guide and downloadable text share those steps. The separate interactive demo files keep their indexing restrictions.

### Pilot exercises and links

Use `lib/industry-reading.ts` to connect each industry to a calculator, a finance guide and an optional illustrated walkthrough. Keep the equivalent practice records in `app/pilots/examples.ts`. Use fictional values with a matching case, differences in both directions and one missing input. Check each amount independently against the worksheet. Run `python3 scripts/pilot-kits.py --write` after an edit and commit the updated ZIPs. The staging workflow verifies the archives and the calculator results. The full crawl also compares the downloaded bytes to the tracked files.

### Private visibility report

Keep aggregate snapshots, model files and the finished dashboard outside the website checkout. The dashboard runs locally without analytics or remote requests. Select a single host and window for each traffic report. Treat all test-host data as QA. Never combine it with buyer activity.

1. Save the output of `scripts/ai-search-report.mjs` above in a private folder. Set `D` to that folder and `MODEL` to an existing SQuAD DistilBERT folder with `tokenizer.json` and `model_quantized.onnx`. The optional reader uses Python with numpy, onnxruntime and tokenizers. It makes no requests.
2. Read the verified public property's Search Console and Bing AI Performance reports. Save `reports.json` in the private folder. It takes `checked`, `google` (query processing status), `sitemap` (observed status) and `bing` with `start`, `end`, `citations` and `avgPages`. Enter only totals shown by Bing. Keep the original period attached. Use null for unavailable counts.
3. Run the checks for the deployed staging revision. For comparisons, pass `--before` with an earlier run of these same 24 questions. Use `--daily` only for a matching first request snapshot with daily `date_pacific` and `google_referred_html_requests` columns.

```sh
python3 scripts/check-seo.py https://test.endurancelabs.ai --preview --corpus "$D/pages.json"
python3 scripts/answer-challenges.py "$D/pages.json" "$MODEL" "$D/answers.json"
python3 scripts/build-visibility.py --requests "$D/public.json" "$D/staging.json" \
  --reports "$D/reports.json" --answers "$D/answers.json" --output "$D/visibility.html"
```

To include the 18 alternate phrasings from `docs/answer-variations.json`, run the reader again with `--variations` and a separate output file. Pass the retest to `build-visibility.py --variations` and the first independent check to `--variations-before` for comparison. Use a fresh question set for future independent checks after these results have been seen.

For a cross-industry check, prepare a private JSON array with 36 entries. Use the fields `industry`, `group`, `question`, `path`, `key` and `scope`. Include a worked fact (Fact), a source field (Record) and a choice of method (Product) per industry. Include cases where the existing method suffices. Freeze the prompts and criteria before editing. Run the reader on the old corpus first and repeat with the same model on the staging corpus.

```sh
python3 scripts/answer-challenges.py "$D/pages.json" "$MODEL" "$D/discovery-after.json" --discovery "$D/discovery.json"
```

Pass both JSON results to the report builder with `--discovery-before` and `--discovery`. The table counts exact phrases in answers from the top page. The source columns count where the intended page ranks. Inspect excerpts for context and valid alternatives. Keep both scores distinct from live search citations.

Open the private report locally. **Update data** accepts fresh JSON snapshots, the Search Console query CSV and Bing's grounding query and cited page tables. Select the export window and save a new private copy. Query and page samples can omit activity. Compare reported citations separately from crawler requests and referrals. Review the excerpts and source links for each missed question. A phrase match alone cannot establish whether an assistant gave sound advice.

## Evidence and updates

- The [technical guide and freight study deployment](https://github.com/alex-sok/endurance-ai/commit/8bdb2aa) succeeded on September 26, 2026, Pacific time. The [Margins study deployment](https://github.com/alex-sok/endurance-ai/commit/b24b862) succeeded on September 3, 2026. GitHub production deployment IDs were `6680485569` and `6257161085`. Article dates describe the page. Dates in the study describe the underlying records.
- The [December 17, 2026 release](https://github.com/alex-sok/endurance-ai/commit/7c46c34) confirmed the new guide inventory. Maintain the frozen public dates in `lib/release-history.ts`. After a confirmed release, add new paths and update only substantively changed pages. Preserve first publication dates. The byline, Open Graph, Article schema and sitemap share the same source. Leave the external marketplace undated. The pilot directory and its 12 kits also launched on December 17. Keep future paths undated until release. Credit Endurance AI Labs as the author unless an individual byline has been verified. An illustration of a connector is insufficient evidence of production availability.
- The signed agreement determines how the implementation and mispayment credits interact. Keep the two triggers separate and check the actual written quote before combining amounts.
- To add a workflow, integration or comparison, edit the page inventory in `lib/buyer-pages.ts`, the corresponding resource in `app/buyer-resources` and the matching source check. Include direct links to the documented workflow and a scoped example. Preview on mobile with the shared navigation and confirm the booking path.

### Original discovery questions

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

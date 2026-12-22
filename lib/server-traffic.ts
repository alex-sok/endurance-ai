import { createHash } from "node:crypto";
import type { Sql } from "postgres";
import { z } from "zod";
import { publicPages } from "./seo.ts";
import { breakdownLines, collectPages, collectReferrers, referralTotal, referrers, topPages } from "./server-breakdown.ts";
import { comparison, reportDay, rows, type Reader, type Scope } from "./website-traffic.ts";

const count = z.int().nonnegative();
const counts = z.strictObject({ day: z.iso.date(), requests: count, addresses: count })
  .refine(x => x.addresses <= x.requests && (x.requests === 0) === (x.addresses === 0));
const snapshot = z.strictObject({
  current: counts, previous: counts.nullable(), pages: topPages.optional(), sources: referrers.optional(),
}).refine(x => !x.previous || Date.parse(x.current.day) - Date.parse(x.previous.day) === 7 * 86400_000)
  .refine(x => !x.sources || referralTotal(x.sources) === x.current.requests)
  .refine(x => {
    if (!x.pages) return true;
    const listed = x.pages.reduce((n,[,hits])=>n+hits,0);
    return x.pages.length < 5 ? listed === x.current.requests : listed <= x.current.requests;
  });
export type ServerTraffic = z.infer<typeof snapshot>;

const metric = "vercel.cdn_request.count";
// Require a browser HTML navigation, a blank bot classification (including
// no "unknown" signal), and no prefetch. Also screen common automation and
// our own publishing and SEO checks. All matching happens inside Vercel.
const filter = [
  'botCategory:""', 'botVerified:""', 'botName:""', 'isPrefetchRequest:("" or "false" or "0")',
  "httpAccept:*text/html*",
  'not clientUserAgent:("" or Endurance* or *bot* or *Bot* or *Crawler* or *crawler* or *Spider* or *spider* or *Headless* or *Playwright* or *Puppeteer* or curl* or python* or Python* or wget* or Wget* or Go-http-client* or node)',
].join(" and ");

// The CLI asks for aggregates only. Never group by an address or user agent, or
// add up per-page unique counts. Both days use the same public inventory.
export async function collectServerTraffic(scheduled: Date, scope: Scope, read: Reader) {
  if (!scope.ownerId || scope.projectIds.length !== 1 || !scope.projectIds[0]) throw new Error("Website project required");
  const paths = Object.keys(publicPages);
  if (!paths.length || paths.some(x => !/^\/[a-z0-9/-]*$/.test(x))) throw new Error("Check public inventory");
  const inventory = paths.map(x => '"' + x + '"').join(" or ");
  const publicFilter = "requestHostname:endurancelabs.ai and environment:production and requestMethod:GET " +
    "and httpStatus:200 and contentType:text/html* and requestPath:(" + inventory + ")";
  async function collect(ago: number) {
    const {day, timeRange} = reportDay(scheduled, ago);
    const result = await rows(read, {
      scope, timeRange, rowLimit: 1, groupBy: [],
      filter: publicFilter,
      metrics: {
        // An unfiltered count distinguishes a real filtered zero from missing data.
        all: {metric, aggregation:"count"},
        requests: {metric, aggregation:"count", filter},
        addresses: {metric, aggregation:"unique", dimensions:["clientIp"], filter},
      },
    });
    if (result.length !== 1 || Object.keys(result[0].dimensions).length) throw new Error("Expected daily totals");
    const {all, requests, addresses} = result[0].values;
    if (!all || Number(requests) > all) throw new Error("Missing or inconsistent server totals");
    return counts.parse({day, requests, addresses});
  }
  const current = await collect(1);
  const previous = await collect(8).catch(() => null);
  // Reconcile each breakdown independently. Never show a partial ranking or
  // lose a valid daily total if a grouped query fails.
  const query = {scope,timeRange:reportDay(scheduled).timeRange,filter:publicFilter + " and " + filter};
  const pages = await collectPages(read,query,current.requests).catch(() => null);
  const sources = await collectReferrers(read,query,current.requests).catch(() => null);
  return snapshot.parse({ current, previous, ...(pages && {pages}), ...(sources && {sources}) });
}

export function serverTrafficId(day: string) {
  return createHash("sha256").update("endurance:website-traffic:server:v1:" + day).digest("hex");
}

export function validateServerTraffic(input: unknown, day: string) {
  const value = snapshot.parse(input);
  if (value.current.day !== day) throw new Error("Wrong server traffic day");
  return value;
}

export async function readServerTraffic(sql: Sql, day: string) {
  const [row] = await sql`select payload from web.receipts where id=${serverTrafficId(day)} and expires>now()`;
  if (!row) return null;
  return validateServerTraffic(JSON.parse(row.payload), day);
}

export function renderServerTraffic(value: ServerTraffic | null) {
  if (!value) return "*Server traffic* · unavailable for this day";
  const {current,previous} = value;
  const line = (n: number, label: string, prior?: number) =>
    "*" + n.toLocaleString("en-US") + " " + label + "* · " + comparison(n,prior);
  return [
    "*Server traffic · with or without analytics opt-in*",
    line(current.requests,current.requests === 1 ? "public page request" : "public page requests",previous?.requests),
    line(current.addresses,current.addresses === 1 ? "distinct IP address" : "distinct IP addresses",previous?.addresses),
    ...breakdownLines(value.pages,value.sources),
    "_Detected bots and prefetches excluded. IPs can be shared or change, and some bots go undetected._",
  ].join("\n");
}

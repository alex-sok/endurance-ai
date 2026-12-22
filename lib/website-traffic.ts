import { publicPages } from "./seo.ts";
import { aiHosts, searchHosts } from "./search-referral.ts";

export const zone = "America/Los_Angeles";
const date = new Intl.DateTimeFormat("en-CA", {
  timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
});
const hour = new Intl.DateTimeFormat("en-US", {
  timeZone: zone, hourCycle: "h23", hour: "numeric",
});

export function isReportTime(scheduled: Date) {
  return Number(hour.format(scheduled)) === 8 && scheduled.getUTCMinutes() === 0;
}

export function reportDay(scheduled: Date, ago = 1) {
  const today = Date.parse(date.format(scheduled) + "T00:00:00Z");
  // 08:00 UTC is either 00:00 or 01:00 Pacific, before the 02:00 DST change.
  // Resolve each midnight independently, even on 23- and 25-hour days.
  function midnight(offset: number) {
    const probe = today - offset * 86_400_000 + 8 * 3_600_000;
    return new Date(probe - Number(hour.format(probe)) * 3_600_000).toISOString();
  }
  const start = midnight(ago);
  return { day: start.slice(0, 10), timeRange: { start, end: midnight(ago - 1) } };
}

type Period = ReturnType<typeof reportDay>;
type Scope = { ownerId: string; projectIds: string[] };
type Row = { dimensions: Record<string, string | null>; values: Record<string, number | null> };
type Query = {
  scope: Scope;
  timeRange: Period["timeRange"];
  metrics: Record<string, {metric: string; aggregation: "count" | "unique"; dimensions?: string[]}>;
  filter: string;
  groupBy: string[];
  rowLimit: number;
  cursor?: string;
};
export type Reader = (query: Query) => Promise<unknown>;

export function metricsReader(token: string): Reader {
  if (!token) throw new Error("Traffic metrics credential missing");
  return async query => {
    const url = new URL("https://api.vercel.com/v1/observability/metrics");
    url.searchParams.set("teamId", query.scope.ownerId);
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetch(url, {
        method: "POST", cache: "no-store", redirect: "error",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(query), signal: AbortSignal.timeout(15_000),
      }).catch(() => null);
      if (response?.ok) return response.json();
      if (response && response.status < 500 && response.status !== 429) {
        throw new Error("Metrics rejected query (" + response.status + ")");
      }
      if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
    throw new Error("Traffic metrics unavailable");
  };
}

// Reject incomplete responses instead of interpreting them as zero traffic.
async function rows(read: Reader, query: Query) {
  const result: Row[] = [];
  for (let page = 0; page < 10; page++) {
    const data = await read(query) as {
      summary: Row[]; pagination: { hasMore: boolean; nextCursor?: string };
      meta: {effectiveTimeRange: Period["timeRange"]; excludedIntervals?: unknown[]};
    };
    const range = data?.meta?.effectiveTimeRange;
    if (!Array.isArray(data?.summary) || !range || data.meta.excludedIntervals?.length ||
        Date.parse(range.start) !== Date.parse(query.timeRange.start) ||
        Date.parse(range.end) !== Date.parse(query.timeRange.end)) throw new Error("Incomplete reporting day");
    for (const row of data.summary) {
      if (Object.keys(query.metrics).some(key => !Number.isSafeInteger(row.values?.[key]) || Number(row.values[key]) < 0)
          || query.groupBy.some(key => !Object.hasOwn(row.dimensions, key))) throw new Error("Incomplete metric row");
      result.push(row);
    }
    if (data.pagination?.hasMore === false) return result;
    if (!data.pagination?.nextCursor) break;
    query = { ...query, cursor: data.pagination.nextCursor };
  }
  throw new Error("Traffic data truncated");
}

const domains = new Map<string,string>(Object.entries({
  ...searchHosts, ...aiHosts, "linkedin.com":"LinkedIn", "lnkd.in":"LinkedIn", "t.co":"X",
}));
const num = (n: number) => n.toLocaleString("en-US");
const count = (map: Map<string,number>, key: string, value: number) => map.set(key,(map.get(key) ?? 0) + value);
function top(map: Map<string, number>) {
  return Array.from(map).sort(([a,x],[b,y]) => y-x || a.localeCompare(b)).slice(0,3)
    .map(([name,n]) => name + " (" + num(n) + ")").join(" · ") || "None recorded";
}

export function publicTraffic(requests: Row[]) {
  const pages = new Map<string,number>(), sources = new Map<string,number>();
  let total = 0, known = 0, unknown = 0, unlabeled = 0, ai = 0;
  for (const {dimensions,values} of requests) {
    const {requestPath, botCategory, referrerHostname} = dimensions;
    if (!requestPath || !Object.hasOwn(publicPages,requestPath)) continue;
    const hits = Number(values.total);
    total += hits;
    if (botCategory === "unknown") { unknown += hits; continue; }
    if (botCategory) { known += hits; continue; }
    unlabeled += hits;
    count(pages,requestPath,hits);
    const host = referrerHostname?.toLowerCase().replace(/^www\./,"");
    if (!host || host === "endurancelabs.ai" || host.endsWith(".endurancelabs.ai")) continue;
    // Never include untrusted referral text, URLs or query strings in Slack.
    count(sources,domains.get(host) ?? "Other sites",hits);
    if (Object.hasOwn(aiHosts,host)) ai += hits;
  }
  return {total,known,unknown,unlabeled,ai,pages:top(pages),sources:top(sources)};
}

function comparison(now: number, prior?: number) {
  if (prior === undefined) return "no baseline";
  const change = prior ? Math.round((now-prior)*100/prior) : null;
  return "vs " + num(prior) + " last week" + (change === null ? "" : " (" + (change>0 ? "+" : "") + num(change) + "%)");
}

export async function trafficReport(scheduled: Date, scope: Scope, read: Reader) {
  const day = reportDay(scheduled), previous = reportDay(scheduled,8);
  const base = "requestHostname:endurancelabs.ai and environment:production";
  const view = "vercel.analytics.page_view.count";
  const request = (period: Period) => rows(read,{
    scope, timeRange:period.timeRange, rowLimit:10000,
    metrics:{total:{metric:"vercel.cdn_request.count",aggregation:"count"}},
    filter:base + " and requestMethod:GET and httpStatus:200 and contentType:text/html*",
    groupBy:["requestPath","botCategory","referrerHostname"],
  });
  const browser = (period: Period) => rows(read,{
    scope, timeRange:period.timeRange, rowLimit:1,
    metrics:{total:{metric:view,aggregation:"count"}, visitors:{metric:view,aggregation:"unique",dimensions:["visitorId"]}},
    filter:base + " and isBot:false", groupBy:[],
  });
  const events = () => rows(read,{
    scope, timeRange:day.timeRange, rowLimit:10,
    metrics:{total:{metric:"vercel.analytics.event.count",aggregation:"count"}},
    filter:base + ' and isBot:false and eventName:("demo-open" or "demo-use" or "booking-confirmed")',
    groupBy:["eventName"],
  });

  const [current, prior, web, priorWeb, actions] = await Promise.all([
    request(day), request(previous).catch(() => null), browser(day).catch(() => null),
    browser(previous).catch(() => null), events().catch(() => null),
  ]);
  const now = publicTraffic(current);
  const last = prior?.length ? publicTraffic(prior) : null;
  const visitors = web?.[0]?.values.visitors;
  const activity = new Map(actions?.map(r => [r.dimensions.eventName, r.values.total]));
  const label = new Date(day.timeRange.start).toLocaleDateString("en-US",
    {timeZone:zone, weekday:"short", month:"short", day:"numeric", year:"numeric"});
  const lines = [
    "*Endurance website traffic*  ·  " + label + " PT",
    typeof visitors === "number"
      ? "*" + num(visitors) + " opted-in visitors* · " + num(Number(web?.[0].values.total)) + " views · " +
        comparison(visitors,priorWeb?.[0]?.values.visitors ?? undefined)
      : (web ? "No opted-in page views recorded. Visitor count unavailable." : "Visitor data unavailable."),
    actions && (web?.length || actions.length)
      ? "Opted-in activity · " + num(activity.get("demo-open") ?? 0) + " demo opens · " +
        num(activity.get("demo-use") ?? 0) + " demo interactions · " +
        num(activity.get("booking-confirmed") ?? 0) + " booking confirmations"
      : "No demo or booking data available.",
    "",
    "*Public page requests* · " + num(now.total) + " " + comparison(now.total,last?.total),
    num(now.known) + " known bots · " + num(now.unknown) + " unknown · " + num(now.unlabeled) + " without a bot label",
    ...(last && now.total > last.total && now.unknown - last.unknown > (now.total - last.total) / 2
      ? ["Most of the increase came from requests Vercel classified as unknown."] : []),
    "*Top pages* · " + now.pages,
    "*External referrals* · " + now.sources + " · " + num(now.ai) + " from AI tools",
    "_Pages and referrals count requests without a bot label. Repeats and automation can be included._",
    "<https://vercel.com/endurance-ai-labs-17c7b906/endurance-ai/analytics|Open Web Analytics>",
  ];
  return {day:day.day, text:lines.join("\n")};
}

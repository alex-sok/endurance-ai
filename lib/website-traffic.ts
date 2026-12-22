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

class ProjectMetricsUnavailable extends Error {}

// Only report fixed categories. API diagnostics can include team or token data.
async function rejectionReason(response: Response) {
  const body = await response.json().catch(() => null);
  const reason = String(body?.error?.message ?? "");
  if (/invalid token|token is not valid|token has expired/i.test(reason)) return "invalid credential";
  if (/project.scoped|scope.*project|project.*scope/i.test(reason)) return "project scope";
  if (/teamId|team is required|team not found/i.test(reason)) return "team selection";
  if (/plan|upgrade|subscription/i.test(reason)) return "plan";
  if (/permission|forbidden|access/i.test(reason)) return "access";
  if (/parameter|query|argument|filter|validation/i.test(reason)) return "query";
  return "unspecified";
}

async function readAPI(token: string, url: URL, query?: Query) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, {
      method: query ? "POST" : "GET", cache: "no-store", redirect: "error",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(query), signal: AbortSignal.timeout(12_000),
    }).catch(() => null);
    if (response?.ok) return response.json();
    if (response && response.status < 500 && response.status !== 429) {
      const reason = await rejectionReason(response);
      // Vercel may reject project selection as a bad request or deny access
      // to team-level metrics. Only the separate project API can supply visits.
      if (query && [400,403,404,422].includes(response.status)) {
        throw new ProjectMetricsUnavailable("Metrics rejected query (" + response.status + ")", {cause:reason});
      }
      // Never include upstream response bodies, query strings or credentials.
      throw new Error((query ? "Metrics" : "Web Analytics") + " rejected query (" + response.status + ") " + reason);
    }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }
  throw new Error("Traffic metrics unavailable");
}

export function metricsReader(token: string): Reader {
  if (!token) throw new Error("Traffic metrics credential missing");
  return async query => {
    const url = new URL("https://api.vercel.com/v1/observability/metrics");
    url.searchParams.set("teamId", query.scope.ownerId);
    url.searchParams.set("projectId", query.scope.projectIds[0]);
    return readAPI(token, url, query);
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

function referral(sources: Map<string, number>, hostname: string | null, hits: number) {
  const host = hostname?.toLowerCase().replace(/^www\./,"");
  if (!host || host === "endurancelabs.ai" || host.endsWith(".endurancelabs.ai")) return 0;
  // Never include untrusted referral text, URLs or query strings in Slack.
  count(sources,domains.get(host) ?? "Other sites",hits);
  return Object.hasOwn(aiHosts,host) ? hits : 0;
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
    ai += referral(sources,referrerHostname,hits);
  }
  return {total,known,unknown,unlabeled,ai,pages:top(pages),sources:top(sources)};
}

function comparison(now: number, prior?: number) {
  if (prior === undefined) return "no baseline";
  const change = prior ? Math.round((now-prior)*100/prior) : null;
  return "vs " + num(prior) + " last week" + (change === null ? "" : " (" + (change>0 ? "+" : "") + num(change) + "%)");
}

const dashboard = "<https://vercel.com/endurance-ai-labs-17c7b906/endurance-ai/analytics|Open Web Analytics>";
function heading(day: Period) {
  const label = new Date(day.timeRange.start).toLocaleDateString("en-US",
    {timeZone:zone, weekday:"short", month:"short", day:"numeric", year:"numeric"});
  return "*Endurance website traffic*  ·  " + label + " PT";
}

function activityLine(activity: Map<string, number | null>) {
  return "Opted-in activity · " + num(activity.get("demo-open") ?? 0) + " demo opens · " +
    num(activity.get("demo-use") ?? 0) + " demo interactions · " +
    num(activity.get("booking-confirmed") ?? 0) + " booking confirmations";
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
  const activity = new Map(actions?.map(r => [r.dimensions.eventName ?? "", r.values.total]));
  const lines = [
    heading(day),
    typeof visitors === "number"
      ? "*" + num(visitors) + " opted-in visitors* · " + num(Number(web?.[0].values.total)) + " views · " +
        comparison(visitors,priorWeb?.[0]?.values.visitors ?? undefined)
      : (web ? "No opted-in page views recorded. Visitor count unavailable." : "Visitor data unavailable."),
    actions && (web?.length || actions.length)
      ? activityLine(activity)
      : "No demo or booking data available.",
    "",
    "*Public page requests* · " + num(now.total) + " " + comparison(now.total,last?.total),
    num(now.known) + " known bots · " + num(now.unknown) + " unknown · " + num(now.unlabeled) + " without a bot label",
    ...(last && now.total > last.total && now.unknown - last.unknown > (now.total - last.total) / 2
      ? ["Most of the increase came from requests Vercel classified as unknown."] : []),
    "*Top pages* · " + now.pages,
    "*External referrals* · " + now.sources + " · " + num(now.ai) + " from AI tools",
    "_Pages and referrals count requests without a bot label. Repeats and automation can be included._",
    dashboard,
  ];
  return {day:day.day, text:lines.join("\n")};
}

// The project Web Analytics API is separate from team Observability. Group the
// full Pacific day by environment to count distinct visitors only once, even
// when that day spans two UTC dates. Only production public pages opt in.
type Group = "environment" | "requestPath" | "referrerHostname" | "eventName";
type Aggregate = Partial<Record<Group, string | null>> & {
  pageviews: number; visitors: number; count: number;
};

async function aggregate(token: string, scope: Scope, period: Period, by: Group): Promise<Aggregate[]> {
  const dataset = by === "eventName" ? "events" : "visits";
  const url = new URL("https://api.vercel.com/v1/query/web-analytics/" + dataset + "/aggregate");
  const { start, end } = period.timeRange;
  // The API takes an inclusive upper bound, and echoes the normalized interval.
  url.search = new URLSearchParams({
    projectId: scope.projectIds[0], teamId: scope.ownerId, by, since: start,
    until: new Date(Date.parse(end)-1).toISOString(), filter: "environment eq 'production'", limit: "100",
  }).toString();
  const {version, query, data} = await readAPI(token, url);
  if (version !== 1 || query?.groupBy?.[0] !== by || !Array.isArray(data) ||
      Date.parse(query.since) !== Date.parse(start) || Date.parse(query.until) !== Date.parse(end)) {
    throw new Error("Incomplete Web Analytics day");
  }
  const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
  for (const row of data) {
    if ((row[by] != null && typeof row[by] !== "string") ||
        (by === "environment" && (row.environment !== "production" || data.length !== 1)) ||
        (by === "eventName" ? !valid(row.count) : !valid(row.pageviews) || !valid(row.visitors))) {
      throw new Error("Incomplete Web Analytics row");
    }
  }
  return data;
}

export async function scheduledTraffic(scheduled: Date, scope: Scope, token: string) {
  if (scope.projectIds.length !== 1 || !scope.projectIds[0]) throw new Error("Website project required");
  try {
    return await trafficReport(scheduled, scope, metricsReader(token));
  } catch (error) {
    if (!(error instanceof ProjectMetricsUnavailable)) throw error;
    console.info("Website traffic switching to project Web Analytics",error.message,error.cause);
  }
  const day = reportDay(scheduled);
  const [totals, prior, pages, sources, actions] = await Promise.all([
    aggregate(token,scope,day,"environment"),
    aggregate(token,scope,reportDay(scheduled,8),"environment").catch(() => null),
    aggregate(token,scope,day,"requestPath"),
    aggregate(token,scope,day,"referrerHostname"),
    aggregate(token,scope,day,"eventName").catch(() => null),
  ]);
  const pageCounts = new Map<string,number>(), referralCounts = new Map<string,number>();
  for (const row of pages) {
    if (row.requestPath && Object.hasOwn(publicPages,row.requestPath)) count(pageCounts,row.requestPath,row.pageviews);
  }
  let ai = 0;
  for (const row of sources) ai += referral(referralCounts,row.referrerHostname ?? null,row.pageviews);
  const lines = [heading(day)];
  if (totals[0]) {
    const {visitors,pageviews} = totals[0];
    lines.push("*" + num(visitors) + " opted-in visitors* · " + num(pageviews) + " page views · " +
      comparison(visitors,prior?.[0]?.visitors));
    lines.push("*Top pages* · " + top(pageCounts));
    lines.push("*External referrals* · " + top(referralCounts) + " · " + num(ai) + " views from AI tools");
  } else {
    lines.push("No opted-in page views recorded. Total site traffic is unknown.");
  }
  if (actions && (totals.length || actions.length)) {
    lines.push(activityLine(new Map(actions.map(row => [row.eventName ?? "",row.count]))));
  } else if (!actions) {
    lines.push("Demo and booking data unavailable.");
  }
  lines.push("_Web Analytics covers opted-in visits only. Server requests and bot counts are unavailable._",dashboard);
  console.info("Website traffic",day.day,"using project Web Analytics");
  return {day:day.day,text:lines.join("\n")};
}

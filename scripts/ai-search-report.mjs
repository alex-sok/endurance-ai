// Read-only request counts. Requires a Vercel CLI login for the website.
// node scripts/ai-search-report.mjs endurancelabs.ai 2026-11-19T08:00:00Z 2026-12-17T08:00:00Z
import { execFileSync } from "node:child_process";
import { aiHosts, referralLabel, searchEngines } from "../lib/search-referral.ts";
import { actions, eventPrefix, parseEvent } from "../lib/discovery-events.ts";

const [host, from, to] = process.argv.slice(2);
const start = Date.parse(from), end = Date.parse(to);
const day = 86_400_000;
if (!["test.endurancelabs.ai", "endurancelabs.ai"].includes(host) ||
    !(end > start && end - start <= 31 * day)) {
  throw new Error("Expected site hostname, start and exclusive end (ISO dates, up to 31 days).");
}
const iso = ms => new Date(ms).toISOString();
const request = "vercel.request.count";
const bots = [
  "oai-searchbot", "perplexitybot", "claude-searchbot", "googlebot", "bingbot",
  "chatgpt-user", "claude-user", "perplexity-user",
];
const domains = Object.keys(aiHosts).flatMap(name => [name, "www." + name]);
const oneOf = (field, names) => "(" + names.map(s => `${field} eq '${s}'`).join(" or ") + ")";
const html = `request_hostname eq '${host}' and request_method eq 'GET' and startswith(content_type, 'text/html')`;

function totals(first, last, filter, ...fields) {
  const response = execFileSync("vercel", [
    "metrics", request, "--project", "endurance-ai", "--scope", "endurance-ai-labs-17c7b906",
    "--filter", filter, "--since", iso(first), "--until", iso(last),
    "--format", "json", "--limit", "50", ...fields.flatMap(f => ["--group-by", f]),
  ], { encoding: "utf8", timeout: 60000 });
  const body = JSON.parse(response);
  if (body.error || !Array.isArray(body.summary)) throw new Error(body.error?.code || "No metrics response");
  if (body.summary.length >= 50) throw new Error("Group limit reached. Use a shorter window.");
  return body.summary;
}

const referrals = Object.fromEntries(Object.values(aiHosts).map(engine => [engine, 0]));
const crawlers = {};
const engagement = { "AI referral": {}, "Search referral": {}, "Source tag only": {} };
const post = `request_hostname eq '${host}' and request_method eq 'POST' and http_status eq 204`;
// Never turn a failed or incomplete time window into a zero.
for (let first = start; first < end; first += 7 * day) {
  const last = Math.min(end, first + 7 * day);
  for (const row of totals(first, last, html + " and http_status eq 200 and " +
      oneOf("referrer_hostname", domains), "referrer_hostname")) {
    const source = aiHosts[row.referrer_hostname.replace(/^www\./, "")];
    referrals[source] += row.vercel_request_count_sum;
  }
  for (const row of totals(first, last, html + " and " + oneOf("bot_name", bots), "bot_name", "http_status")) {
    const statuses = crawlers[row.bot_name] ??= {};
    const status = row.http_status;
    statuses[status] = (statuses[status] ?? 0) + row.vercel_request_count_sum;
  }
  // Stay below the query's 50-group truncation boundary as the allowlist grows.
  const batch = Math.max(1, Math.floor(49 / actions.length));
  for (const [name, engines] of Object.entries(engagement)) {
    const sources = name === "Source tag only" ? [...new Set(Object.values(aiHosts))].map(engine => "tag-" + engine.toLowerCase() + "/") :
      searchEngines.filter(engine => referralLabel(engine) === name).map(engine => engine.toLowerCase() + "/");
    for (let start = 0; start < sources.length; start += batch) {
      const filter = sources.slice(start, start + batch).map(s => `startswith(request_path, '${eventPrefix}${s}')`).join(" or ");
      for (const row of totals(first, last, post + " and (" + filter + ")", "request_path")) {
        const event = parseEvent(row.request_path);
        if (!event || (event.tagged ? "Source tag only" : referralLabel(event.engine)) !== name) {
          throw new Error("Unexpected discovery event path");
        }
        const counts = engines[event.engine] ??= Object.fromEntries(actions.map(a => [a, 0]));
        counts[event.action] += row.vercel_request_count_sum;
      }
    }
  }
}
console.log(JSON.stringify({
  host, from: iso(start), untilExclusive: iso(end),
  measure: "HTML GET requests. Counts may include repeats or automation. Missing referrers are invisible.",
  aiReferralsHttp200: referrals,
  actionKeys: actions,
  conversionMeasure: "Opted-in actions once per page load. Each booking step has one route combining prior activities. Activity groups overlap. A completed checklist can include holds. Verify bookings in the CRM.",
  engagement,
  botRequestsByHttpStatus: crawlers,
}, null, 2));

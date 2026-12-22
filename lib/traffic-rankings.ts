import { createHash } from "node:crypto";
import type { Sql } from "postgres";
import { z } from "zod";

const day = z.iso.date();
const count = z.int().nonnegative();
const google = { start: day, asOf: day, clicks: count, impressions: count };
const tally = (limit: number) => z.strictObject({ hits: count, total: count.max(limit) })
  .refine(x => x.hits <= x.total);
const recommendations = (limit: number) => z.strictObject({
  hits: count, total: count.max(limit),
  ranks: z.record(z.string().regex(/^[1-9]\d{0,2}$/), z.int().positive()),
}).refine(x => x.hits <= x.total && Object.values(x.ranks).reduce((a,b) => a+b,0) <= x.hits);

// These are separate samples. Only dates, counts and measured positions can
// reach the report. Never trust arbitrary text, even from a private cache.
const schema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("web"), ...google, position: z.number().min(1).nullable() }),
  z.strictObject({ kind: z.literal("googleAI"), ...google }),
  z.strictObject({
    kind: z.literal("citations"), asOf: day,
    chatgpt: tally(10), perplexity: tally(10), copilot: tally(10),
  }),
  z.strictObject({
    kind: z.literal("recommendations"), asOf: day,
    freight: recommendations(9), roi: recommendations(3),
  }),
]);
type Ranking = z.infer<typeof schema>;
const kinds = ["web", "googleAI", "citations", "recommendations"] as const;
const days = (end: string, start: string) => (Date.parse(end) - Date.parse(start)) / 86400_000;

export function validRanking(input: unknown, today: string) {
  const result = schema.safeParse(input);
  if (!result.success) return;
  const value = result.data;
  const age = days(today, value.asOf);
  if (age < 0 || age >= 28) return;
  if ("start" in value) {
    const span = days(value.asOf, value.start);
    if (span < 0 || span > 6 || (!value.impressions && value.clicks)) return;
    if (value.kind === "web" && (value.position === null) !== (value.impressions === 0)) return;
  } else if (value.kind === "citations") {
    if (!value.chatgpt.total && !value.perplexity.total && !value.copilot.total) return;
  } else if (!value.freight.total && !value.roi.total) return;
  return value;
}

// Fixed cache keys, separate from the HMAC delivery receipts. The publisher
// does not need the website session secret or Slack webhook.
export function rankingId(kind: Ranking["kind"]) {
  return createHash("sha256").update("endurance:website-traffic:rankings:v1:" + kind).digest("hex");
}

export async function readRankings(sql: Sql, today: string) {
  const rows = await sql`select id, payload from web.receipts
    where id in ${sql(kinds.map(rankingId))} and expires > now()`;
  const values: Ranking[] = [];
  for (const row of rows) {
    try {
      const value = validRanking(JSON.parse(row.payload), today);
      if (value && row.id === rankingId(value.kind)) values.push(value);
    } catch { /* A broken source must not suppress the other sections. */ }
  }
  return values;
}

const dateLabel = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
function period(value: Ranking, today: string) {
  const start = "start" in value ? value.start : value.asOf;
  const range = dateLabel.formatRange(new Date(start), new Date(value.asOf));
  const stale = days(today, value.asOf) > ("start" in value ? 4 : 9);
  return range.replace(/\s*–\s*/g, "–") + (stale ? " · update overdue" : "");
}
function metric(n: number, noun: string) {
  return n.toLocaleString("en-US") + " " + noun + (n === 1 ? "" : "s");
}
const fraction = (x: {hits: number; total: number}) => x.total ? x.hits + "/" + x.total : "unavailable";

function places(label: string, x: z.infer<ReturnType<typeof recommendations>>) {
  if (!x.total) return label + " · unavailable";
  const ranks = Object.entries(x.ranks).map(([rank,n]) => "#" + rank + " in " + n);
  const unordered = x.hits - Object.values(x.ranks).reduce((a,b) => a+b,0);
  if (unordered) ranks.push(unordered + " without a rank");
  return [label + " · recommended in *" + fraction(x) + "*", ...ranks].join(" · ");
}

export function renderRankings(values: Ranking[], today: string) {
  const web = values.find(x => x.kind === "web");
  const ai = values.find(x => x.kind === "googleAI");
  const citations = values.find(x => x.kind === "citations");
  const recs = values.find(x => x.kind === "recommendations");
  const lines: string[] = [];
  if (web) {
    lines.push("*SEO · Google Search* · " + period(web,today));
    const stats = [metric(web.impressions,"impression"), metric(web.clicks,"click")];
    if (web.position !== null) {
      stats.unshift("Avg. position *" + web.position.toFixed(1) + "*");
      stats.push((100 * web.clicks / web.impressions).toFixed(1) + "% CTR");
    } else stats.unshift("Position unavailable");
    lines.push(stats.join(" · "));
  } else lines.push("*SEO · Google Search* · unavailable");
  lines.push("*Google AI features* · " + (ai ? [period(ai,today), metric(ai.impressions,"impression"),
    metric(ai.clicks,"click")].join(" · ") : "unavailable"));

  lines.push("", "*AEO/GEO · weekly AI checks*");
  if (citations) {
    const { chatgpt, perplexity, copilot } = citations;
    const total = chatgpt.total + perplexity.total + copilot.total;
    const hits = chatgpt.hits + perplexity.hits + copilot.hits;
    lines.push(period(citations,today) + " · Cited in *" + hits + "/" + total + "* answers" +
      (total < 30 ? " · " + (30-total) + " excluded" : ""));
    lines.push("ChatGPT " + fraction(chatgpt) + " · Perplexity " + fraction(perplexity) +
      " · Copilot " + fraction(copilot));
  } else lines.push("Citations unavailable");
  if (recs) {
    lines.push(period(recs,today) + " · Recommendation checks · ChatGPT, Grok, Perplexity",
      places("Freight",recs.freight), places("ROI calculator",recs.roi));
  } else lines.push("Recommendations unavailable");
  return lines.join("\n");
}

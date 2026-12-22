import { handleSchedule } from "@vercel/schedules";
import { heading, isReportTime, reportDay, scheduledTraffic } from "@/lib/website-traffic";
import { checkTrafficHook, postTraffic } from "@/lib/traffic-delivery";
import { store } from "@/lib/security-store";
import { readServerTraffic, renderServerTraffic } from "@/lib/server-traffic";
import { readRankings, renderRankings } from "@/lib/traffic-rankings";

export const maxDuration = 90;

// Private Vercel schedule target. No URL, request body or caller-provided
// destination is used. Preview and staging never read or post production data.
export const POST = handleSchedule(async (run) => {
  if (process.env.VERCEL_ENV !== "production" || run.name !== "website-traffic" ||
      run.namespace !== "default" || run.source !== "static") return;
  const ownerId = process.env.WEBSITE_TRAFFIC_OWNER_ID?.trim();
  const project = process.env.VERCEL_PROJECT_ID?.trim();
  const hook = process.env.WEBSITE_TRAFFIC_SLACK_WEBHOOK?.trim();
  if (!ownerId || !project || !hook) throw new Error("Traffic report configuration incomplete");
  checkTrafficHook(hook);
  const period = reportDay(run.scheduledAt);
  let server = null;
  try {
    server = await readServerTraffic(store(), period.day);
  } catch { /* A missing or invalid snapshot must not suppress the report. */ }
  console.info("Website traffic server counts",period.day,server ? "ready" : "unavailable");
  if (server) console.info("Website traffic breakdowns", "pages", server.pages ? "ready" : "unavailable",
    "referrers", server.sources ? "ready" : "unavailable");
  const summary = renderServerTraffic(server);
  let report;
  try {
    report = await scheduledTraffic(run.scheduledAt, {ownerId,projectIds:[project]},
      process.env.WEBSITE_TRAFFIC_METRICS_TOKEN?.trim() ?? "", summary);
  } catch (error) {
    if (!server) throw error;
    console.warn("Website traffic Web Analytics unavailable");
    report = { day:period.day, text:[heading(period),summary,"","*Opted-in Web Analytics* · unavailable"].join("\n") };
  }
  const today = reportDay(run.scheduledAt, 0).day;
  try {
    const rankings = await readRankings(store(), today);
    report.text += "\n\n" + renderRankings(rankings, today);
    console.info("Website traffic rankings", rankings.length, "sources");
  } catch {
    console.warn("Website traffic rankings unavailable");
    report.text += "\n\nSEO and AEO/GEO rankings unavailable.";
  }
  // An off-hour manual run verifies metrics access without posting to Slack.
  if (!isReportTime(run.scheduledAt)) {
    console.info("Website traffic", report.day, "preview completed");
    return;
  }
  const delivery = await postTraffic(report, hook);
  console.info("Website traffic",report.day,delivery);
});

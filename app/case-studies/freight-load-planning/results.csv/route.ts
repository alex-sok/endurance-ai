import { SITE_URL } from "@/lib/seo";
import { counts, gap, path, planningLimit, replies, replyLimit } from "../records";

export const dynamic = "force-static";

export function GET() {
  const rows = [
    ["Review period", "Sample", "Measure", "Count", "Unit", "Absolute difference from planner (trucks)", "Limit", "Source"],
    ...counts.map(([label, count]) => ["December 2026", "One shipment", label, count, "trucks",
      gap(count), planningLimit, SITE_URL + path + "#truck-count"]),
    ...[["Messages sent", replies.sent], ["Messages answered", replies.answered]].map(([label, count]) =>
      ["December 8-9 2026", "One planner", label, count, "messages", "", replyLimit, SITE_URL + path + "#responses"]),
  ];
  const body = rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  return new Response(body + "\r\n", { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="endurance-load-planning.csv"',
  } });
}

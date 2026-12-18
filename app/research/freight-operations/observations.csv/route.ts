import { SITE_URL } from "@/lib/seo";
import { observations, result, studyPath } from "../analysis";

export const dynamic = "force-static";

export function GET() {
  const rows = [
    ["Product", "Observation period", "Measure", "Numerator", "Denominator", "Multiplier", "Result", "Unit", "Source", "Limitation", "Method", "Calculation link"],
    ...observations.flatMap(item => item.measures.map(measure => [
      item.product, item.window, ...measure.slice(0, 4), result(measure), measure[4], SITE_URL + item.source, item.limit, item.method, SITE_URL + studyPath + "#" + measure[6],
    ])),
  ];
  const csv = rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  return new Response(csv + "\r\n", { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="endurance-freight-observations.csv"',
  } });
}

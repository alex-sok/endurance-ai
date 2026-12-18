import { ACTIONS } from "@/app/brain-os/use-cases/content";

export const dispatchSource = "/brain-os/use-cases#actions";
export const payrollSource = "/margins/proof#counting";
export const download = "/research/freight-operations/observations.csv";
export const studyPath = "/research/freight-operations";
const actions = ACTIONS.chart.rows.filter(row => row.group.startsWith("System of record"));
const writes = actions.reduce((total, row) => total + row.value, 0);
const created = actions.find(row => row.label === "Orders created")!.value;

// Count later voids in the creation cohort, not every void action that
// happened in the calendar window. Reconcile to the study in check-seo.py.
const laterVoids = 9;
const payroll = { loads: 24299, auditLines: 38015, repeats: 20, exposure: 5491 };
export const observations = [
  {
    anchor: "dispatch", product: "Brain OS", title: "One in four changes created an order",
    source: dispatchSource, sourceLabel: "Dispatch session log summary",
    window: "September 21 to September 25, 2026, through 11:09 a.m. Eastern",
    method: "At one freight operation, nine people requested changes to the system of record. We summed the nine action categories in the session log summary. Each successful entry counted once. Scheduled jobs, load board actions and email were excluded.",
    measures: [
      ["Order creations as a share of changes", created, writes, 100, "%", 1],
      ["Created orders later voided through Brain OS", laterVoids, created, 100, "%", 1],
    ],
    interpretation: "Five people created 94 orders. Nine of those orders were later voided through Brain OS. The log separately lists 13 void actions during the window, which can include orders created earlier. Use nine when following this group of 94.",
    limit: "The log records actions. It does not establish why an order was voided, how many shipments were completed or how much labor was saved. Friday was a partial day.",
    check: "Export successful writes from a fixed period. Count creation events, then track their order IDs forward to find subsequent voids. Keep the follow-up cutoff with the result.",
  },
  {
    anchor: "payroll", product: "Margins", title: "20 duplicate loads across 24,299 priced",
    source: payrollSource, sourceLabel: "Commission audit method and counts",
    window: "March 29 to August 16, 2026 · 20 closed weekly runs",
    method: "One brokerage reviewed on August 24, 2026 had 38,015 audit lines. Each line pairs a load with an earner. Multiple people may legitimately share a load. The duplicate frequency below uses priced loads as its denominator.",
    measures: [
      ["Duplicates stopped per 10,000 loads priced", payroll.repeats, payroll.loads, 10000, "per 10,000", 2],
      ["Approximate exposure per duplicate load", payroll.exposure, payroll.repeats, 1, "USD", 2],
      ["Audit lines per load priced", payroll.auditLines, payroll.loads, 1, "lines", 2],
    ],
    interpretation: "The duplicate check identified about $5,491 that would have been paid twice. The wider queue contained 605 exceptions, including unrelated issues. Dividing the amount by all exceptions would understate the exposure per duplicate.",
    limit: "The dollar figure estimates duplicate payouts prevented. It excludes fees, implementation costs and labor. These data cannot establish net savings, an annual return or a typical rate for other brokerages.",
    check: "Compare each load, earner and rule to earlier closed runs. Separate revised bills and valid splits. Count confirmed duplicate loads once and add only the amounts that would have been paid twice.",
  },
] as const;

export type Measure = typeof observations[number]["measures"][number];

export function result([, numerator, denominator, scale, , precision]: Measure) {
  return (numerator / denominator * scale).toFixed(precision);
}
export function display(metric: Measure) {
  const unit = metric[4];
  return unit === "USD" ? "≈ $" + result(metric) : result(metric) + (unit === "%" ? "%" : "");
}

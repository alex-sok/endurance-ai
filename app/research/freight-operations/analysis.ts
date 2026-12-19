import { LEDGER } from "@/components/margins/proof-content";
import { ACTIONS, ADOPTION } from "@/app/brain-os/use-cases/content";

export const dispatchSource = "/brain-os/use-cases#actions";
export const payrollSource = "/margins/proof#counting";
export const download = "/research/freight-operations/observations.csv";
export const studyPath = "/research/freight-operations";
export const dispatchChanges = ACTIONS.chart.rows.filter(row => row.group.startsWith("System of record"));
export const dispatchTotal = dispatchChanges.reduce((total, row) => total + row.value, 0);
const created = dispatchChanges.find(row => row.label === "Orders created")!.value;

// Count later voids in the creation cohort, not every void action that
// happened in the calendar window. Reconcile to the study in check-seo.py.
const laterVoids = 9;
function ledgerValue(label: string) {
  const row = LEDGER.rows.find(row => row.label === label);
  if (!row || !/^\$?[\d,]+$/.test(row.figure)) throw new Error("Check the commission ledger for " + label);
  return Number(row.figure.replace(/[$,]/g, ""));
}
const payroll = {
  loads: ledgerValue("Loads priced"), auditLines: ledgerValue("Audit lines behind those payouts"),
  repeats: ledgerValue("Duplicate loads stopped before payment"), exposure: 5491,
  exceptions: ledgerValue("Exceptions raised and worked"), settled: ledgerValue("Commission settled through Margins"),
};
const comments = dispatchChanges.find(row => row.label === "Stop comments added")!.value;
const people = ADOPTION.people.points;
const first = people.find(point => point.label === "21 Aug")!.value;
const last = people.find(point => point.label === "24 Sep")!.value;
// Leave out both Fridays. The later Friday ends at 11:09 a.m. Eastern.
const fullDays = (values: number[]) => values.slice(0, 4).reduce((total, v) => total + v, 0);
const earlier = fullDays(ADOPTION.weekdays.lastWeek);
const recent = fullDays(ADOPTION.weekdays.thisWeek);
export const studySources = [dispatchSource, payrollSource, "/margins/proof#ledger", "/brain-os/use-cases#adoption"];

export const observations = [
  {
    anchor: "dispatch", product: "brainOS", title: "One in four changes created an order",
    source: dispatchSource, sourceLabel: "Dispatch session log summary",
    window: "September 21 to September 25, 2026, through 11:09 a.m. Eastern",
    method: "At one freight operation, nine people requested changes to the system of record. We summed the nine action categories in the session log summary. Each successful entry counted once. Scheduled jobs, load board actions and email were excluded.",
    measures: [
      ["Order creations as a share of changes", created, dispatchTotal, 100, "%", 1, "order-share"],
      ["Created orders later voided through brainOS", laterVoids, created, 100, "%", 1, "order-voids"],
      ["Stop comments as a share of recorded changes", comments, dispatchTotal, 100, "%", 1, "stop-comments"],
    ],
    interpretation: "Five people created 94 orders. The team later voided nine of them. We counted the nine later voids by following those order IDs. The log’s 13 void actions count activity during the reporting window and can include orders created earlier.",
    limit: "The log records actions. It does not establish why an order was voided, how many shipments were completed or how much labor was saved. Friday was a partial day.",
    check: "Export successful writes from a fixed period. Count creation events, then track their order IDs forward to find subsequent voids. Keep the follow-up cutoff with the result.",
  },
  {
    anchor: "payroll", product: "Margins", title: "How many duplicate freight commissions did the brokerage catch?",
    source: payrollSource, sourceLabel: "Commission audit method and counts",
    window: "March 29 to August 16, 2026 · 20 closed weekly runs",
    method: "One brokerage reviewed on August 24, 2026 had 38,015 audit lines. Count one line per earner on each load. A valid two-person split creates two lines for one load. The duplicate frequency below uses priced loads as its denominator.",
    measures: [
      ["Duplicates stopped per 10,000 loads priced", payroll.repeats, payroll.loads, 10000, "per 10,000", 2, "duplicate-rate"],
      ["Approximate exposure per duplicate load", payroll.exposure, payroll.repeats, 1, "USD", 2, "duplicate-exposure"],
      ["Audit lines per load priced", payroll.auditLines, payroll.loads, 1, "lines", 2, "audit-density"],
    ],
    interpretation: "The wider queue contained 605 exceptions, including unrelated issues. Dividing the amount by all exceptions would understate the exposure per duplicate.",
    limit: "The dollar figure estimates duplicate payouts prevented. It excludes fees, implementation costs and labor. These data cannot establish net savings, an annual return or a typical rate for other brokerages.",
    check: "Compare each load, earner and rule to earlier closed runs. Separate revised bills and valid splits. Count confirmed duplicate loads once and add only the amounts that would have been paid twice.",
  },
  {
    anchor: "workload", product: "Margins", title: "What did a weekly pay run involve?",
    source: "/margins/proof#ledger", sourceLabel: "Commission ledger totals",
    window: "March 29 to August 16, 2026 · 20 closed weekly runs",
    method: "The brokerage worked 605 exceptions over 20 closed runs. In the same period, it settled $4,015,094 in commissions across 24,299 priced loads. We divided each total by the quantity it describes.",
    measures: [
      ["Exceptions worked per closed weekly run", payroll.exceptions, 20, 1, "exceptions", 2, "exceptions-per-run"],
      ["Commission settled per priced load", payroll.settled, payroll.loads, 1, "USD per load", 2, "commission-per-load"],
    ],
    interpretation: "Use exceptions per run to size a review queue. The commission figure represents total payouts spread across priced loads. Multiple earners can share one load.",
    limit: "Averages hide variation between weeks and loads. An exception may lead to a valid payment. Neither figure measures savings, an error rate or a guaranteed commission.",
    check: "Select closed runs only. Count the exceptions worked, sum the commissions settled and count priced loads once each. Reconcile those totals to the ledger before calculating either average.",
  },
  {
    anchor: "adoption", product: "brainOS", title: "How did weekly participation change?",
    source: "/brain-os/use-cases#adoption", sourceLabel: "Weekly participation records",
    window: "Seven days ending August 21 and seven days ending September 24, 2026",
    method: `At one brokerage, ${first} people asked brainOS a question in the first window and ${last} in the second. The difference was ${last - first} people. We divided the second count by the first.`,
    measures: [
      ["Weekly question askers relative to the first window", last, first, 1, "times", 2, "weekly-participation"],
    ],
    interpretation: "Each person counts once per window, whether they asked one question or a hundred.",
    limit: "The two counts do not identify returning users, total eligible headcount or hours saved. They cannot establish retention or company-wide adoption.",
    check: "Count distinct people who asked a question during each seven-day window. Use the same account exclusions and team boundary in both periods.",
  },
  {
    anchor: "usage", product: "brainOS", title: "What changed over four full weekdays?",
    source: "/brain-os/use-cases#adoption", sourceLabel: "Daily question counts",
    window: "September 14–17 and September 21–24, 2026 · Monday through Thursday",
    method: `At the same brokerage, staff sent ${earlier} questions in the earlier period and ${recent} in the later one, an increase of ${recent - earlier}. We excluded both Fridays because the second Friday’s log ended at 11:09 a.m. Eastern.`,
    measures: [
      ["Increase in questions over matching weekdays", recent - earlier, earlier, 100, "%", 1, "weekday-change"],
    ],
    interpretation: "Matching weekdays avoids comparing a complete Friday with a partial day. The numerator is the increase. The denominator is the earlier four-day total.",
    limit: "Questions measure message volume. Repeated questions count separately. This comparison cannot establish productivity or a long-term trend.",
    check: "Sum Monday through Thursday messages in Teams for each period, excluding Endurance staff. Subtract the earlier total from the later total, then divide by the earlier total.",
  },
] as const;

export type Measure = typeof observations[number]["measures"][number];

export function result([, numerator, denominator, scale, , precision]: Measure) {
  return (numerator / denominator * scale).toFixed(precision);
}
export function display(metric: Measure) {
  const unit = metric[4];
  if (unit === "USD") return "≈ $" + result(metric);
  if (unit === "USD per load") return "$" + result(metric);
  return result(metric) + (unit === "%" ? "%" : unit === "times" ? "×" : "");
}

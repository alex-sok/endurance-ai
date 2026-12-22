import { cents } from "../../industry-resources/cost-model.ts";
import type { estimate, example } from "./estimate.ts";

export type Estimate = ReturnType<typeof estimate>;
export const assumptions = {
  sites: "2", wait: "3", shared: "500", currentMisses: "1", pilotMisses: "1", loss: "100",
};
export type Rollout = typeof assumptions;
export const fields = {
  sites: "Locations, including the first",
  wait: "Months before other locations start",
  shared: "Shared rollout cost, once ($)",
  currentMisses: "Missed errors per site per month today",
  pilotMisses: "Missed errors per site per month with AI",
  loss: "Average unrecovered loss per missed error ($)",
};
export type Key = keyof Rollout;
export const keys = Object.keys(fields) as Key[];
const limits = { sites: 100, wait: 11, currentMisses: 10000, pilotMisses: 10000 };
export function valid(key: Key, input: string) {
  if (key === "shared" || key === "loss") {
    const amount = cents(input);
    return amount !== null && (key === "shared" || amount <= 100000000);
  }
  return /^\d+$/.test(input) && Number(input) >= (key === "sites" ? 1 : 0) && Number(input) <= limits[key];
}

export function forecast(inputs: typeof example, result: Estimate, assumptions: Rollout) {
  if (!result || result.net === null || keys.some(key => !valid(key, assumptions[key]))) return null;
  const shared = cents(assumptions.shared)!;
  const loss = cents(assumptions.loss)!;
  const sites = Number(assumptions.sites);
  const waiting = (sites - 1) * Number(assumptions.wait);
  const active = sites * 12 - waiting;
  const currentLoss = Number(assumptions.currentMisses) * loss;
  const pilotLoss = Number(assumptions.pilotMisses) * loss;
  const originalFees = cents(inputs.current.fees)!;
  const pilotFees = cents(inputs.pilot.fees)!;
  const operating = originalFees + result.current.monthlyStaff + currentLoss;
  const current = sites * (result.current.annual + 12 * currentLoss);
  const setup = sites * cents(inputs.pilot.setup)! + shared;
  // The baseline setup is avoidable. Existing locations keep current monthly
  // costs while waiting, with no duplicate setup or software fee.
  const investment = setup - sites * cents(inputs.current.setup)! + active * (pilotFees - originalFees);
  const scenario = (staff: number, missed: number) => {
    const cost = setup + waiting * operating + active * (pilotFees + staff + missed);
    const net = current - cost;
    return { cost, net, roi: investment > 0 ? net / investment : null, loss: active * missed + waiting * currentLoss };
  };
  return {
    active, waiting, current, currentLoss: sites * 12 * currentLoss, investment, setup,
    base: scenario(result.pilot.monthlyStaff, pilotLoss),
    downside: scenario(Math.round(1.25 * result.pilot.monthlyStaff), pilotLoss + loss),
  };
}

export const dollars = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger",
}).format(value / 100);
export const returnLabel = (ratio: number | null) => ratio === null
  ? "Unavailable without positive incremental setup and fees"
  : new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(ratio);
export function difference(net: number) {
  return net === 0 ? "Break-even" : dollars(Math.abs(net)) + (net > 0 ? " lower cost" : " extra cost");
}

export function executiveBrief(inputs: typeof example, result: Estimate, values: Rollout, mode: string, sample: boolean) {
  const f = forecast(inputs, result, values);
  if (!f || !result) return null;
  const scope = (key: "current" | "pilot") => [
    key === "current" ? "Current process per site" : "AI pilot per site",
    "Setup " + dollars(cents(inputs[key].setup)!),
    "Monthly fees " + dollars(cents(inputs[key].fees)!),
    "Monthly labor " + dollars(result[key].monthlyStaff),
    "Verified monthly tasks " + inputs[key].verified,
    ...(mode === "totals" ? [] : [
      "Processing hours per month " + inputs[key].work,
      "Hourly cost " + dollars(cents(inputs[key].rate)!),
      ...(mode === "hours" ? [
        "Review hours " + inputs[key].review, "Rework hours " + inputs[key].rework,
      ] : [
        "Review share " + inputs[key].reviewPct + "% at " + inputs[key].reviewMins + " minutes",
        "Rework share of reviewed tasks " + inputs[key].redoPct + "% at " + inputs[key].redoMins + " minutes",
      ]),
    ]),
  ];
  return [
    "First-year business case | Endurance AI Labs", sample ? "Fictional example" : "Planning estimates. Check every assumption against the quote.",
    "https://endurancelabs.ai/tools/ai-agent-roi#rollout", "",
    "Finance decision", "Current cost " + dollars(f.current) + " including missed errors of " + dollars(f.currentLoss),
    "Planned cost " + dollars(f.base.cost) + " including missed errors of " + dollars(f.base.loss),
    "Planned difference " + difference(f.base.net) + " | ROI " + returnLabel(f.base.roi),
    "Downside cost " + dollars(f.downside.cost) + " including missed errors of " + dollars(f.downside.loss),
    "Downside difference " + difference(f.downside.net) + " | ROI " + returnLabel(f.downside.roi),
    "Downside adds 25% to pilot staff cost and one missed error per active site per month.",
    "Incremental setup and fees used for ROI " + dollars(f.investment), "",
    "Scope and assumptions", ...keys.map(key => fields[key] + "  " + values[key]),
    "AI site-months " + f.active + " | Site-months on current process " + f.waiting,
    "Start one site immediately. Others switch together after the delay. Charge shared setup once.",
    "Include only avoidable current setup and losses outside existing staff and rework costs.",
    "The model assumes the same monthly volume and costs at each location. Labor savings can represent capacity rather than cash.",
    "", ...scope("current"), "", ...scope("pilot"), "",
    "Before approval", "Budget owner ___________________   Decision date ___________________",
    "Quote and committed first-year fees ___________________",
    "Verified quality threshold and fallback plan ___________________",
    "Approve, revise or stop ___________________",
    "https://endurancelabs.ai/enterprise#purchasing",
  ].join("\n");
}

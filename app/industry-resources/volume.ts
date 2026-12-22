import { cents } from "./cost-model.ts";

export type Workload = readonly [number, string, number, number];

export function sampleFor([volume, , before, after]: Workload) {
  return {
    volume: String(volume), before: String(before), after: String(after), hourly: "40",
    sites: "1", delay: "0", shared: "600", setup: "0", monthly: "40",
    priorErrors: "0", newErrors: "0", loss: "0",
  };
}
export type Inputs = ReturnType<typeof sampleFor>;
export const fields: Record<keyof Inputs, [string, number, number, boolean?]> = {
  volume: ["Cases per site each month", 1, 1000000],
  before: ["Minutes now per case", 0, 1440],
  after: ["Pilot minutes including rework", 0, 1440],
  hourly: ["Staff cost per hour ($)", 0, 10000, true],
  sites: ["Sites", 1, 1000],
  delay: ["Months until other sites start", 0, 11],
  shared: ["Shared setup once ($)", 0, 10000000, true],
  setup: ["Setup per site ($)", 0, 10000000, true],
  monthly: ["Extra fee per active site per month ($)", 0, 10000000, true],
  priorErrors: ["Misses per 1,000 cases today", 0, 1000],
  newErrors: ["Misses per 1,000 in pilot", 0, 1000],
  loss: ["Unrecovered loss per miss ($)", 0, 1000000, true],
};
export const keys = Object.keys(fields) as (keyof Inputs)[];
export function valueOf(k: keyof Inputs, v: string) {
  const [, min, max, money] = fields[k];
  const amount = money ? cents(v) : /^\d+$/.test(v) ? Number(v) : null;
  const factor = money ? 100 : 1;
  return amount !== null && amount >= min * factor && amount <= max * factor ? amount : null;
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const usd = (amount: number) => currency.format(amount / 100);
export const count = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function economics(input: Inputs) {
  const v = {} as Record<keyof Inputs, number>;
  for (const k of keys) {
    const amount = valueOf(k, input[k]);
    if (amount === null) return;
    v[k] = amount;
  }
  const active = 12 + (v.sites - 1) * (12 - v.delay);
  const cases = active * v.volume;
  const setup = v.shared + v.setup * v.sites;
  const cost = setup + v.monthly * active;
  // One unit is 1/3000 of a cent. Keep fractional per-case benefits through
  // the last division so a rounded display never reduces the threshold.
  const labor = (v.before - v.after) * v.hourly * 50;
  const loss = (v.priorErrors - v.newErrors) * v.loss * 3;
  const contribution = labor + loss;
  const unit = BigInt(3000);
  const safety = BigInt(Number.MAX_SAFE_INTEGER) * unit;
  function total(rate: number) { return BigInt(rate) * BigInt(cases); }
  function rounded(n: bigint) {
    const abs = n < 0 ? -n : n;
    return (n < 0 ? -1 : 1) * Number((abs + BigInt(1500)) / unit);
  }
  const net = total(contribution) - BigInt(cost) * unit;
  const conservative = total(Math.min(labor, labor / 5 * 4) + Math.min(0, loss)) - BigInt(cost) * unit;
  if ([total(labor), total(loss), net, conservative].some(x => x > safety || x < -safety)) return;
  const threshold = contribution > 0 ? Number((BigInt(cost) * unit + BigInt(active * contribution) - BigInt(1)) / BigInt(active * contribution)) : null;
  const budget = total(contribution) - BigInt(setup) * unit;
  const cap = budget < 0 ? null : Number(budget / BigInt(active * 3000));
  const decision = net < 0 ? "Keep the current method at this price." :
    net === BigInt(0) ? "The two methods break even. Verify the assumptions before switching." :
    conservative < 0 ? "The downside case loses money. Test the workload or negotiate a lower fee." :
    "Validate the estimates in a limited pilot before expanding.";
  return {
    active, cases, setup, cost, cap, threshold, hours: (v.before - v.after) * cases / 60,
    labor: rounded(total(labor)), loss: rounded(total(loss)), net: rounded(net),
    downside: rounded(conservative), decision,
  };
}

type Result = NonNullable<ReturnType<typeof economics>>;
export function thresholdText(r: Result, unit: string) {
  if (r.threshold === null) return "Volume alone cannot cover added fees. Each case provides zero or negative incremental value.";
  if (r.threshold === 0) return "There are no additional fees to cover.";
  return "Break-even volume per active site per month · " + count(r.threshold) + " " + unit + ".";
}

export function volumeMemo(title: string, path: string, unit: string, input: Inputs) {
  const r = economics(input);
  if (!r) return;
  return [
    title + " · First-year volume review · USD", "https://endurancelabs.ai" + path + "#break-even-volume",
    "Planning assumptions only. Confirm fees in writing. Count only incremental costs.",
    ...keys.map(k => fields[k][0] + " · " + input[k]), "",
    count(r.cases) + " cases over " + count(r.active) + " active site-months",
    "Change in available hours · " + count(r.hours), "Staff time value · " + usd(r.labor),
    "Expected loss reduction · " + usd(r.loss), "Setup and recurring charges · " + usd(r.cost),
    "Net first-year value · " + usd(r.net), "Downside · " + usd(r.downside),
    "Downside keeps 80% of positive time savings and removes any improvement in errors.",
    thresholdText(r, unit), "Maximum monthly fee per active site · " + (r.cap === null ? "Over budget even at zero" : usd(r.cap)),
    r.decision, "Value per case = minutes saved × hourly cost / 60 + reduction in misses per 1,000 × loss / 1,000.",
    "Time saved may have no payroll effect. Reconcile confirmed cash savings separately. Exclude earlier collections and unresolved amounts.",
    "Verified cash impact ______   Owner ______   Approval date ______",
  ].join("\n");
}

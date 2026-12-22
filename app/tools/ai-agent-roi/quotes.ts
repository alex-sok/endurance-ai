import { cents } from "../../industry-resources/cost-model.ts";
import type { example } from "./estimate.ts";
import { dollars, difference, forecast, valid, type Estimate, type Rollout } from "./rollout.ts";

export const secondBid = { setup: "2200", shared: "500", fees: "250", staff: "500", pilotMisses: "1" };
export type Bid = typeof secondBid;
export const bidLabels = {
  setup: "Setup per site ($)", shared: "Shared setup once ($)", fees: "Monthly fee per active site ($)",
  staff: "Monthly staff per active site ($)", pilotMisses: "Missed errors per active site each month",
};
export const bidKeys = Object.keys(bidLabels) as (keyof Bid)[];
export function validBid(k: keyof Bid, value: string) {
  return k === "pilotMisses" ? valid(k, value) : cents(value) !== null;
}

type Model = NonNullable<ReturnType<typeof forecast>>;

function price(bid: Bid, model: Model) {
  const fee = cents(bid.fees)!;
  // Round down to keep a year at the ceiling within the current budget.
  const ceiling = (net: number) => {
    const available = net + model.active * fee;
    return available < 0 ? null : Math.floor(available / model.active);
  };
  return { bid, model, limit: ceiling(model.base.net), downsideLimit: ceiling(model.downside.net) };
}

export function compareBids(inputs: typeof example, result: Estimate, rollout: Rollout, other: Bid) {
  const first = forecast(inputs, result, rollout);
  if (!first || !result || !bidKeys.every(k => validBid(k, other[k]))) return null;
  const staff = cents(other.staff)!;
  const second = forecast(
    { ...inputs, pilot: { ...inputs.pilot, setup: other.setup, fees: other.fees } },
    { ...result, pilot: { ...result.pilot, monthlyStaff: staff } },
    { ...rollout, shared: other.shared, pilotMisses: other.pilotMisses },
  );
  if (!second) return null;
  const a = price({ setup: inputs.pilot.setup, fees: inputs.pilot.fees, staff: (result.pilot.monthlyStaff / 100).toFixed(2),
    shared: rollout.shared, pilotMisses: rollout.pilotMisses }, first);
  const b = price(other, second);
  const gap = Math.abs(first.base.cost - second.base.cost);
  const best = first.base.cost <= second.base.cost ? "A" : "B";
  const top = best === "A" ? first : second;
  const conclusion = top.base.net < 0
    ? "Both quotes exceed the current first-year budget. Seek revised terms before proceeding."
    : !gap ? "The quotes have equal first-year cost. Compare risk, controls and exit terms."
    : "Quote " + best + " costs " + dollars(gap) + " less than the other bid in year one. " +
      (top.downside.net < 0 ? "It exceeds budget in the downside case. Negotiate a cap before committing."
        : "It also fits the downside budget. Verify scope and controls before choosing.");
  return { a, b, conclusion };
}

export const feeLabel = (v: number | null) => v === null ? "Over budget even at $0" : dollars(v);
export function bidMemo(inputs: typeof example, result: Estimate, rollout: Rollout, other: Bid, sample: boolean) {
  const comparison = compareBids(inputs, result, rollout, other);
  if (!comparison || !result) return;
  const { a, b, conclusion } = comparison;
  return [
    "Endurance AI Labs · First-year quote comparison · USD",
    sample ? "Fictional example" : "Planning estimates. Check all figures against both written quotes.",
    "https://endurancelabs.ai/tools/ai-agent-roi#quotes", "", conclusion, "",
    "Common assumptions",
    rollout.sites + " locations with " + inputs.current.verified + " verified tasks per site per month.",
    "First site starts immediately. Other locations wait " + rollout.wait + " months.",
    a.model.active + " active site-months. Current operations continue during " + a.model.waiting + " waiting site-months.",
    "Current first-year cost across all sites " + dollars(a.model.current),
    "Current setup per site " + dollars(cents(inputs.current.setup)!) + ", monthly fees " + dollars(cents(inputs.current.fees)!) +
      ", monthly staff " + dollars(result.current.monthlyStaff) + ".",
    "Current misses per site each month " + rollout.currentMisses + ", loss per uncorrected error " + dollars(cents(rollout.loss)!),
    ...[a, b].flatMap(({ bid, model, limit, downsideLimit }, i) => [
      "", i ? "Quote B" : "Quote A",
      ...bidKeys.map(k => bidLabels[k] + " · " + bid[k]),
      "First-year operating cost including setup and losses " + dollars(model.base.cost),
      "Compared with current cost · " + difference(model.base.net),
      "Downside first-year cost " + dollars(model.downside.cost) + " · " + difference(model.downside.net),
      "Maximum monthly fee per active site at break-even " + feeLabel(limit),
      "Maximum under downside assumptions " + feeLabel(downsideLimit),
    ]),
    "", "The downside assumes 25% more pilot staff cost and one additional missed error per active site per month.",
    "Check identical output, access, review, minimums, support and exit costs. Confirm when billing starts.",
    "A lower operating cost may reflect capacity released. Verify actual budget cuts separately.",
    "Net committed first-year fees from written terms, excluding options ______",
    "Finance owner ______  Next decision ______  Date ______",
  ].join("\n");
}

import { cents, compareCosts, maxCost } from "../../industry-resources/cost-model.ts";

export const example = {
  current: { setup: "0", fees: "0", staff: "1000", verified: "100" },
  pilot: { setup: "1200", fees: "300", staff: "500", verified: "100" },
};

export function validField(field: keyof typeof example.current, value: string) {
  if (field === "verified") return /^\d+$/.test(value) && Number(value) <= maxCost;
  return cents(value) !== null;
}

// Use the same incremental investment and annual costs as the industry comparisons.
// Only compare net savings when both methods deliver the same positive volume.
export function estimate({ current, pilot }: typeof example) {
  const totals = compareCosts([current.setup, current.fees, current.staff, pilot.setup, pilot.fees, pilot.staff]);
  if (!totals || !validField("verified", current.verified) || !validField("verified", pilot.verified)) return null;

  const before = Number(current.verified), after = Number(pilot.verified);
  const comparable = before > 0 && before === after;
  return {
    current: {
      perTask: before ? totals.current / (12 * before) : null,
      annual: totals.current, threeYears: totals.threeYears.current,
    },
    pilot: {
      perTask: after ? totals.base.total / (12 * after) : null,
      annual: totals.base.total, threeYears: totals.threeYears.pilot,
    },
    net: comparable ? totals.base.net : null,
    roi: comparable ? totals.base.roi : null,
  };
}

import { cents, compareCosts, maxCost } from "../../industry-resources/cost-model.ts";

export const example = {
  current: { setup: "0", fees: "0", staff: "1000", verified: "100", work: "18", review: "1", rework: "1", rate: "50",
    reviewPct: "20", reviewMins: "3", redoPct: "25", redoMins: "12" },
  pilot: { setup: "1200", fees: "300", staff: "500", verified: "100", work: "6", review: "3", rework: "1", rate: "50",
    reviewPct: "30", reviewMins: "6", redoPct: "20", redoMins: "10" },
};

export type Field = keyof typeof example.current;
export function validField(field: Field, value: string) {
  if (field === "verified") return /^\d+$/.test(value) && Number(value) <= maxCost;
  const scaled = cents(value);
  return scaled !== null && (!field.endsWith("Pct") || scaled <= 10000);
}

// Hours have two decimal places. Sum the hundredths before multiplying by
// the hourly rate in cents, then round the monthly labor bill just once.
function monthlyLabor({ work, review, rework, rate }: typeof example.current) {
  const values = [work, review, rework, rate].map(cents);
  if (!values.every((value): value is number => value !== null)) return null;
  const [processing, checking, fixing, hourly] = values;
  const scaled = (processing + checking + fixing) * hourly;
  if (scaled > maxCost * 10_000) return null;
  return Math.round(scaled / 100);
}

// Use the same incremental investment and annual costs as the industry comparisons.
// Only compare net savings when both methods deliver the same positive volume.
export function estimate({ current, pilot }: typeof example, useHours = false) {
  const staff = (input: typeof current) => useHours ? monthlyLabor(input) : cents(input.staff);
  const currentStaff = staff(current), pilotStaff = staff(pilot);
  if (currentStaff === null || pilotStaff === null) return null;
  const totals = compareCosts([current.setup, current.fees, (currentStaff / 100).toFixed(2),
    pilot.setup, pilot.fees, (pilotStaff / 100).toFixed(2)]);
  if (!totals || !validField("verified", current.verified) || !validField("verified", pilot.verified)) return null;

  const before = Number(current.verified), after = Number(pilot.verified);
  const comparable = before > 0 && before === after;
  // Annual budget left after pilot setup and fees. Round down so that
  // twelve months at this limit never cost more than the current process.
  const staffBudget = 12 * pilotStaff + totals.base.net;
  return {
    current: {
      monthlyStaff: currentStaff,
      perTask: before ? totals.current / (12 * before) : null,
      annual: totals.current, threeYears: totals.threeYears.current,
    },
    pilot: {
      monthlyStaff: pilotStaff,
      perTask: after ? totals.base.total / (12 * after) : null,
      annual: totals.base.total, threeYears: totals.threeYears.pilot,
    },
    net: comparable ? totals.base.net : null,
    roi: comparable ? totals.base.roi : null,
    payback: comparable ? totals.base.payback : null,
    staffLimit: comparable && staffBudget >= 0 ? Math.floor(staffBudget / 12) : null,
  };
}

// Percentages refer to different populations. Only reviewed tasks can be redone.
// Keep fractional expected counts and round the final labor bill once.
type Scenario = typeof example.pilot;
const workloadFields: Field[] = ["verified", "work", "rate", "reviewPct", "reviewMins", "redoPct", "redoMins"];
export function workload(input: Scenario, basisPoints = cents(input.reviewPct)) {
  if (basisPoints === null || !workloadFields.every(k => validField(k, input[k]))) return null;
  const reviewed = Number(input.verified) * basisPoints / 10000;
  const redone = reviewed * Number(input.redoPct) / 100;
  const hours = (reviewed * Number(input.reviewMins) + redone * Number(input.redoMins)) / 60;
  // Fixed point for cost. The minute inputs are hundredths, rates are cents per hour.
  const scale = BigInt(10000);
  const divisor = BigInt(6000) * scale * scale;
  const units = (amount: string) => BigInt(cents(amount)!);
  const minutes = units(input.work) * BigInt(60) * scale * scale + BigInt(input.verified) * BigInt(basisPoints)
    * (units(input.reviewMins) * scale + units(input.redoPct) * units(input.redoMins));
  const bill = (minutes * units(input.rate) + divisor / BigInt(2)) / divisor;
  if (bill > BigInt(maxCost * 100)) return null;
  return { reviewed, redone, hours, staff: Number(bill) };
}

export function rateComparison(inputs: typeof example) {
  const current = workload(inputs.current), pilot = workload(inputs.pilot);
  if (!current || !pilot) return null;
  const estimateWithRates = estimate({
    current: { ...inputs.current, staff: (current.staff / 100).toFixed(2) },
    pilot: { ...inputs.pilot, staff: (pilot.staff / 100).toFixed(2) },
  });
  if (!estimateWithRates) return null;
  const { staffLimit } = estimateWithRates;
  // Highest hundredth of a percentage point that still fits the annual budget.
  let low = -1, high = 10001;
  if (staffLimit !== null) {
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      const cost = workload(inputs.pilot, mid);
      if (cost && cost.staff <= staffLimit) low = mid;
      else high = mid;
    }
  }
  return { estimate: estimateWithRates, current, pilot, limit: low < 0 ? null : low / 100 };
}

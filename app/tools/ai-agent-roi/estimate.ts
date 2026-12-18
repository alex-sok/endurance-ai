import { cents, compareCosts, maxCost } from "../../industry-resources/cost-model.ts";

export const example = {
  current: { setup: "0", fees: "0", staff: "1000", verified: "100", work: "18", review: "1", rework: "1", rate: "50" },
  pilot: { setup: "1200", fees: "300", staff: "500", verified: "100", work: "6", review: "3", rework: "1", rate: "50" },
};

export type Field = keyof typeof example.current;
export function validField(field: Field, value: string) {
  if (field === "verified") return /^\d+$/.test(value) && Number(value) <= maxCost;
  return cents(value) !== null;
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

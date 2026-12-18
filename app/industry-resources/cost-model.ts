// Dollar inputs become integer cents before any comparison. The 1B input cap
// keeps annual totals and the scenario percentages within safe integer range.
export const maxCost = 1_000_000_000;
export const variations = [10, 20, 30, 50] as const;
export type Variation = typeof variations[number];

export function cents(value: string) {
  if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(value)) return null;
  const dollars = Number(value);
  return dollars <= maxCost ? Math.round(dollars * 100) : null;
}

function payback(extraSetup: number, monthlySavings: number) {
  if (monthlySavings < 0 && extraSetup < 0) {
    // A setup saving can be used up by higher monthly costs. Count months
    // through the last one in which total cost is still at or below parity.
    const through = Math.floor(extraSetup / monthlySavings);
    return through ? "Ahead or even through month " + through : "Advantage ends in month 1";
  }
  if (!extraSetup && !monthlySavings) return "Equal costs";
  if (extraSetup <= 0 && monthlySavings >= 0) return "No extra setup cost";
  if (monthlySavings <= 0) return "No payback";
  return "Month " + Math.ceil(extraSetup / monthlySavings);
}

export function compareCosts(values: string[], variation: Variation = 20) {
  const inputs = values.map(cents);
  if (inputs.length !== 6 || !inputs.every((x): x is number => x !== null)) return null;
  const [setup, fees, staff, pilotSetup, pilotFees, pilotStaff] = inputs;
  const current = setup + 12 * (fees + staff);
  const extraSetup = pilotSetup - setup;
  const investment = extraSetup + 12 * (pilotFees - fees);

  function scenario(label: string, change: number) {
    const monthlyStaff = Math.round(pilotStaff * (100 + change) / 100);
    const monthlySavings = fees + staff - pilotFees - monthlyStaff;
    const total = pilotSetup + 12 * (pilotFees + monthlyStaff);
    const net = current - total;
    const feeBudget = current - pilotSetup - 12 * monthlyStaff;
    return {
      label, change, monthlyStaff, monthlySavings, total, net,
      // Round down so the displayed cap never exceeds the first-year budget.
      maxMonthlyFee: feeBudget < 0 ? null : Math.floor(feeBudget / 12),
      payback: payback(extraSetup, monthlySavings),
      roi: investment > 0 ? net / investment : null,
    };
  }
  const base = scenario("Your estimate", 0);
  return {
    current, investment, base,
    threeYears: { current: setup + 36 * (fees + staff), pilot: pilotSetup + 36 * (pilotFees + pilotStaff) },
    cases: [scenario("Conservative", variation), base, scenario("Optimistic", -variation)],
  };
}

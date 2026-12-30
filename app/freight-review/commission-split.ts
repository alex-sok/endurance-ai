import { cents } from "../industry-resources/cost-model.ts";

export const splitLabels = {
  revenue: "Eligible customer revenue ($)",
  cost: "Carrier and other eligible costs ($)",
  first: "Broker A share of margin (%)",
  paidA: "Already paid to A ($)",
  second: "Broker B share of margin (%)",
  paidB: "Already paid to B ($)",
};

type SplitField = keyof typeof splitLabels;
export type SplitInput = Record<SplitField, string>;
export const splitFields = Object.keys(splitLabels) as SplitField[];

export const splitExamples: Record<string, SplitInput> = {
  "Cost correction": { revenue: "4100", cost: "3310", first: "20", paidA: "184", second: "0", paidB: "0" },
  "Shipper fee posted": { revenue: "4230", cost: "3310", first: "20", paidA: "184", second: "0", paidB: "0" },
  "After payroll adjustment": { revenue: "4230", cost: "3310", first: "20", paidA: "158", second: "0", paidB: "0" },
  "Two brokers": { revenue: "5000", cost: "3000", first: "15", paidA: "300", second: "20", paidB: "0" },
  "One broker": { revenue: "2905", cost: "2297", first: "50", paidA: "0", second: "0", paidB: "0" },
};

// Dollars become cents and percentages become basis points. Both shares
// use the same margin. Prior payments belong only to their original payee.
export function commissionSplit(input: SplitInput) {
  const amounts = {} as Record<SplitField, number>;
  for (const key of splitFields) {
    const value = cents(input[key].trim());
    if (value === null) return { error: splitLabels[key] + " requires a nonnegative number up to 1 billion with at most two decimals. Omit commas and symbols." };
    amounts[key] = value;
  }
  const { revenue, cost, first, paidA, second, paidB } = amounts;
  if (first + second > 10000) return { error: "The two shares cannot exceed 100% of eligible margin together." };
  if (!first && !second) return { error: "Enter at least one broker’s percentage." };
  if (cost > revenue) return { error: "This load lost money. Check the loss provision in the agreement before calculating a commission." };
  const margin = revenue - cost;
  function line(name: string, share: number, paid: number) {
    const earned = Math.round(margin * share / 10000);
    return { name, share, paid, earned, difference: earned - paid };
  }
  const brokers = [line("A", first, paidA), line("B", second, paidB)].filter(b => b.share || b.paid);
  const retained = margin - brokers.reduce((sum, b) => sum + b.earned, 0);
  if (retained < 0) return { error: "Rounding the two shares separately exceeds the margin by a cent. Check your rounding policy with payroll." };
  return { margin, retained, brokers };
}

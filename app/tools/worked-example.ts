import type { Tool } from "../../lib/operations-tools.ts";
import { calculate, worksheets } from "./calculations.ts";

const money = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2,
});

// Keep a complete starting example in the article even when a reader changes
// the interactive form. Both the operands and the outcome come from the tool.
export function workedExample(tool: Tool) {
  const initial = worksheets[tool].fields.map(field => String(field[2]));
  const result = calculate(tool, initial);
  if ("error" in result) throw new Error("Invalid sample for " + tool);
  const [a, b, c, d, e] = initial.map(value => money.format(Number(value)));
  const intermediate = money.format(result.detail);
  const amount = money.format(result.signed);
  switch (tool) {
    case "accessorial-revenue": return `Of ${a} in supported fees, ${b} was waived. After ${c} already invoiced, ${amount} remains for billing review.`;
    case "construction-wip": return `Approved progress of ${initial[1]}% on a ${a} contract gives ${intermediate} of earned work. Subtract ${c} of gross billings to find ${amount} of underbilling.`;
    case "supplier-invoice": return `The invoice lists ${initial[0]} units and receipts cover ${initial[1]}. At the invoiced unit price of ${c}, the ${result.detail} unverified units are worth ${amount}.`;
    case "capital-draw": return `At ${initial[1]}% completion on ${a}, with ${initial[2]}% retention and ${d} already paid, the supported balance is ${intermediate}. The ${e} request exceeds it by ${amount}.`;
    case "warranty-recovery": return `The adjusted claim is ${intermediate} after ${b} of accepted reductions. A payment of ${c} leaves a ${amount} shortfall.`;
    case "design-fee": return `The design fee for ${initial[0]} additional hours at ${b} per hour is ${intermediate}. With ${c} already allowed, the proposed addition is ${amount}.`;
    case "field-ticket": return `The field ticket supports ${intermediate} for ${initial[0]} crew hours at ${b} per hour plus ${c} in equipment. With ${d} already billed, the amount to check is ${amount}.`;
    case "vendor-visits": return `The unverified visit is worth ${amount}. Site logs support ${initial[1]} of the ${initial[0]} billed visits at ${c} each.`;
    case "golf-outing": return `The remaining golf outing balance is ${amount} after ${b} in deposits and ${c} in other payments on the ${a} event.`;
    case "capital-call": return `The cash balance is ${amount} below the target. Calls of ${a} at ${initial[1]}× imply a review target of ${intermediate}, compared with ${c} available.`;
    case "delivery-payout": return `The remaining deposit shortfall is ${amount}. A ${b} refund reduces the ${a} estimate to ${intermediate}. The actual payout was ${c}.`;
    case "fee-realization": return `The ${c} bill falls ${amount} below target. Applying ${initial[1]}% to ${a} of time value produces a target of ${intermediate}.`;
  }
}

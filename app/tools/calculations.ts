import type { Tool } from "../../lib/operations-tools.ts";

type Unit = "USD" | "%" | "units" | "hours" | "×";
export const inputLimit = (unit: Unit) => unit === "%" || unit === "×" ? 100 : unit === "units" || unit === "hours" ? 1000000 : 999999999;
type Input = [label: string, unit: Unit, example: number];
type Worksheet = {
  tab: string;
  fields: Input[];
  question: string;
  answer: string;
  method: string;
  verify: string;
  detail: string;
  detailUnit?: Unit;
  labels: [positive: string, zero: string, negative: string];
  advice: [positive: string, zero: string, negative: string];
};

export const worksheets: Record<Tool, Worksheet> = {
  "accessorial-revenue": {
    tab: "Accessorials",
    fields: [["Supported fees", "USD", 580], ["Agreed waivers", "USD", 80], ["Already invoiced", "USD", 350]],
    question: "How much extra work is still unbilled?",
    answer: "A brokerage can catch a missed lumping fee by checking receipts against waivers and the customer’s invoices. Remove every waived charge before preparing the bill. Exclude linehaul and taxes. A positive difference identifies a billing question. It does not establish that the customer owes the balance.",
    method: "Subtract agreed waivers from supported fees. Subtract fees already invoiced from that net amount. Exclude linehaul and taxes from all three figures.",
    verify: "Before rebilling an unpaid lumper expense, exclude waivers and unsupported charges. Check the rate confirmation, gate times, signed delivery paperwork and receipts. Use the billing register to catch charges already included on another invoice.",
    detail: "Fees after waivers",
    labels: ["Potentially unbilled", "Fees reconcile", "Billed above support"],
    advice: ["Check the remaining fees against customer terms before drafting a charge.", "No difference on these entries. Confirm all eligible receipts were included.", "Review earlier invoices and waivers for an overlap."],
  },
  "construction-wip": {
    tab: "WIP",
    fields: [["Approved contract value", "USD", 150000], ["Approved completion", "%", 68], ["Billed through cutoff", "USD", 90000]],
    question: "Does billing match the work earned to date?",
    answer: "Compare the value of approved progress with cumulative billings for the same date. A positive gap indicates underbilling in this simplified schedule.",
    method: "Multiply approved contract value by the completion percentage. Round earned work to cents and subtract cumulative gross billings before retention.",
    verify: "Include authorized changes in contract value. Use one estimate version and cutoff throughout. Check contract billing milestones with the project controller before changing a draw.",
    detail: "Earned work",
    labels: ["Underbilled", "Billing matches", "Overbilled"],
    advice: ["Check the next billing milestone and any unsigned changes.", "Earned work and billing agree at this cutoff.", "Check for advance billing or a revised estimate."],
  },
  "supplier-invoice": {
    tab: "Receipts",
    fields: [["Units invoiced", "units", 500], ["Units received", "units", 480], ["Invoiced unit price", "USD", 12]],
    question: "What is the value of the quantity discrepancy?",
    answer: "If only part of a purchase order arrived, question the invoice total above the value of distinct posted receipts. Match a single order line and use the invoiced unit price to value the quantity discrepancy. In this example, 500 units billed less 480 received leaves 20 units at $12 each, or $240 to review.",
    method: "Subtract received units from invoiced units, then multiply by the invoice price per unit. Use whole units and exclude any quantities already applied to other bills.",
    verify: "For a short delivery, use posted receipts from the receiving log to verify the vendor invoice. Check the unit of measure, returns and duplicate receipt IDs. Confirm price and tax separately. A matching quantity alone cannot authorize payment.",
    detail: "Invoiced less received", detailUnit: "units",
    labels: ["Excess invoice value", "Quantities match", "More received than billed"],
    advice: ["Look for a second receipt before disputing the line.", "Move to the purchase price check.", "Check whether a second invoice is pending."],
  },
  "capital-draw": {
    tab: "Draws",
    fields: [["Approved project value", "USD", 500000], ["Certified progress", "%", 60], ["Retention", "%", 10], ["Prior payments", "USD", 210000], ["Draw requested", "USD", 70000]],
    question: "How much of this draw is supported by certified work?",
    answer: "Apply the agreed retention to cumulative certified work and deduct prior payments. Compare the remaining amount with the current request.",
    method: "Multiply project value by progress and then by the percentage left after retention. Round to cents. Deduct prior payments, then subtract the remaining balance from the requested draw.",
    verify: "Use one project, one retention rate and one cutoff. Check certificates against cleared payments. Review stored materials, retention releases and pending transfers separately.",
    detail: "Net certified less paid",
    labels: ["Above supported balance", "Draw matches", "Below supported balance"],
    advice: ["Check the progress certificate and previous disbursements.", "The figures reconcile. The project lead and accounting still review payment.", "Check whether the contractor requested a partial draw."],
  },
  "warranty-recovery": {
    tab: "Warranty",
    fields: [["Amount claimed", "USD", 690], ["Accepted reductions", "USD", 0], ["Payments received", "USD", 610]],
    question: "What part of a warranty claim still needs follow-up?",
    answer: "Work out the outstanding warranty balance by subtracting accepted adjustments first. Then deduct payments on the same claim. Count only reductions the automaker and dealer have agreed to. The remaining difference is a follow-up amount, with recovery subject to the program and supporting records.",
    method: "Deduct accepted reductions from the submitted amount. Subtract payments applied to that claim from the adjusted figure. Exclude disputed reductions pending review.",
    verify: "Use the repair order, claim ID and remittance line. Track missing technician notes separately. Do not offset a short payment with a credit on another claim.",
    detail: "Adjusted claim",
    labels: ["Payment shortfall", "Claim reconciles", "Excess payment"],
    advice: ["Check the remittance reason and claim file before considering a resubmission.", "The adjusted claim and recorded payments agree.", "Verify allocation and possible duplicate remittances."],
  },
  "design-fee": {
    tab: "Design",
    fields: [["Additional design hours", "hours", 80], ["Hourly rate", "USD", 150], ["Fee already covered", "USD", 0]],
    question: "How much design work is outside the approved fee?",
    answer: "When a revision needs staff at two different rates, calculate the architect’s fee by grouping hours at the same rate and adding the separate fees. Compare the total with the amount already covered. For example, four architect hours at $150 plus two designer hours at $100 total $800. Subtract any shared allowance once.",
    method: "Multiply additional hours by the hourly rate, round to cents and subtract the fee already allowed for that work. Combine the hours only when the same rate applies to each designer.",
    verify: "Check the signed scope, phase and rate for each role. Price different rates separately. Ask the principal to approve a proposal before discussing a fee change.",
    detail: "Estimated extra work",
    labels: ["Proposed addition", "Covered by fee", "Unused allowance"],
    advice: ["Document the added deliverables before proposing this fee.", "The entered allowance covers this estimate exactly.", "Check the remaining allowance against the same scope."],
  },
  "field-ticket": {
    tab: "Tickets",
    fields: [["Approved crew hours", "hours", 8], ["Rate per hour", "USD", 145], ["Supported equipment", "USD", 90], ["Already billed", "USD", 0]],
    question: "What amount on this field ticket still needs billing?",
    answer: "Add documented equipment charges to approved crew labor and deduct anything already invoiced against the same field ticket.",
    method: "Multiply approved hours by one hourly rate. Round labor to cents, add supported equipment charges, then subtract earlier billing. If the equipment fee lacks a receipt, exclude it until the reviewer gets supporting evidence.",
    verify: "Match the ticket ID, service date, approved hours and rate sheet. Use either crew hours or individual hours consistently. Verify the approval and receipts before preparing a bill.",
    detail: "Supported ticket total",
    labels: ["Potentially unbilled", "Ticket reconciles", "Billed above support"],
    advice: ["Check prior invoices and site sign-off before billing.", "The supported ticket and invoiced amount agree.", "Check whether an earlier invoice includes a duplicate line."],
  },
  "vendor-visits": {
    tab: "Visits",
    fields: [["Visits billed", "units", 3], ["Confirmed visits", "units", 2], ["Rate per visit", "USD", 175]],
    question: "How much of the vendor bill needs visit evidence?",
    answer: "Compare billed visits with distinct site records for the same service period. Apply one rate to the difference. The sample uses a fictional $175 per visit.",
    method: "Subtract confirmed visits from billed visits. Multiply the visit difference by the agreed rate. A negative count indicates more visits were logged than billed.",
    verify: "Match the building, service reference and date. Remove duplicate scans. Check whether repeat calls are covered by a monthly contract or a warranty.",
    detail: "Billed less confirmed", detailUnit: "units",
    labels: ["Unverified visit value", "Visit counts match", "More visits logged"],
    advice: ["Request the missing visit log before approving that charge.", "Counts match. Verify rates and contract coverage separately.", "Check for an unbilled visit or a duplicate entry in the site log."],
  },
  "golf-outing": {
    tab: "Outings",
    fields: [["Final event total", "USD", 6300], ["Verified deposits", "USD", 2000], ["Other payments", "USD", 0]],
    question: "How much is left on the group’s outing invoice?",
    answer: "Apply deposits and other posted payments to the final event total. Count each receipt once, even when both the tee sheet and the point of sale show it.",
    method: "Add verified deposits and other payments. Subtract the sum from the final total including agreed fees and taxes. In the sample, a second $500 deposit reduces the balance to $3,800.",
    verify: "Check the event ID, final headcount, cart charges and deposit receipts. Confirm any refund or credit with the event lead before issuing a statement.",
    detail: "Payments applied",
    labels: ["Remaining balance", "Outing paid", "Excess payment"],
    advice: ["Match deposits and final charges before sending the statement.", "These payments cover the event total.", "Check for duplicate receipts and prior refunds."],
  },
  "capital-call": {
    tab: "Calls",
    fields: [["Calls due in period", "USD", 100000], ["Internal coverage target", "×", 1.5], ["Cash available", "USD", 140000]],
    question: "How much cash does the internal coverage test require?",
    answer: "Compare available cash with confirmed calls multiplied by your own review threshold. The fictional desk uses 1.5×. This example makes no investment or transfer recommendation.",
    method: "Multiply calls by the chosen multiple, round to cents and subtract available cash. The example has 1.4× coverage, with $140,000 available for $100,000 of calls. Recheck the due dates if notices change.",
    verify: "Use one currency and date window. Exclude superseded notices and cash committed elsewhere. Confirm amounts and deadlines with the authorized reviewer. A target gap is separate from the amount due.",
    detail: "Cash at target",
    labels: ["Below target by", "Matches target", "Above target by"],
    advice: ["Check the forecast and notice versions with the reviewer.", "The figures meet the entered review threshold.", "Confirm unrestricted cash and other commitments for the period."],
  },
  "delivery-payout": {
    tab: "Payouts",
    fields: [["Expected net payout", "USD", 1200], ["Newly verified refunds", "USD", 25], ["Amount deposited", "USD", 1140]],
    question: "What payout difference remains after documented refunds?",
    answer: "Start with the expected amount after platform fees. Deduct only refunds still missing from the worksheet, then compare the result with the related deposit.",
    method: "Subtract newly verified refunds from expected net payout and deduct the deposit. If the platform already deducted the refund, enter zero for that adjustment.",
    verify: "Use one location and settlement ID. Match refunds to distinct order references and confirm the bank date. Never count a refund twice. Review chargebacks separately.",
    detail: "Adjusted payout",
    labels: ["Deposit shortfall", "Payout reconciles", "Deposit above estimate"],
    advice: ["Check unsettled orders and fees before raising a dispute.", "The entered settlement and deposit agree.", "Check whether the deposit spans more than one batch."],
  },
  "fee-realization": {
    tab: "Realization",
    fields: [["Recorded time value", "USD", 10000], ["Review target", "%", 92], ["Fees billed", "USD", 9000]],
    question: "How far is the bill from the firm’s realization target?",
    answer: "Billing realization is fees billed divided by the recorded value of time. The sample bill realizes 90% against a fictional 92% review target.",
    method: "Multiply time value by the target percentage, round to cents and subtract billed fees. Use one matter, phase and cutoff. Collections and pass-through expenses are separate.",
    verify: "Check the engagement terms, approved rates, discounts and write-downs. Refer any unexplained variance to the billing partner. An internal target cannot authorize additional charges.",
    detail: "Fees at target",
    labels: ["Below target by", "Matches target", "Above target by"],
    advice: ["Check approved discounts and billing adjustments.", "Billed fees match the selected target.", "Verify the rates and time entries used in the reference value."],
  },
};

export const featuredWorkbook = "/resources/industry-worksheets.xlsx";
export const fullWorkbook = "/resources/operations-review.xlsx";
const cents = (amount: number) => Math.round(amount * 100);

export function calculate(tool: Tool, raw: string[]) {
  const sheet = worksheets[tool];
  if (raw.length !== sheet.fields.length || raw.some(entry => !entry.trim())) {
    return { error: "Fill every field. Use 0 where the amount is zero." } as const;
  }
  const values = raw.map(Number);
  for (const [i, [label, unit]] of sheet.fields.entries()) {
    const max = inputLimit(unit);
    if (!/^\d+(\.\d{1,2})?$/.test(raw[i]) || values[i] > max || (unit === "units" && !Number.isInteger(values[i]))) {
      return { error: label + " must be " + (unit === "units" ? "a whole number" : "a number with up to two decimals") + " between 0 and " + max.toLocaleString("en-US") + "." } as const;
    }
  }
  const [a,b,c,d,e] = values.map(cents);
  let detail: number, signed: number;
  // Integer multiplication keeps partial hours and coverage multiples precise.
  const product = (x: number, y: number) => Number((BigInt(x) * BigInt(y) + BigInt(50)) / BigInt(100));
  switch (tool) {
    case "accessorial-revenue":
    case "delivery-payout":
    case "warranty-recovery":
      if (b > a) return { error: sheet.fields[1][0] + " cannot exceed the original amount." } as const;
      detail = a - b;
      signed = detail - c;
      break;
    case "design-fee":
    case "capital-call":
      detail = product(a, b);
      signed = detail - c;
      break;
    case "field-ticket":
      detail = product(a, b) + c;
      signed = detail - d;
      break;
    case "golf-outing":
      detail = b + c;
      signed = a - detail;
      break;
    case "fee-realization":
    case "construction-wip":
      detail = Math.round(a * b / 10000);
      signed = detail - c;
      break;
    case "vendor-visits":
    case "supplier-invoice":
      detail = a - b;
      signed = (detail / 100) * c;
      break;
    case "capital-draw": {
      const net = BigInt(a) * BigInt(b) * BigInt(10000 - c);
      detail = Number((net + BigInt(50000000)) / BigInt(100000000)) - d;
      signed = e - detail;
      break;
    }
  }
  if (![detail, signed].every(amount => Number.isSafeInteger(amount) && Math.abs(amount) <= 99999999999999)) {
    return { error: "Use smaller amounts to preserve cent precision." } as const;
  }
  const direction = sheet.detailUnit === "units" ? detail : signed;
  const i = direction > 0 ? 0 : direction === 0 ? 1 : 2;
  const overpaid = tool === "capital-draw" && detail < 0;
  return { detail: detail / 100, signed: signed / 100,
    label: overpaid ? "Request plus prior excess" : sheet.labels[i],
    advice: overpaid ? "Earlier payments already exceed the net certified value. This figure combines the prior excess and the entire new request. Review both before releasing funds." : sheet.advice[i] };
}

import type { Tool } from "../../lib/operations-tools.ts";

type Unit = "USD" | "%" | "units";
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
    answer: "Exclude linehaul and taxes. Compare supported extra fees on one load with waivers and invoices. A positive difference identifies a billing question. It does not establish that the customer owes the balance.",
    method: "Subtract agreed waivers from supported fees. Subtract fees already invoiced from that net amount. Exclude linehaul and taxes from all three figures.",
    verify: "Check the rate confirmation, gate times, signed delivery paperwork and receipts. Exclude unsupported fees. Use the billing register to catch charges already included on another invoice.",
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
    answer: "Match a single invoice line to distinct posted receipts for the same order line. The invoiced unit price determines the value of the quantity difference.",
    method: "Subtract received units from invoiced units, then multiply by the invoice price per unit. Use whole units and exclude any quantities already applied to other bills.",
    verify: "Check the unit of measure, returns and duplicate receipt IDs. Confirm price and tax separately. A matching quantity alone cannot authorize payment.",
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
    answer: "Match payments and accepted adjustments to a single claim. The remaining difference is a follow-up amount, with recovery subject to the program and supporting records.",
    method: "Deduct accepted reductions from the submitted amount. Subtract payments applied to that claim from the adjusted figure. Exclude disputed reductions pending review.",
    verify: "Use the repair order, claim ID and remittance line. Track missing technician notes separately. Do not offset a short payment with a credit on another claim.",
    detail: "Adjusted claim",
    labels: ["Payment shortfall", "Claim reconciles", "Excess payment"],
    advice: ["Check the remittance reason and claim file before considering a resubmission.", "The adjusted claim and recorded payments agree.", "Verify allocation and possible duplicate remittances."],
  },
};

export const workbook = "/resources/operations-review.xlsx";
const cents = (amount: number) => Math.round(amount * 100);

export function calculate(tool: Tool, raw: string[]) {
  const sheet = worksheets[tool];
  if (raw.length !== sheet.fields.length || raw.some(entry => !entry.trim())) {
    return { error: "Fill every field. Use 0 where the amount is zero." } as const;
  }
  const values = raw.map(Number);
  for (const [i, [label, unit]] of sheet.fields.entries()) {
    const max = unit === "%" ? 100 : unit === "units" ? 1000000 : 999999999;
    if (!/^\d+(\.\d{1,2})?$/.test(raw[i]) || values[i] > max || (unit === "units" && !Number.isInteger(values[i]))) {
      return { error: label + " must be " + (unit === "units" ? "a whole number" : "a number with up to two decimals") + " between 0 and " + max.toLocaleString("en-US") + "." } as const;
    }
  }
  const [a,b,c,d,e] = values.map(cents);
  let detail: number, signed: number;
  switch (tool) {
    case "accessorial-revenue":
    case "warranty-recovery":
      if (b > a) return { error: sheet.fields[1][0] + " cannot exceed the original amount." } as const;
      detail = a - b;
      signed = detail - c;
      break;
    case "construction-wip":
      detail = Math.round(a * b / 10000);
      signed = detail - c;
      break;
    case "supplier-invoice":
      detail = a - b;
      signed = (detail / 100) * c;
      if (!Number.isSafeInteger(signed) || Math.abs(signed) > 99999999999999) return { error: "Use a smaller invoice line to preserve cent precision." } as const;
      break;
    case "capital-draw": {
      const net = BigInt(a) * BigInt(b) * BigInt(10000 - c);
      detail = Number((net + BigInt(50000000)) / BigInt(100000000)) - d;
      signed = e - detail;
      break;
    }
  }
  const direction = tool === "supplier-invoice" ? detail : signed;
  const i = direction > 0 ? 0 : direction === 0 ? 1 : 2;
  const overpaid = tool === "capital-draw" && detail < 0;
  return { detail: detail / 100, signed: signed / 100,
    label: overpaid ? "Request plus prior excess" : sheet.labels[i],
    advice: overpaid ? "Earlier payments already exceed the net certified value. This figure combines the prior excess and the entire new request. Review both before releasing funds." : sheet.advice[i] };
}

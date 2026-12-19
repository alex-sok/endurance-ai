import type { Tool } from "../../../lib/operations-tools.ts";
import { calculate, worksheets } from "../../tools/calculations.ts";

type Study = {
  tool: Tool;
  industry: string;
  question: string;
  method: string;
  finding: string;
  limit: string;
  column: number;
  values: number[];
  labels: string[];
  outcome: string;
};

export const studies: Study[] = [
  {
    tool: "supplier-invoice", industry: "Manufacturing",
    question: "How much of a supplier invoice does a late receipt explain?",
    method: "Hold the invoice at 500 units and $12 per unit. Subtract distinct received units from billed units, then multiply by $12. The receiving log is the only input that changes.",
    finding: "A receipt for 10 more units cuts the discrepancy from $240 to $120. A second distinct receipt for 10 resolves it. Replaying the first receipt would hide the remaining $120.",
    limit: "Deduplicate receipt IDs and match the purchase order line and unit of measure. A zero quantity gap cannot settle a dispute about price, quality or tax.",
    column: 1, values: [480, 490, 500], labels: ["480 received", "490 received", "500 received"], outcome: "Invoice amount to check",
  },
  {
    tool: "construction-wip", industry: "Construction",
    question: "How sensitive is WIP underbilling to the progress estimate?",
    method: "Hold the approved contract at $150,000 and gross billings at $90,000. Multiply contract value by approved completion at one cutoff. Subtract billings before retention.",
    finding: "Each percentage point changes the gap by $1,500. At 68% completion the gap is $12,000. A revision to 64% halves it even though the customer received exactly the same bills.",
    limit: "Archive the estimate version and signed changes. A positive gap may reflect the next contractual billing milestone. It does not establish a collectible balance.",
    column: 1, values: [60, 64, 68], labels: ["60% complete", "64% complete", "68% complete"], outcome: "Underbilling at cutoff",
  },
  {
    tool: "warranty-recovery", industry: "Auto dealerships",
    question: "How much of an apparent warranty shortfall is still open?",
    method: "Keep a single $690 claim and $610 payment fixed. Subtract the accepted reduction from the claim, then subtract the payment. Change only the documented reduction.",
    finding: "A $30 accepted reduction leaves $50 to investigate. Counting the original $80 gap as recoverable would overstate the open balance by 60% relative to that $50. An $80 accepted reduction closes the gap.",
    limit: "Use a dated remittance and the associated repair order. Track proposed or disputed deductions separately until the parties agree.",
    column: 1, values: [0, 30, 80], labels: ["No reduction", "$30 accepted", "$80 accepted"], outcome: "Open warranty balance",
  },
  {
    tool: "design-fee", industry: "Architecture",
    question: "How much revision work falls outside the agreed fee?",
    method: "Price 80 additional hours at $150 per hour. Subtract the amount the signed agreement already covers. Vary that allowance while holding hours and rate constant.",
    finding: "The same $12,000 of work leaves $9,000 outside a $3,000 allowance and $3,000 outside a $9,000 allowance. That $6,000 change comes entirely from the agreement.",
    limit: "Check the phase, covered hours and rate for each role. A shared allowance applies once. Obtain written authorization before treating a proposed change as billable.",
    column: 2, values: [0, 3000, 9000], labels: ["No allowance", "$3,000 covered", "$9,000 covered"], outcome: "Fee outside the allowance",
  },
];

export function observations(study: Study) {
  return study.values.map((value, i) => {
    const inputs = worksheets[study.tool].fields.map((field, j) => j === study.column ? value : field[2]);
    const result = calculate(study.tool, inputs.map(String));
    if (result.signed === undefined || result.signed < 0) throw new Error("Check study inputs for " + study.tool);
    return { label: study.labels[i], inputs, amount: result.signed };
  });
}

export function studyCsv(study: Study) {
  const columns = worksheets[study.tool].fields.map(([label, unit]) => label + " (" + unit + ")");
  return [
    ["Record type", ...columns, study.outcome + " (USD)", "Method URL"],
    ...observations(study).map(({inputs, amount}) =>
      ["Fictional", ...inputs, amount, "https://endurancelabs.ai/research/workflow-costs#" + study.tool]),
  ].map(row => row.join(",")).join("\n") + "\n";
}

export const studyFile = (tool: Tool) => "/resources/scenarios/" + tool + ".csv";

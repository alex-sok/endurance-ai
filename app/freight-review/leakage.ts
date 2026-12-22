import { unbilledReport } from "./unbilled.ts";

// Fictional records in whole USD. Each row covers one extra charge,
// never the linehaul amount. The reviewer key and later outcomes are
// withheld from both checks. The billing register is complete at cutoff.
type Charge = {
  load: string; fee: string; billed: boolean; agreed: number; waived: number;
  proof: boolean; posted: number; credit: number; draft: number;
};

export const charges: Charge[] = [
  { load: "608", fee: "LUMPER", billed: true, agreed: 200, waived: 0, proof: true, posted: 0, credit: 0, draft: 0 },
  { load: "621", fee: "DETENTION", billed: false, agreed: 300, waived: 50, proof: true, posted: 0, credit: 0, draft: 0 },
  { load: "622", fee: "LAYOVER", billed: false, agreed: 450, waived: 0, proof: false, posted: 0, credit: 0, draft: 0 },
  { load: "623", fee: "TONU", billed: false, agreed: 150, waived: 0, proof: true, posted: 0, credit: 0, draft: 150 },
  { load: "624", fee: "LUMPER", billed: false, agreed: 200, waived: 0, proof: true, posted: 200, credit: 0, draft: 0 },
  { load: "625", fee: "DETENTION", billed: true, agreed: 300, waived: 0, proof: true, posted: 300, credit: 300, draft: 0 },
  { load: "626", fee: "DETENTION", billed: false, agreed: 120, waived: 120, proof: true, posted: 0, credit: 0, draft: 0 },
  { load: "627", fee: "LAYOVER", billed: true, agreed: 300, waived: 0, proof: true, posted: 300, credit: 0, draft: 0 },
  { load: "628", fee: "TONU", billed: false, agreed: 175, waived: 0, proof: true, posted: 0, credit: 0, draft: 0 },
  { load: "629", fee: "LUMPER", billed: true, agreed: 100, waived: 0, proof: true, posted: 70, credit: 0, draft: 0 },
  { load: "630", fee: "DETENTION", billed: true, agreed: 180, waived: 0, proof: true, posted: 0, credit: 0, draft: 0 },
  { load: "631", fee: "LAYOVER", billed: false, agreed: 310, waived: 0, proof: true, posted: 310, credit: 0, draft: 0 },
];

type Decision = [review: number, approved: number, invoiced: number, collected: number, reason: string];
export const decisions: Record<string, Decision> = {
  "608": [200, 200, 200, 200, "The $2,400 base was billed. A matching unloading receipt arrived later."],
  "621": [250, 250, 250, 125, "Remove the $50 waiver. Part of the new invoice remains unpaid."],
  "622": [0, 0, 0, 0, "Request the required overnight authorization."],
  "623": [0, 0, 0, 0, "Finish the existing cancellation draft."],
  "624": [0, 0, 0, 0, "The fee was posted despite a blank bill date."],
  "625": [0, 0, 0, 0, "Investigate the credit before considering a replacement."],
  "626": [0, 0, 0, 0, "The entire charge was waived."],
  "627": [0, 0, 0, 0, "The existing invoice covers the overnight fee."],
  "628": [175, 0, 0, 0, "The cancellation was supported at cutoff. Approval remains open."],
  "629": [0, 0, 0, 0, "Reconcile the $30 difference on an existing bill separately."],
  "630": [180, 180, 0, 0, "The detention fee was missing. Approval came after cutoff. No new invoice yet."],
  "631": [0, 0, 0, 0, "The register confirms the full fee despite a blank bill date."],
};

export const auditFiles = "/resources/freight-audit/";

// The existing charge checker takes positive authorized amounts after waivers.
// For TONU the supplied evidence refers to a cancellation, not a delivery.
export function checkFee(row: Charge) {
  const net = row.agreed - row.waived;
  if (net === 0) return { amount: 0, status: "Fully waived" };
  const key = "EAST,AC01," + row.load + "," + row.fee;
  const ledger = [["POSTED", row.posted], ["CREDIT", row.credit], ["DRAFT", row.draft]]
    .filter(([, amount]) => amount)
    .map(([kind, amount]) => [key, "REF-" + kind, kind, amount].join(",")).join("\n");
  const result = unbilledReport([key, net, row.proof ? "Y" : "N", "SPLIT"].join(","), ledger || "NONE");
  if (!result.lines) throw new Error(result.error);
  return { amount: result.reviewAmount / 100, status: result.lines[0].status };
}

export const findings = charges.map(row => {
  const [expected, approved, invoiced, collected, reason] = decisions[row.load];
  return { ...row, ...checkFee(row), expected, approved, invoiced, collected, reason };
});

export const total = (field: "amount" | "approved" | "invoiced" | "collected" | "agreed" | "waived" | "posted" | "credit" | "draft") =>
  findings.reduce((sum, row) => sum + row[field], 0);
export const missed = findings.filter(row => row.billed && row.expected > 0);
export const falseFlags = findings.filter(row => !row.billed && !row.expected);
export const matched = findings.filter(row => row.amount === row.expected).length;

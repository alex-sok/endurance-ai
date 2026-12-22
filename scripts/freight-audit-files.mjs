// Rebuild with node scripts/freight-audit-files.mjs --write.
// Only fixed fictional input is included in these public files.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { charges, findings } from "../app/freight-review/leakage.ts";
import { payrollInput, payrollTrial } from "../app/freight-review/payroll-trial.ts";

const csv = rows => rows.map(row => row.map(field =>
  '"' + String(field ?? "").replaceAll('"', '""') + '"').join(",")).join("\n") + "\n";
const yes = value => value ? "Y" : "N";
const before = payrollTrial(false);
const after = payrollTrial(true);
const tests = ["Margins", "Core Commissions", "Revenova PayIQ", "Strong Tower CheckPoint", "TMS report", "Excel"];
// Fictional gross revenue is fixed per load. Repeated split rows share
// the load economics. The revised costs reconcile to the checker input.
const originalMargins = { "902": 2400, "904": 3250, "905": 3000 };
const assets = {
  "billing-inputs.csv": csv([
    ["Fictional load", "Charge", "Bill date present", "Agreed USD", "Waived USD", "Proof complete",
      "Gross posted USD", "Credits USD", "Draft USD"],
    ...charges.map(r => [r.load, r.fee, yes(r.billed), r.agreed, r.waived, yes(r.proof), r.posted, r.credit, r.draft]),
  ]),
  "controller-report.csv": csv([
    ["Fictional load", "Charge", "Flagged by blank date", "Reviewer key USD", "Charge check USD", "Status",
      "Net posted at cutoff USD", "New approvals USD", "New invoices USD", "New collections USD", "Reason", "Owner",
      "Proof complete", "Agreed USD", "Waived USD", "Credit USD", "Draft USD"],
    ...findings.map(r => [r.load, r.fee, yes(!r.billed), r.expected, r.amount, r.status, r.posted - r.credit,
      r.approved, r.invoiced, r.collected, r.reason,
      r.status === "Already invoiced" && !r.billed ? "Billing · reconcile bill date" :
      r.amount > r.approved ? "Controller" : r.invoiced > r.collected ? "Collections" :
      r.approved > r.invoiced ? "Billing" : r.amount || r.waived === r.agreed || r.status === "Already invoiced" ? "Closed" : "Billing review",
      yes(r.proof), r.agreed, r.waived, r.credit, r.draft]),
  ]),
  "payroll-inputs.csv": csv([
    ["Fictional book", "Load", "Agent code", "Agreement", "People using code", "Revised eligible margin USD",
      "Rate on work date percent", "Rate after period percent", "Week 1 net paid USD", "Week 2 net paid USD",
      "Shipper revenue per load USD", "Original carrier cost USD", "Revised carrier cost USD"],
    ...payrollInput.map(row => [...row, 5000, 5000 - (originalMargins[row[1]] ?? row[5]), 5000 - row[5]]),
  ]),
  "payroll-key.csv": csv([
    ["Fictional book-load-agent", "Reviewer difference USD or HOLD", "Reason", "Without roster USD or HOLD",
      "With roster USD or HOLD", "With roster status"],
    ...after.map((row, i) => [row.id, row.expected ?? "HOLD", row.note, before[i].observed ?? "HOLD",
      row.observed ?? "HOLD", row.label]),
  ]),
  "vendor-scorecard.csv": csv([
    ["Option", "Fictional book-load-agent", "Observed difference USD or HOLD", "Evidence or statement ID",
      "Match after reveal", "Missed repeat", "Valid share held", "Review minutes", "Reviewer", "Next step"],
    ...tests.flatMap(option => after.map(row => [option, row.id, "Untested", "", "", "", "", "", "", ""])),
  ]),
};

export function auditFiles(write = false) {
  for (const [name, data] of Object.entries(assets)) {
    const file = new URL("../public/resources/freight-audit/" + name, import.meta.url);
    if (write) writeFileSync(file, data);
    if (readFileSync(file, "utf8") !== data) throw new Error("Freight study changed. Review " + name);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  auditFiles(process.argv[2] === "--write");
}

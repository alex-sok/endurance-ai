import type { Tool } from "../../lib/operations-tools.ts";

// Expected amounts are hand-calculated separately from the browser formulas.
// Each row represents a different record. Blank fields must stop calculation.
type RecordCase = [id: string, values: (number | null)[], expected: number | null, action: string];
type Plan = {
  owner: string; goal: string; inputs: string; join: string; boundary: string;
  rows: [RecordCase, RecordCase, RecordCase, RecordCase];
};

export const examples: Record<Tool, Plan> = {
  "accessorial-revenue": {
    owner: "Brokerage billing lead",
    goal: "Can the billing desk separate a missed extra charge from a waiver or a second invoice?",
    inputs: "Signed rate confirmation, gate log, approved waivers and shipper invoice lines",
    join: "Match shipment, stop, fee code and service date. Keep linehaul out of the fee total.",
    boundary: "Change a gate time after review. The draft should reopen for the billing lead without sending a bill.",
    rows: [
      ["LD-211", [320, 70, 250], 0, "The waiver explains the difference. Keep the approval with the load."],
      ["LD-314", [540, 40, 360], 140, "Check the signed detention record for the remaining $140 before drafting a charge."],
      ["LD-518", [230, 30, 240], -40, "Look for a repeated stop fee or a waiver applied after billing."],
      ["LD-629", [180, null, 120], null, "Get the waiver decision. A blank cannot establish that the entire fee is due."],
    ],
  },
  "construction-wip": {
    owner: "Project controller",
    goal: "Which projects need a billing explanation at the month-end cutoff?",
    inputs: "Revised contract, signed progress report and cumulative billing register",
    join: "Use the same job, contract revision and cutoff for completion and billing.",
    boundary: "Replace an approved completion report with an unsigned revision. Keep the last approved percentage visible and hold the revised draw.",
    rows: [
      ["JOB-12", [200000, 40, 80000], 0, "The October draw matches earned revenue at this cutoff."],
      ["JOB-24", [360000, 62.5, 210000], 15000, "Trace the gap to pending pay applications and approved changes."],
      ["JOB-35", [125000, 64, 85000], -5000, "Check whether advance billing accounts for the excess."],
      ["JOB-46", [150000, null, 72000], null, "Ask the project manager for the approved completion report."],
    ],
  },
  "supplier-invoice": {
    owner: "Accounts payable lead",
    goal: "Can the team catch a partial delivery before clearing a supplier invoice?",
    inputs: "Purchase order line, posted receipts and supplier invoice",
    join: "Match supplier, PO, line and unit of measure. Sum only receipts for that line.",
    boundary: "Replay a receipt with the same receipt ID. The received quantity should stay unchanged.",
    rows: [
      ["PO-152", [80, 80, 6.25], 0, "The count matches. Check the agreed price separately."],
      ["PO-207", [120, 95, 8.40], 210, "Ask receiving about the missing 25 units. Keep their value on hold."],
      ["PO-319", [60, 70, 4.50], -45, "Check whether the additional ten units belong on the next invoice."],
      ["PO-425", [100, null, 3], null, "Obtain the posted receipt. The missing count cannot be treated as zero."],
    ],
  },
  "capital-draw": {
    owner: "Owner’s project accountant",
    goal: "Does each draw request fit the certified work after retention and earlier payments?",
    inputs: "Approved budget, progress certificate, retention terms, payment history and draw",
    join: "Match the property, project, pay period and approved budget revision. Use one retention rate per record.",
    boundary: "Substitute the certificate for a neighboring property. The project mismatch should stop review before anyone prepares a payment.",
    rows: [
      ["DR-101", [400000, 50, 10, 120000, 60000], 0, "The certified balance covers the request. Route it for contractual review."],
      ["DR-215", [600000, 40, 5, 180000, 55000], 7000, "Reconcile the request to the $48,000 supported balance."],
      ["DR-322", [300000, 60, 10, 100000, 58000], -4000, "Verify the partial draw. Leave the unused amount unrequested."],
      ["DR-439", [250000, 35, null, 30000, 40000], null, "Confirm the retention terms before estimating the balance."],
    ],
  },
  "warranty-recovery": {
    owner: "Warranty administrator",
    goal: "Which manufacturer remittances leave part of a repair claim unresolved?",
    inputs: "Repair order, warranty claim, accepted adjustments and remittance lines",
    join: "Match the store, repair order, claim version and remittance reference. Split batched receipts first.",
    boundary: "Replay an adjustment marked pending. The review should exclude it from accepted reductions and leave the claim open.",
    rows: [
      ["RO-82", [950, 50, 900], 0, "File the adjustment approval with the remittance."],
      ["RO-93", [1240, 80, 1010], 150, "Trace the unpaid labor line and ask the manufacturer for its disposition."],
      ["RO-104", [660, 20, 700], -60, "Check whether another repair order shares the remittance."],
      ["RO-115", [890, 30, null], null, "Obtain the remittance detail before classifying a short payment."],
    ],
  },
  "design-fee": {
    owner: "Project architect",
    goal: "How much of a proposed redesign falls outside the fee already allocated?",
    inputs: "Client request, approved phase budget, role rate and additional hours",
    join: "Match client, phase, requested revision and staff role. Use one hourly rate for each record.",
    boundary: "Replace the signed scope with a draft amendment. Flag the change and withhold any client invoice.",
    rows: [
      ["REV-11", [12, 150, 1800], 0, "The allowance covers these hours at the agreed rate."],
      ["REV-26", [18.5, 160, 2400], 560, "Prepare the difference for the project lead to discuss with the client."],
      ["REV-37", [8, 145, 1400], -240, "Keep the unused allowance with this phase."],
      ["REV-48", [16, null, 1750], null, "Confirm the rate for this role before quoting a fee."],
    ],
  },
  "field-ticket": {
    owner: "Field billing coordinator",
    goal: "Which signed crew tickets still have supported work missing from the invoice?",
    inputs: "Signed job ticket, crew rate, equipment receipts and posted billing lines",
    join: "Match site, job, service date and ticket version. Include equipment once.",
    boundary: "Submit a revised ticket with the original reference. Require a version review before adjusting billed hours.",
    rows: [
      ["FT-51", [8, 125, 200, 1200], 0, "Labor and equipment are both accounted for."],
      ["FT-64", [9.5, 120, 310, 1150], 300, "Check whether the weekly invoice included the equipment receipt."],
      ["FT-79", [6, 145, 90, 1030], -70, "Trace the excess to the posted equipment lines."],
      ["FT-83", [null, 110, 180, 800], null, "Request the signed time slip before billing labor."],
    ],
  },
  "vendor-visits": {
    owner: "Facilities coordinator",
    goal: "Did the contractor document every visit it billed?",
    inputs: "Vendor invoice, site sign-in log, work orders and visit rate",
    join: "Match site, vendor, visit ID and service date. Group tasks completed during one visit.",
    boundary: "Link a second work order to a visit already counted. Verify the site attendance count stays the same.",
    rows: [
      ["VIS-18", [4, 4, 165], 0, "File the four distinct site records with the invoice."],
      ["VIS-29", [6, 4, 145], 290, "Request evidence for two visits before approving the disputed portion."],
      ["VIS-31", [3, 4, 150], -150, "Check for a no-charge callback or a visit billed next month."],
      ["VIS-42", [5, null, 120], null, "Ask the site lead to verify attendance before counting visits."],
    ],
  },
  "golf-outing": {
    owner: "Club events manager",
    goal: "Which tournament accounts still have a balance after verified deposits?",
    inputs: "Final event bill, deposit register and payment receipts",
    join: "Match event ID, sponsor, play date and receipt numbers. Exclude deposits from the other payments total.",
    boundary: "Present the deposit twice under one receipt number. Count it once and flag the duplicate.",
    rows: [
      ["OUT-14", [4500, 1500, 3000], 0, "Close the reconciliation after verifying both receipts."],
      ["OUT-28", [7300, 2200, 4500], 600, "Check the sponsor’s final food and cart charges before sending a balance."],
      ["OUT-33", [2800, 1000, 1950], -150, "Review the receipts for duplicate posting before considering a refund."],
      ["OUT-47", [3650, null, 1900], null, "Confirm the booking deposit with the cashier."],
    ],
  },
  "capital-call": {
    owner: "Investment operations lead",
    goal: "Does dated cash cover the sample desk’s internal target for calls due in this period?",
    inputs: "Current call notices, approved review multiple and dated cash balance",
    join: "Match entity, currency, period and notice revision. Keep cash for other entities separate.",
    boundary: "Introduce a superseded call notice. Confirm the current notice replaces it and no transfer is initiated.",
    rows: [
      ["CALL-10", [80000, 1.25, 100000], 0, "Document the cash date and the internal review multiple."],
      ["CALL-24", [120000, 1.5, 160000], 20000, "The amount due is covered. Ask the lead to review the gap to the larger internal target."],
      ["CALL-35", [60000, 1.25, 81000], -6000, "Record the buffer above this fictional target. No transfer is authorized."],
      ["CALL-49", [65000, 1.5, null], null, "Request the current balance from the approved source."],
    ],
  },
  "delivery-payout": {
    owner: "Restaurant controller",
    goal: "Why does a delivery app settlement differ from the bank deposit?",
    inputs: "Order ledger, net settlement, refund references and bank credit",
    join: "Match location, platform and settlement ID. Subtract only refunds missing from the net payout.",
    boundary: "Replay a refund already included by the platform. The expected deposit must stay unchanged.",
    rows: [
      ["PAY-12", [950, 35, 915], 0, "The newly confirmed refund explains the difference."],
      ["PAY-23", [1720, 40, 1600], 80, "Trace the remaining shortfall to individual orders and adjustments."],
      ["PAY-34", [815, 15, 845], -45, "Check for a second batch or a platform credit in the bank deposit."],
      ["PAY-45", [null, 30, 670], null, "Obtain the settlement statement before disputing a payout."],
    ],
  },
  "fee-realization": {
    owner: "Firm billing manager",
    goal: "How much of the time value reached the bill after discounts and corrections?",
    inputs: "Approved entries, reference rates, internal target and issued invoice detail",
    join: "Match matter, lawyer, time entry and billing cutoff. Keep cash receipts separate from billed fees.",
    boundary: "Add an entry for a restricted matter. Confirm the unauthorized reviewer sees neither the entry nor its value in totals.",
    rows: [
      ["MAT-12", [12000, 90, 10800], 0, "Fees match the internal target. Record agreed discounts separately."],
      ["MAT-25", [18000, 95, 16350], 750, "Separate approved discounts from discretionary reductions before reviewing the gap."],
      ["MAT-37", [9000, 90, 8350], -250, "Billed fees exceed the target. Verify the fee agreement independently."],
      ["MAT-48", [10200, null, 8900], null, "Ask the billing manager for the applicable target before scoring this matter."],
    ],
  },
};

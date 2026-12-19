import type { Industry } from "../../lib/industry-reading.ts";

type Brief = { question: string; compare: string; unit: string; test: string; stop: string };

// Each unit describes the work the buyer wants priced. It is not a vendor rate.
export const buying: Record<Industry, Brief> = {
  "freight-brokerage": {
    question: "How should a freight brokerage compare automated billing quotes?",
    compare: "Price a month of delivered loads, including waived charges and missing receipts. Separate the cost of reading the TMS from the cost of preparing a draft invoice.",
    unit: "one load checked against the invoice register",
    test: "Replay the same unloading receipt after billing has already charged the shipper. The second pass should leave the draft unchanged.",
    stop: "A waiver appears as missed revenue or a paid charge appears twice.",
  },
  construction: {
    question: "How do you price a construction WIP pilot across multiple jobs?",
    compare: "Use one closed month and the same active jobs. Ask whether the price includes mapping job codes, importing signed changes and rebuilding the schedule after a late posting.",
    unit: "one job reconciled at one month-end cutoff",
    test: "Show a change signed after close. Ask which schedule should include it and who can reopen a closed month.",
    stop: "A late revision silently changes the signed schedule.",
  },
  manufacturing: {
    question: "What should a three-way matching software quote include?",
    compare: "Count purchase order lines, partial deliveries and invoices that span multiple receipts. Ask how the vendor charges for repeat checks after receiving posts a correction.",
    unit: "one invoiced line traced to an order and posted receipts",
    test: "Receive 80 pieces now and 20 later on an order for 100. Check the first hold and replay the second receipt twice.",
    stop: "The tool clears all 100 early or counts the second delivery twice.",
  },
  "real-estate": {
    question: "What drives the cost of reviewing construction draws for a property portfolio?",
    compare: "Quote the same properties, budget versions and draw frequency. Include the cost of tracking retention, earlier payments and access across ownership entities.",
    unit: "one draw reconciled to certified work and prior payments",
    test: "Use the same project code at two properties. Trace the prior payment back to the correct entity and approval date.",
    stop: "A payment from the second property changes the first property’s balance.",
  },
  "auto-dealerships": {
    question: "How should a dealer group compare warranty reconciliation vendors?",
    compare: "Ask for the price by rooftop and manufacturer. Include one remittance covering several repair orders and the cost of reviewing revised claims.",
    unit: "one warranty claim matched to its final remittance",
    test: "Reopen a claim with an accepted adjustment. Have the reviewer explain the amount still outstanding after the original payment.",
    stop: "A corrected claim and its original both appear collectible.",
  },
  "architecture-firms": {
    question: "How do architecture firms compare tools for tracking additional services?",
    compare: "Price one active phase across staff roles. Include the time needed to map the fee budget, review revisions and prepare a scope request for the principal.",
    unit: "one requested revision checked against the approved phase budget",
    test: "Give the reviewer a request that spans two phases. Trace the hours to the correct role and identify which portion still needs authorization.",
    stop: "An internal estimate appears as a fee the client already approved.",
  },
  energy: {
    question: "What should an oilfield services team ask before buying field ticket software?",
    compare: "Include offline ticket capture, crew rate changes, equipment receipts and invoice matching in the same quote. Ask whether resubmitted tickets count toward usage.",
    unit: "one signed field ticket reconciled to billed lines",
    test: "Sync an offline ticket after a supervisor has replaced it. Verify the invoice includes only the current signed version.",
    stop: "Both versions reach billing or an unsupported equipment line clears review.",
  },
  facilities: {
    question: "How do multi-site operators compare vendor invoice verification costs?",
    compare: "Use the same sites, recurring visits and work orders. Price the work of reconciling contractor IDs, sign-in records and bundled invoice lines.",
    unit: "one billed visit verified at the right site",
    test: "Give the team two work orders completed on a single visit. Ask which contract term controls the number of charges.",
    stop: "Two tasks automatically become two billable visits.",
  },
  "golf-courses": {
    question: "What should a golf outing billing pilot cost include?",
    compare: "Ask vendors to quote an event with a sponsor deposit, guest charges and a revised headcount. Include the cost of matching deposits from the event system and the register.",
    unit: "one event account reconciled through the final receipt",
    test: "Show the same sponsor deposit in two exports. Ask the reviewer to match the receipt once and check the agreed minimum.",
    stop: "The deposit reduces the balance twice or the system guesses the event terms.",
  },
  "wealth-management": {
    question: "How should investment teams evaluate capital call tracking software?",
    compare: "Quote the same entities, notice volume and reporting dates. Include the cost of handling amended notices, currency checks and a second reviewer.",
    unit: "one current call notice checked against dated cash for the same entity",
    test: "Replace a notice while leaving the old copy in the file. Ask which version appears in the review and verify that payment tools remain disabled.",
    stop: "The report combines balances from different entities or starts a transfer.",
  },
  hospitality: {
    question: "How should restaurant groups price delivery payout reconciliation?",
    compare: "Separate the per-location cost from platform fees and exception review. Include payouts that combine orders, refunds and deposits from different days.",
    unit: "one platform payout traced to the bank credit",
    test: "Use a refund included in the platform’s net figure. Ask the reviewer to reconcile it without deducting it again.",
    stop: "A refund appears twice or a deposit from another store masks the gap.",
  },
  "legal-services": {
    question: "What should a law firm compare in a billing review proposal?",
    compare: "Use one closed billing cycle with approved hours, adjustments and restricted matters. Include permission mapping and the time a partner needs to confirm each exception.",
    unit: "one matter reviewed against issued invoice lines",
    test: "Show an approved write-down and an unpaid invoice. Ask which changes billed realization and which belongs in collections.",
    stop: "The tool treats an unpaid fee as a discount or exposes a restricted matter.",
  },
};

export function scopeText(slug: Industry, title: string, owner: string, records: string) {
  const item = buying[slug];
  return [
    title + " | Request for a comparable quote", "",
    item.question, item.compare, "",
    "Review owner — " + owner, "Source records — " + records,
    "Count a completed check as " + item.unit + ".", "",
    "Provide expected monthly volume and peak volume ____ / ____",
    "Quote setup and connector work ____   Monthly fees ____   Usage and overages ____",
    "Estimate reviewer minutes per case ____   Correction minutes per exception ____",
    "List contract term, minimum spend, renewal terms and exclusions ____", "",
    "Show this with fictional records and no live writes", item.test,
    "Pause the pilot if the following occurs", item.stop, "",
    "Name the decision maker ____   Evidence required ____   Decision date ____", "",
    "Endurance AI Labs | https://endurancelabs.ai/pilots/" + slug + "#quote",
    "Cost model | https://endurancelabs.ai/tools/ai-agent-roi",
  ].join("\n") + "\n";
}

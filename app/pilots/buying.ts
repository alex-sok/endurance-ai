import type { Industry } from "../../lib/industry-reading.ts";

type Brief = { question: string; compare: string; unit: string; scenario: string; test: string; stop: string };

// Each unit describes the work the buyer wants priced. It is not a vendor rate.
export const buying: Record<Industry, Brief> = {
  "freight-brokerage": {
    question: "What unit should freight brokers use to compare billing software bids?",
    compare: "Price a month of delivered loads, including waived charges and missing receipts. Separate the cost of reading the TMS from the cost of preparing a draft invoice.",
    unit: "one load checked against the invoice register",
    scenario: "What if the same unloading receipt comes through twice?",
    test: "Leave the draft unchanged if the shipper was already billed. Replay the paid receipt and have the reviewer show the charge on the original invoice.",
    stop: "A waiver appears as missed revenue or a paid charge appears twice.",
  },
  construction: {
    question: "How should a contractor compare construction WIP software quotes?",
    compare: "Use one closed month and the same active jobs. Ask whether the price includes mapping job codes, importing signed changes and rebuilding the schedule after a late posting.",
    unit: "one job reconciled at one month-end cutoff",
    scenario: "What happens to a change signed after month-end close?",
    test: "Keep the closed schedule intact. Show the signature date and the next open period. Ask who can reopen last month and how the reviewer would see that change.",
    stop: "A late revision silently changes the signed schedule.",
  },
  manufacturing: {
    question: "How should manufacturers compare three-way matching software prices?",
    compare: "Count purchase order lines, partial deliveries and invoices that span multiple receipts. Ask how the vendor charges for repeat checks after receiving posts a correction.",
    unit: "one invoiced line traced to an order and posted receipts",
    scenario: "What if the warehouse posts the second receipt twice?",
    test: "Receive 80 pieces against an order for 100. Hold the remaining 20 until the second receipt arrives. Replay that receipt and verify that the total stays at 100.",
    stop: "The tool clears all 100 early or counts the second delivery twice.",
  },
  "real-estate": {
    question: "How should property managers price a construction draw review?",
    compare: "Quote the same properties, budget versions and draw frequency. Include the cost of tracking retention, earlier payments and access across ownership entities.",
    unit: "one draw reconciled to certified work and prior payments",
    scenario: "What if two properties share a project code?",
    test: "Keep the balances separate. Use the same code at two properties and trace each payment to the right owner, property and approval date.",
    stop: "A payment from the second property changes the first property’s balance.",
  },
  "auto-dealerships": {
    question: "How should a car dealer price warranty recovery software?",
    compare: "Ask for the price by rooftop and manufacturer. Include one remittance covering several repair orders and the cost of reviewing revised claims.",
    unit: "one warranty claim matched to its final remittance",
    scenario: "What is still owed after a dealership reopens a paid warranty claim?",
    test: "Match the original payment to the revised claim. The reviewer should explain the remaining balance using the accepted adjustment and the final remittance.",
    stop: "A corrected claim and its original both appear collectible.",
  },
  "architecture-firms": {
    question: "How do architecture firms compare quotes for tracking additional services?",
    compare: "Price one active phase across staff roles. Include the time needed to map the fee budget, review revisions and prepare a scope request for the principal.",
    unit: "one requested revision checked against the approved phase budget",
    scenario: "Can a revision span two design phases?",
    test: "Split the hours by role and phase. Show which work the signed scope covers and which part still needs client authorization.",
    stop: "An internal estimate appears as a fee the client already approved.",
  },
  energy: {
    question: "How should field teams compare prices for oilfield ticket billing software?",
    compare: "Include offline ticket capture, crew rate changes, equipment receipts and invoice matching in the same quote. Ask whether resubmitted tickets count toward usage.",
    unit: "one signed field ticket reconciled to billed lines",
    scenario: "Which ticket goes on the invoice after an offline copy syncs?",
    test: "Use the current signed version. Replay an offline ticket that the supervisor replaced. Check that the invoice ignores the older copy and retains a link to the revision.",
    stop: "Both versions reach billing or an unsupported equipment line clears review.",
  },
  facilities: {
    question: "How should facilities teams price vendor invoice checks across sites?",
    compare: "Use the same sites, recurring visits and work orders. Price the work of reconciling contractor IDs, sign-in records and bundled invoice lines.",
    unit: "one billed visit verified at the right site",
    scenario: "Do two work orders on one trip justify two visit fees?",
    test: "Check the contract term for visit charges. If it allows one fee per visit, a second work order on the same trip adds no second fee. Have the reviewer show the visit log.",
    stop: "Two tasks automatically become two billable visits.",
  },
  "golf-courses": {
    question: "What should a golf club include in an outing billing quote?",
    compare: "Ask vendors to quote an event with a sponsor deposit, guest charges and a revised headcount. Include the cost of matching deposits from the event system and the register.",
    unit: "one event account reconciled through the final receipt",
    scenario: "How do we check for a duplicate sponsor deposit?",
    test: "Import the same receipt in two exports. The reviewer should apply the deposit once and check the final balance against the event minimum.",
    stop: "The deposit reduces the balance twice or the system guesses the event terms.",
  },
  "wealth-management": {
    question: "How should investment teams compare capital call tracking quotes?",
    compare: "Quote the same entities, notice volume and reporting dates. Include the cost of handling amended notices, currency checks and a second reviewer.",
    unit: "one current call notice checked against dated cash for the same entity",
    scenario: "What stays disabled during a replacement notice test?",
    test: "Keep payment tools disabled. Leave both versions on file and verify that the reviewer sees the current notice and the correct entity’s cash date.",
    stop: "The report combines balances from different entities or starts a transfer.",
  },
  hospitality: {
    question: "How should restaurant operators compare delivery payout reconciliation quotes?",
    compare: "Separate the per-location cost from platform fees and exception review. Include payouts that combine orders, refunds and deposits from different days.",
    unit: "one platform payout traced to the bank credit",
    scenario: "What happens when the platform already deducted a refund?",
    test: "Use the net payout without deducting it again. Have the reviewer trace the refund to the original order, the settlement and the store’s bank deposit.",
    stop: "A refund appears twice or a deposit from another store masks the gap.",
  },
  "legal-services": {
    question: "How should a law practice compare prices for a matter billing audit?",
    compare: "Use one closed billing cycle with approved hours, adjustments and restricted matters. Include permission mapping and the time a partner needs to confirm each exception.",
    unit: "one matter reviewed against issued invoice lines",
    scenario: "How does an unpaid invoice differ from an approved write-down?",
    test: "Route an unpaid invoice to collections. An approved write-down reduces the amount billed against recorded work. Have the reviewer show the two effects separately.",
    stop: "The tool treats an unpaid fee as a discount or exposes a restricted matter.",
  },
};

export function scopeText(slug: Industry, title: string, owner: string, records: string) {
  const item = buying[slug];
  return [
    title + " | Request for a comparable quote", "",
    item.question, "Compare the cost of " + item.unit + ".", item.compare, "",
    "Review owner — " + owner, "Source records — " + records, "",
    "Provide expected monthly volume and peak volume ____ / ____",
    "Quote setup and connector work ____   Monthly fees ____   Usage and overages ____",
    "Estimate reviewer minutes per case ____   Correction minutes per exception ____",
    "List contract term, minimum spend, renewal terms and exclusions ____", "",
    "Show this with fictional records and no live writes", item.scenario, item.test,
    "Pause the pilot if the following occurs", item.stop, "",
    "Name the decision maker ____   Evidence required ____   Decision date ____", "",
    "Endurance AI Labs | https://endurancelabs.ai/pilots/" + slug + "#quote",
    "Cost model | https://endurancelabs.ai/tools/ai-agent-roi",
  ].join("\n") + "\n";
}

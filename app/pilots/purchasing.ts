import { industries, type Industry } from "../../lib/industry-reading.ts";
import { planFor } from "./plan.ts";
import { buying } from "./buying.ts";
import type { MeetingFocus } from "../book/review-plan.ts";

type Scope = { sponsor: string; start: string; proof: string; next: string };

export const scopes: Record<Industry, Scope> = {
  "freight-brokerage": {
    sponsor: "Brokerage controller",
    start: "Limit the first review to one shipper and one closed billing week. Compare signed fees, waivers and invoice lines without sending a bill.",
    proof: "Match the unloading receipt to the load twice. A paid fee must appear once and a waived fee must stay off the draft.",
    next: "Price a second shipper with different split billing terms. Quote commission review separately.",
  },
  construction: {
    sponsor: "Finance director",
    start: "Use one project and one closed month. Reconcile the approved contract, progress record and billed amount without reopening the schedule.",
    proof: "Date a signed change after the cutoff. The original close must stay intact and the next period must show the change.",
    next: "Repeat at a project with a different approval chain before adding another region.",
  },
  manufacturing: {
    sponsor: "Plant controller",
    start: "Use one receiving dock and one supplier. Read purchase orders, receipts and invoiced quantities without releasing payment.",
    proof: "Receive 80 of 100 units, post the last 20 and replay that receipt. The count must stop at 100.",
    next: "Add a second plant only after testing identical purchase order numbers in both systems.",
  },
  "auto-dealerships": {
    sponsor: "Dealer group controller",
    start: "Start with one rooftop, one manufacturer and one closed remittance. Match repair orders, claim corrections and deposits with posting disabled.",
    proof: "Reopen a paid claim. Show its replacement beside the original and one remaining balance.",
    next: "Price the data connection separately from the claims workflow. Reconcile a second store independently before combining reports.",
  },
  "architecture-firms": {
    sponsor: "Managing principal",
    start: "Scope one project phase. Compare the fee allowance, approved scope and revision hours without changing the client invoice.",
    proof: "Split one revision across phases. Show what the client authorized separately from the proposed fee.",
    next: "Check another studio with a different rate sheet. Scope proposal work separately from design fees.",
  },
  "real-estate": {
    sponsor: "Asset management director",
    start: "Review one property draw against certified work, retention and disbursements. Leave payment instructions disabled.",
    proof: "Use the same project code at a second property. Prior payments must reduce only the right draw.",
    next: "Price each ownership entity and repeat the isolation check before adding it.",
  },
  energy: {
    sponsor: "Operations controller",
    start: "Compare signed field tickets from one crew against a single invoice cycle. Leave invoice posting disabled.",
    proof: "Sync a corrected ticket twice. Retain one supported amount and show which version the supervisor signed.",
    next: "Verify a second crew’s equipment rates and offline process before expanding.",
  },
  facilities: {
    sponsor: "Regional facilities director",
    start: "Compare the visit log, work orders and contract at one building. Keep invoice approval with the site manager.",
    proof: "Match two tasks to one trip. Apply the contract’s visit charge once and flag missing visit evidence.",
    next: "Review a second building with a different callout fee and check site permissions.",
  },
  "golf-courses": {
    sponsor: "Club general manager",
    start: "Choose one closed outing. Reconcile event terms, guest charges and sponsor deposits without changing the member ledger.",
    proof: "Import the same deposit twice. Reduce the event balance once and trace it to the original receipt.",
    next: "Repeat at another club with a different deposit policy before sharing a template.",
  },
  "wealth-management": {
    sponsor: "Head of operations",
    start: "Use one fictional entity, one dated cash balance and an amended notice. Leave all transfer tools disconnected.",
    proof: "Show both notices, select the current amount and keep the other entity’s cash out of the result.",
    next: "Verify role restrictions and reporting dates separately for each entity.",
  },
  hospitality: {
    sponsor: "Group controller",
    start: "Match one store’s orders to one delivery platform settlement and bank deposit. Keep posting disabled.",
    proof: "Replay a refund already deducted by the platform. The deposit gap must stay unchanged.",
    next: "Repeat at a second store before combining deposits across the group.",
  },
  "legal-services": {
    sponsor: "Finance partner",
    start: "Use fictional time records from one practice group. Separate approved fee adjustments from unpaid balances with billing disabled.",
    proof: "Show one authorized write-down and one outstanding invoice. Only the write-down changes the realized billing rate.",
    next: "Check matter restrictions and rate schedules before adding another practice group.",
  },
};

export const purchaseFile = (slug: Industry) => "/resources/approvals/" + slug + ".txt";

export function pilotMeeting(key: unknown): MeetingFocus | undefined {
  const slug = industries.find(industry => key === "pilot." + industry);
  if (!slug) return;
  const plan = planFor(slug);
  return {
    href: "/book?assessment=pilot." + slug, workflow: plan.title,
    plan: {
      title: "Scope a pilot for " + plan.industry.toLowerCase(),
      prompt: plan.goal,
      steps: [scopes[slug].start, scopes[slug].proof, "Set a cost ceiling and a date for the purchasing decision."],
    },
  };
}

export function schedule(slug: Industry) {
  const plan = planFor(slug);
  const scope = scopes[slug];
  return [
    ["Days 1–3 · Agree on scope", scope.start],
    ["Days 4–8 · Test the exception", scope.proof],
    ["Days 9–12 · Check costs and access", "Have the " + plan.owner.toLowerCase() + " document corrections and time per check. Ask IT to test restricted access. Price setup, support and usage separately."],
    ["Days 13–15 · Decide", "Ask the " + scope.sponsor.toLowerCase() + " to approve, revise or decline the written scope. " + scope.next],
  ];
}

export function approvalMemo(slug: Industry) {
  const plan = planFor(slug), brief = buying[slug], example = plan.cases[1];
  const url = "https://endurancelabs.ai/pilots/" + slug;
  return [
    plan.industry + " | Pilot approval brief", "Endurance AI Labs · December 21, 2026", url + "#approval", "",
    plan.goal, "Proposed reviewer — " + plan.owner, "Budget decision — " + scopes[slug].sponsor,
    "Source records — " + plan.inputs, "",
    "Suggested business days after access approval. Replace these dates with your purchasing calendar.",
    "This is a planning worksheet. Only the signed agreement establishes a price or schedule.", "",
    ...schedule(slug).flatMap(([title, text]) => [title,text,""]),
    "Acceptance test", "Fictional control " + example.id + " — " + example.decision,
    example.action, plan.rule, "Stop condition — " + brief.stop, "",
    "Record who can pause the work. If a check fails, keep the original workflow in place, record the exception and require a retest before any expansion.", "",
    "First-year budget in USD", "Compare quotes for " + brief.unit + ".", brief.compare,
    "Monthly volume ______   Peak volume ______   Maximum cost per verified result ______",
    "Setup ______   Integrations ______   Training ______   Support ______",
    "Committed recurring charges in the first 12 months ______   Written credits ______",
    "Internal review cost ______   Residual losses ______   Total first-year operating cost ______",
    "Keep optional locations and later phases out of the commitment. Count each cost once.", "",
    "Approval record", "Start date ______   Review deadline ______   Budget decision date ______",
    "Operations owner ______   Security reviewer ______   Authorized signer ______",
    "Decision and changes required ________________________________________________",
    "Scope authorized for this phase _____________________________________________",
    "Next review date ______   Person authorized to pause ______", "",
    "Use fictional records in public tools. Do not enter confidential or identifying information.",
    url + "#checklist", "https://endurancelabs.ai/tools/ai-agent-roi#rollout",
    "https://endurancelabs.ai/enterprise#rfp", "https://endurancelabs.ai/book?assessment=pilot." + slug, "",
  ].join("\n");
}

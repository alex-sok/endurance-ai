import { evaluationMeeting, evaluations, type Evaluation } from "../enterprise/evaluations.ts";
import { LEARN_ARTICLES } from "../../lib/learn-articles.ts";
import { toolIndex, type Tool } from "../../lib/operations-tools.ts";
import { reviewPlan, type MeetingFocus, type Plan } from "./review-plan.ts";

// Keep the published topic separate from the visitor's inputs. The link alone
// must reproduce the exact agenda, even in a new browser with storage disabled.
type Review = [title: string, question: string, test: string, exception: string];
const calculators: Record<Tool, Review> = {
  "accessorial-revenue": ["Check an unbilled freight fee", "Which fee, waiver or invoice line should we check?",
    "Match one fee to its signed rate and receipt.", "Test a waiver and a second copy of the same charge."],
  "construction-wip": ["Check a WIP cutoff", "Which job and billing period should the change affect?",
    "Reconcile earned work with cumulative billing on a sample job.", "Move the approval date past close and check both periods."],
  "supplier-invoice": ["Review a partial receipt", "Which quantity differs between the order, receipt and invoice?",
    "Match 100 invoiced units to 80 received.", "Post the last 20 twice and check that the replay cannot clear another invoice."],
  "capital-draw": ["Reconcile a capital draw", "Which draw or prior payment needs checking?",
    "Match one draw to approved work and the remaining balance.", "Check that a prior payment is deducted just once."],
  "warranty-recovery": ["Trace a warranty payment", "Which claim or adjustment is still unpaid?",
    "Match one repair order to the claim and deposit.", "Resubmit the claim and check the remaining balance."],
  "design-fee": ["Check a design fee", "Which revision may fall outside the agreed fee?",
    "Compare approved scope with the hours for one revision.", "Move a revision between phases and check for a duplicate charge."],
  "field-ticket": ["Reconcile a field ticket", "Which signed hours or equipment charges need review?",
    "Check a ticket against the rate sheet and invoice.", "Separate an unsigned adjustment from approved work."],
  "vendor-visits": ["Verify a service visit", "Which site, visit or service charge is in dispute?",
    "Compare a work order with the visit log and bill.", "Check two invoices for the same visit."],
  "golf-outing": ["Check an outing balance", "Which deposit or event charge needs tracing?",
    "Reconcile the event terms, receipts and final bill.", "Replay a sponsor deposit from two sources and credit it once."],
  "capital-call": ["Check a capital call", "Which commitment or prior contribution affects this call?",
    "Trace a sample allocation to the remaining commitment.", "Test a contribution recorded after the cutoff."],
  "delivery-payout": ["Reconcile a delivery payout", "Which platform settlement or adjustment should we trace?",
    "Match sample orders and fees to a deposit.", "Check a refund that appears in two settlement periods."],
  "fee-realization": ["Trace a fee adjustment", "Which fee reduction or late payment should we check?",
    "Follow recorded time through billing and collection.", "Separate a write-down from a balance still outstanding."],
};

function plan([title, prompt, first, second]: Review, decision: string): Plan {
  return { title, prompt, steps: [first, second, decision] };
}

const pages = new Map<string, MeetingFocus>();
function add(path: string, workflow: string, agenda = reviewPlan(workflow)) {
  const key = path === "/" ? "page.home" : "page." + path.slice(1).replaceAll("/", ".");
  pages.set(path, { href: `/book?assessment=${key}`, workflow, plan: agenda });
}

for (const tool of Object.keys(calculators) as Tool[]) {
  add("/tools/" + tool, toolIndex[tool].title, plan(calculators[tool], "Choose the source of truth and who can clear the difference."));
}

const reviews: Record<string, [string, ...Review]> = {
  "/": ["Workflow assessment", "Choose a task to review", "Which decision would you like to walk through with us?",
    "Start with a typical day and one repeated task.", "Agree on the record that would prove the work is complete."],
  "/products": ["Product comparison", "Compare two products", "Which job should the two products handle?",
    "Pick a source record and a difficult case.", "Compare the work each product leaves to the team."],
  "/about": ["Meet Endurance", "Meet the team", "What would you like to discuss with Alex or Ramzy?",
    "Introduce your team and its priorities.", "Choose a question for the founders."],
  "/values": ["Working with Endurance", "Meet the team", "What would you like to know about how we work?",
    "Share a question about working together.", "Talk through who would own the work and how to review it."],
  "/demos": ["Demo review", "Revisit a demo", "Which demo or task would you like to try?",
    "Choose one example and change an input.", "Check who should approve the next action."],
  "/compatibility": ["Software compatibility", "Check compatibility", "Which system, edition and action do you need?",
    "Identify a record and the permissions needed to read it.", "Separate a lookup from an approved change."],
  "/use-cases": ["Industry review", "Choose an industry example", "Which task in your industry should we try?",
    "Find a comparable example and a source record.", "Change one input to test an exception."],
  "/brain-os": ["brainOS", "Try a brainOS workflow", "Which decision requires switching between tools?",
    "Find the instruction that applies to a sample task.", "Check the source and who can approve an action."],
  "/brain-os/technical": ["brainOS integrations", "Review access and controls", "Which system and permission should we verify?",
    "Try an allowed lookup and a restricted one.", "Check how an unauthorized change is stopped."],
  "/brain-os/use-cases": ["Freight dispatch", "Check a dispatch order", "Which order detail takes the most time to confirm?",
    "Prepare the updated stop from a sample load sheet.", "Read back the approved time and check for a second order."],
  "/crm": ["Endurance CRM", "Review a deal update", "Which promise or next step should we find in a conversation?",
    "Match a proposed update to the call note.", "Check a changed date before updating the deal."],
  "/looking-glass": ["Looking Glass", "Review an engineering handoff", "Which change should the next engineer be able to trace?",
    "Follow a sample change from request to review.", "Find the test or approval still missing."],
  "/case-studies": ["Freight brokerage evidence", "Examine a freight result", "Which brokerage finding would you like to verify?",
    "Choose a dispatch or pay-run example and trace its inputs.", "Separate measured activity from potential savings."],
  "/case-studies/freight-load-planning": ["Freight load planning", "Check a load plan", "What changes between planning a load and dispatch?",
    "Match a stop and time to the original request.", "Check which revision was confirmed."],
  "/use-cases/freight-brokerage": ["Freight brokerage", "Review a freight bill", "Which document or extra charge delays billing?",
    "Compare one delivered load with the invoice register.", "Trace a receipt and check whether the charge is already billed."],
  "/workflows": ["Workflow review", "Choose a workflow", "Which recurring decision should we review?",
    "Walk through one task from request to completion.", "Check what happens when the source changes."],
  "/workflows/commission-reconciliation": ["Commission reconciliation", "Review a pay run", "Which split or earlier correction should we trace?",
    "Rebuild the split on a fictional statement.", "Distinguish a corrected bill from a second payment."],
  "/workflows/carrier-invoice-audit": ["Carrier invoice audit", "Audit a carrier invoice", "Which invoice line is hardest to verify?",
    "Compare a carrier bill with the approved rate.", "Check the earlier invoice before approving a repeat charge."],
  "/workflows/detention-recovery": ["Detention recovery", "Check a detention charge", "Which timestamp or free-time term is disputed?",
    "Trace the agreed window and the gate log.", "Check free time, rounding and prior billing."],
  "/workflows/proof-of-delivery": ["Proof of delivery collection", "Check delivery paperwork", "Which proof or signature does the shipper require?",
    "Match the delivered load to its document.", "Compare a missing page with an unreadable signature."],
  "/workflows/rate-confirmation": ["Rate confirmation review", "Verify a revised rate", "Which rate or instruction changed after the load was booked?",
    "Match the load to both versions of the rate sheet.", "Verify the effective revision before applying an adjustment."],
  "/financial-ops": ["Financial Ops", "Review a finance workflow", "Which balance, invoice or payment needs a second check?",
    "Choose a ledger and its supporting record.", "Trace a difference before a posting is approved."],
  "/financial-ops/accounts-payable": ["Accounts payable", "Check an invoice for payment", "What holds up approval of a supplier invoice?",
    "Match the invoice to its order and receipts.", "Check a missing receipt before release."],
  "/financial-ops/duplicate-invoices": ["Duplicate invoices", "Review a repeated invoice", "Which invoice references are repeated or amended?",
    "Compare both versions against payment history.", "Separate a corrected invoice from a second payment request."],
  "/financial-ops/collections": ["Collections", "Review an open balance", "Which payment or credit is missing from an account?",
    "Trace one payment from the bank to the customer ledger.", "Check the balance before following up."],
  "/financial-ops/bank-reconciliation": ["Bank reconciliation", "Trace a bank deposit", "Which settlement and deposit should we match?",
    "Apply the same date and account cutoff.", "Trace a fee or reversal to the bank reference."],
  "/financial-ops/month-end-close": ["Month-end close", "Review the close", "Which balance is keeping the period open?",
    "Trace a closing balance to its supporting records.", "Check a late entry against the cutoff."],
  "/walkthroughs/late-load": ["Late delivery", "Check a late delivery", "Which stop or appointment needs an update?",
    "Match the latest status to the correct load.", "Check who needs a notice and who can approve it."],
  "/walkthroughs/construction-wip": ["Construction work in progress", "Review an underbilled job", "Which approved work is missing from the draw?",
    "Check earned work against the contract and prior draws.", "Test a change approved after the cutoff."],
  "/walkthroughs/property-screening": ["Property screening", "Screen a property", "What would change the decision to make an offer?",
    "Compare a seller claim with the property records.", "Identify the unresolved item and who can confirm it."],
  "/walkthroughs/deal-funding": ["Dealership funding", "Trace a funding hold", "Which lender requirement is still open?",
    "Match a submitted file to the lender checklist.", "Confirm what is missing before resubmitting."],
  "/pricing": ["brainOS pricing", "Scope a brainOS quote", "Which workflow, systems and monthly volume should the quote cover?",
    "Walk through one task at normal and peak volume.", "Separate setup, workflow apps, recurring charges and overages."],
  "/trust": ["Access and implementation review", "Review access and controls", "Which record or action needs restricted access?",
    "Choose a role and the records it must never see.", "Test revoked access, approval and how to pause a change."],
  "/integrations": ["Software integrations", "Check a connection", "Which system, edition and action should we verify?",
    "Identify the source record and how fresh it must be.", "Test a missing permission before considering writes."],
  "/integrations/highway": ["Highway", "Check a Highway lookup", "Which carrier detail needs independent verification?",
    "Trace a carrier match to the source record.", "Test a conflicting identifier and a stale result."],
  "/integrations/truckstop": ["Truckstop", "Review a Truckstop posting", "Who can post or change a load on your load board?",
    "Compare a sample load with a draft posting.", "Check a changed rate and an unauthorized update."],
  "/integrations/microsoft-365": ["Microsoft 365 mail", "Review mailbox permissions", "Which mailbox and attachments can the reviewer read?",
    "Trace a request to a message in a shared mailbox.", "Test a restricted attachment and a draft awaiting approval."],
  "/compare": ["Software comparison", "Compare two options", "Which tools should we test on the same task?",
    "Set one expected result for both options.", "Compare a missing record and the cost of a correction."],
  "/compare/brain-os-vs-workflow-automation": ["brainOS vs. workflow automation", "Test an automation rule", "Where does your current rule need a judgment call?",
    "Follow one case through the existing rule.", "Compare how a conflicting instruction reaches a human reviewer."],
  "/tools": ["Operations tools", "Choose a calculation", "Which cost or balance should we verify?",
    "Pick a worksheet and the records needed for one row.", "Change one assumption and explain the difference."],
  "/pilots": ["Industry pilot kits", "Choose a pilot", "Which industry and decision should the sample test cover?",
    "Choose one workflow and a record with a known answer.", "Try a difficult exception and agree when to stop."],
  "/research/workflow-costs": ["Financial workflow assessment", "Test a cost assumption", "Which example should we repeat with a different assumption?",
    "Reproduce the starting amount from the sample records.", "Vary one input and separate the amount at risk from actual savings."],
  "/learn": ["Learn field guide", "Choose an AI question", "Which AI question should we walk through?",
    "Start with where AI sits in the operation.", "Agree on the record that would prove the work."],
};
for (const [path, [topic, ...review]] of Object.entries(reviews)) {
  add(path, topic, plan(review, "Name the reviewer, the evidence needed and the next decision."));
}

const named = {
  "/guides/freight-commission-audit": "Margins commissions", "/guides/unbilled-loads": "Freight billing",
  "/guides/mcleod-order-entry": "McLeod order entry", "/research/freight-operations": "Margins commission review",
  "/integrations/mcleod": "McLeod TMS", "/integrations/microsoft-teams": "Microsoft Teams",
  "/compare/brain-os-vs-ai-assistants": "brainOS vs. general AI assistants",
  "/compare/brain-os-vs-in-house": "brainOS vs. an internal build",
  "/compare/margins-vs-spreadsheets": "Margins vs. spreadsheets", "/compare/margins-vs-tms": "Margins vs. TMS reports",
  "/enterprise": "Enterprise rollout and business case",
  "/margins": "Margins", "/margins/pricing": "Margins pricing", "/margins/proof": "Margins commission evidence",
};
for (const [path, topic] of Object.entries(named)) add(path, topic);
for (const article of LEARN_ARTICLES) add("/learn/" + article.slug, article.kicker);

export function commercialMeeting(path: string) {
  const focus = pages.get(path);
  if (!focus) throw new Error("Missing commercial meeting for " + path);
  return focus;
}

function quote(product: string, slug: string, prompt: string, task: string): MeetingFocus {
  return {
    href: `/book?assessment=quote.${slug}`,
    workflow: product + " quote",
    plan: {
      title: "Review pricing for " + product, prompt,
      steps: [task, "Compare normal and peak volume, system access and review effort.", "Identify the approver and request a written breakdown of first-year charges."],
    },
  };
}
export const quoteChoices = [
  quote("brainOS", "brain-os", "Which workflow and integrations should we price?", "Separate a lookup, a draft and an approved change."),
  quote("Financial Ops", "financial-ops", "Which ledger, deposit or invoice should we reconcile?", "Trace a sale through fees to the bank deposit."),
  quote("Endurance CRM", "crm", "Which deal updates should your team review?", "Compare a suggested change with the original conversation."),
  quote("Looking Glass", "looking-glass", "Which engineering handoff should we evaluate?", "Walk a sample change from a review request to acceptance."),
];
const buying = (Object.keys(evaluations) as Evaluation[]).map(evaluationMeeting);
const byKey = new Map([...pages.values(), ...quoteChoices, ...buying].map(focus => [focus.href.split("=")[1], focus]));

export function commercialForKey(key: unknown) {
  return typeof key === "string" ? byKey.get(key) : undefined;
}

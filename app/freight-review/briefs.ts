import type { Topic } from "./trials.ts";
import { references } from "../evidence/references.ts";

type Brief = {
  path: string;
  name: string;
  question: string;
  answer: string;
  prompt: string;
  rule: string;
  action: string;
  alternative: string;
  shortcut: string;
  broker: string;
  provider: string;
  oversight: string;
  field: string;
  evidence: [string, string];
  vendor: keyof typeof references;
  compare: string;
  pilot: string;
  booking: string;
  tool: [string, string];
};

export const briefs = {
  commissions: {
    path: "/workflows/commission-reconciliation",
    name: "Commission reconciliation",
    question: "How can a 3PL check commissions across closed pay runs?",
    answer: "Match the paying entity, client ledger, load, earner and agreement. Subtract settled payments and signed corrections from the revised entitlement. A zero balance on the same terms warrants a duplicate check. A new agreement needs a separate decision.",
    prompt: "Is this an exact repeat of a settled commission?",
    rule: "Read the draft as book / load / earner / deal. Multiply margin by the share and add the signed adjustment. An unresolved agreement change goes to payroll under other review.",
    action: "Flag exact repeat", alternative: "Other review",
    shortcut: "Flag a repeat whenever the load number appears in a closed week.",
    broker: "Payroll should reconstruct the full split using the deal effective on the work date. Net reversals against the week that actually settled. Keep a trace from each statement line to the signed plan.",
    provider: "A 3PL with two branches can reuse the same load number. Separate the ledgers before checking for a repeat. A $480 payment on EAST cannot settle a $400 entitlement on WEST.",
    oversight: "A 4PL can request totals by provider and a list of disputed IDs. Keep each provider’s payroll details in its own book. The paying employer resolves an exception and returns its status.",
    field: "One brokerage stopped 20 duplicate loads before payment among 24,299 priced loads in 20 closed weeks. The approximate $5,491 was potential exposure. Its 38,015 earner lines include valid splits.",
    evidence: ["/margins/proof#counting", "Check the payroll study and denominator"],
    vendor: "taiCommission",
    compare: "Run a TMS export and the Margins pilot on the same closed week. Ask each reviewer to trace a reversal and a second earner across prior weeks. Require the signed plan behind any change.",
    pilot: "Bring one closed pay run and two earlier runs to a parallel review. Record missed repeats, valid shares held, net corrections and payroll minutes. Stop if a book crosses accounts or an adjustment lacks a source. Payroll keeps control of payments.",
    booking: "Review a closed pay run",
    tool: ["/guides/freight-commission-audit#prior-runs", "Reconcile two provider books"],
  },
  billing: {
    path: "/guides/unbilled-loads",
    name: "Revenue leakage",
    question: "How do you find unbilled freight without billing twice?",
    answer: "Join delivered shipments to posted lines, pending drafts and credits by provider, bill-to, shipment and charge. Check the customer’s terms and supporting documents. A bill date can hide an omitted fee, and a blank date can hide a posted invoice.",
    prompt: "Should this team draft a charge now?",
    rule: "Use only supported, authorized amounts. A draft already in progress blocks another draft. A verified credit can permit a replacement. No answer posts an invoice.",
    action: "Prepare a draft", alternative: "No new draft",
    shortcut: "Prepare a draft for every delivered load with a blank bill date.",
    broker: "Billing should separate base freight, detention and unloading. Compare each agreed amount with the line already posted or pending. Route an unpaid invoice to collections.",
    provider: "A 3PL should map a warehouse release and the carrier’s load to the same customer order. Check whether the warehouse fee sits inside an all-in rate before raising a supplement.",
    oversight: "A 4PL should trace each provider line to one shipper charge. Name the billing party and return an exception ID. Exclude internal transfers and show rebills separately from new charges.",
    field: "At one brokerage, brainOS lists delivered loads awaiting billing. Its missing-document report identifies the carrier to contact. This exercise tests billing eligibility. It cannot establish recovered revenue.",
    evidence: ["/use-cases/freight-brokerage#workflows", "See the morning billing workflow"],
    vendor: "taiBilling",
    compare: "Compare the delivered queue with a line-by-line review. Include one posted load with a late fee and one empty bill date with a pending invoice. Ask for the exact additional amount and owner.",
    pilot: "Have billing replay a closed month with a known cutoff. Track confirmed omissions, duplicate drafts, disputed amounts and later cash receipts separately. Stop on a second bill or an unsupported fee.",
    booking: "Trace a missing charge",
    tool: ["/tools/accessorial-revenue", "Calculate the supported balance"],
  },
  invoices: {
    path: "/workflows/carrier-invoice-audit",
    name: "Carrier invoice auditing",
    question: "When should a carrier invoice go to review?",
    answer: "Compare the supplier, paying entity, shipment leg, original reference, rate revision and payment history. Search a second copy of the invoice number without punctuation. Inspect the originals before holding a match. A deposit and the invoice total can be different amounts.",
    prompt: "Does this bill need a separate exception review?",
    rule: "Flag a possible duplicate, unsupported charge or unclear payer. A cleared exception still goes through normal accounts payable approval.",
    action: "Flag exception", alternative: "Normal review",
    shortcut: "Flag only invoice numbers that exactly repeat an earlier number.",
    broker: "Accounts payable should compare the signed rate with the billed line and actual payments. Keep the carrier’s invoice number intact for disputes. Check voids before treating a revision as a repeat.",
    provider: "A 3PL should split freight from unsupported extras. If $180 in detention lacks gate times, assign that line to an owner and check whether the base can move separately.",
    oversight: "A 4PL should compare provider bills against the carrier, leg and party responsible for payment. Ask for the original reference and payable status from both providers. Never offset bills across clients.",
    field: "In six fictional invoice checks using typed images, four decisions matched. An omitted hyphen hid a repeat, and a deposit triggered a false mismatch. Neither issue establishes a production error rate.",
    evidence: ["/research/freight-operations#document-tests", "Inspect the two invoice misses"],
    vendor: "freightMatch",
    compare: "Give the existing matching process and a proposed automation the same invoice and rate confirmation. Change only the punctuation, then change only the carrier. Require both the match candidate and the reason for release.",
    pilot: "Have accounts payable select a settled batch with credits, rebills and valid repeats across carriers. Count missed duplicates, clean invoices held and unresolved dollars. Stop on an unauthorized release or a missing original.",
    booking: "Audit a carrier invoice",
    tool: ["/research/freight-operations#blind-review", "Score the document decisions"],
  },
  delivery: {
    path: "/workflows/proof-of-delivery",
    name: "Proof of delivery",
    question: "Which missing proofs of delivery need a carrier request?",
    answer: "Check the delivery stop, customer rules, required signer, accepted electronic evidence and open requests. Draft a request only for a confirmed gap with an authorized contact. A missing file and a missing signature are different problems.",
    prompt: "Should this desk draft a carrier request now?",
    rule: "Assume the follow-up window has opened and this desk is authorized unless the record says otherwise. A person must check uncertainty and approve any message.",
    action: "Draft request", alternative: "No new request",
    shortcut: "Draft a carrier request whenever a stop has zero local files.",
    broker: "Match the final carrier and receiver to the actual stop. A signed first page can still leave a later stop open. Ask for the precise missing page and leave unrelated charges out.",
    provider: "A 3PL should check accepted portal evidence and the delivery appointment before contacting the driver. Route cropped or illegible signatures to a reviewer with access to the original.",
    oversight: "A 4PL should maintain one open request per provider, stop and required document. Check the owner and response deadline. A second provider report should update the existing task.",
    field: "One brokerage reviews deliveries older than three days without a POD. Staff approve outreach and check the returned signature. The three-day window belongs to that operation.",
    evidence: ["/brain-os/use-cases#missing-pod", "Read the carrier follow-up example"],
    vendor: "podSignatures",
    compare: "Compare the document count with a stop-level review. Use two scans of the first stop and no signed page at the second. Ask each vendor which carrier it would contact and why.",
    pilot: "Replay a day of delivered stops with sending disabled. Count missed pages, unnecessary requests, unresolved readings and reviewer time. Stop if a document crosses customer accounts or a message leaves without approval.",
    booking: "Check delivery paperwork",
    tool: ["#pod-software", "Compare document tools"],
  },
  dispatch: {
    path: "/guides/mcleod-order-entry",
    name: "Dispatch automation",
    question: "How can dispatch verify an order after a timeout?",
    answer: "Retrieve the saved order before retrying. Match the customer, provider, reference, stop, local time with zone and approved revision. Confirm a single matching system ID. If two orders return, pause the queue and resolve the duplicate.",
    prompt: "Can dispatch mark this order verified?",
    rule: "Each case begins with an approved draft. Require a single saved order matching the latest approval. Compare the actual pickup instant. No case submits a load.",
    action: "Mark verified", alternative: "Keep open",
    shortcut: "Accept a save acknowledgment as proof and leave every timeout open.",
    broker: "The dispatcher should keep the Teams approval with the submitted load sheet. Look up the McLeod order after confirmation and compare the pickup date, local time and dock against the latest revision.",
    provider: "A 3PL should retain both the shipper reference and its own order ID. Test a message arriving twice, a lost acknowledgment and a late change that supersedes the first appointment.",
    oversight: "A 4PL should reconcile one shipper revision to each executing provider’s order. An accepted tender can leave an old pickup in the provider’s TMS. Request a fresh read from that system.",
    field: "Five people at one brokerage created 94 orders through brainOS in a September 2026 observation window. Nine of those orders were later voided. A void alone does not establish an entry error.",
    evidence: ["/research/freight-operations#dispatch", "Check the creation and void counts"],
    vendor: "mcleodCreation",
    compare: "Compare a dispatcher’s saved order with a Teams-assisted draft on the same revision. Simulate a timeout with a matching saved order. Require the provider’s actual ID and a second lookup before any retry.",
    pilot: "Replay the last shift in a test environment. Count duplicate IDs, stale revisions, appointments with the wrong zone and corrections per order. Stop on an unapproved change or any customer mismatch.",
    booking: "Review a dispatch order",
    tool: ["/use-cases/freight-brokerage#tms-test", "Compare three dispatch methods"],
  },
} as const satisfies Record<Topic, Brief>;

export const topics = Object.keys(briefs) as Topic[];
export const research = "/research/freight-operations#provider-study";
export const hub = "/use-cases/freight-brokerage#provider-workflows";
export const testLink = (topic: Topic) => briefs[topic].path + "#freight-test";
export const studyFiles = "/resources/freight-decisions/";
export function topicFor(path: string) {
  return topics.find(key => briefs[key].path === path);
}

export function studySourcesFor(path: string) {
  const topic = topicFor(path);
  return topic ? [references[briefs[topic].vendor].url, references.logisticsRoles.url, research] : [];
}

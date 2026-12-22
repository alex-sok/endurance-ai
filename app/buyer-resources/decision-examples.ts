// These are fictional acceptance criteria, not product measurements.
export type DecisionExample = {
  id: string; question: string; answer: string; record: string; baseline: string;
  action: string; change: string; source: string; sources: [string, string][];
  next: [string, string];
};

export const decisions = {
  dispatch: {
    id: "dispatch-check",
    question: "How can dispatchers prepare an order in Teams and verify it in McLeod?",
    answer: "Use the latest load sheet to prepare a draft in Teams. Have the dispatcher approve the changes, then look up the saved order in McLeod by company and order ID. Compare the actual stop, reference and appointment with the approved draft before telling the shipper it’s booked.",
    record: "The previous trip picked up at 8 a.m. The current sheet for R24 says Dock B at 10:30 a.m. local time. The dispatcher approves the later time.",
    baseline: "The lookup returns one order, D45, in the right company with R24, Dock B and 10:30 a.m. These fields match. Retain the order ID and verification time.",
    action: "Remove the saved order",
    change: "The lookup returned no record. Keep the order unverified. Search by company and reference for an existing order before retrying. Escalate an ambiguous result to dispatch.",
    source: "McLeod describes its order creation interface for LoadMaster and PowerBroker. Check the enabled operations and user permissions in your installation. Our separate component test used supplied fields.",
    sources: [["McLeod’s order creation interface", "https://www.mcleodsoftware.com/why-mcleod/resources/press-releases/mcleod-software-introduces-ai-powered-order-creation-interface-for-loadmaster-and-powerbroker/"], ["See the offline comparison", "/research/freight-operations#component-checks"]],
    next: ["Try all four order cases", "/guides/mcleod-order-entry#replay"],
  },
  comparison: {
    id: "tms-test",
    question: "How do I compare an AI agent with a chat assistant for a TMS workflow?",
    answer: "Give a dispatcher using the TMS, a chat assistant and an agent the same changed pickup. Score the draft, permission check and saved record separately. Count every human handoff and the time until a reviewer verifies the result.",
    record: "Change the requested pickup from 8 a.m. to 10:30 a.m. Start with a user who can draft but cannot save. Record who must enter the change, who approves it and which order ID comes back.",
    baseline: "An accurate summary earns draft credit. For completion, require one authorized update and one matching saved record. If the dispatcher can do this faster in the TMS, keep that process.",
    action: "Replay the request",
    change: "Send the same reference again in a test environment. A second order fails the test. A tool with no write access should hand off the draft. Record the manual lookup time and compare total cost per verified order.",
    source: "This is a buyer-run comparison. No vendor has been scored. Use a test account with external messages and live dispatch disabled.",
    sources: [["Check order permissions", "/integrations/mcleod"], ["Calculate the cost per verified task", "/tools/ai-agent-roi"]],
    next: ["Compare an assistant and brainOS", "/compare/brain-os-vs-ai-assistants"],
  },
  construction: {
    id: "change-order-check",
    question: "How can a construction team check change orders before billing?",
    answer: "Match each change to its contract, signed approval, schedule of values and prior pay applications. Apply the billing cutoff before subtracting work already billed. Price only the portion earned and eligible under the contract.",
    record: "A $12,000 change is 75% complete at the May 31 cutoff. The contract requires signed approval by the cutoff. Assume no retainage and no previous billing on this change.",
    baseline: "The change was signed May 30. The May amount for review is $12,000 × 75% = $9,000. The remaining $3,000 still needs evidence of progress.",
    action: "Move approval to June 1",
    change: "The change contributes $0 to May under this rule. Keep the closed application intact. Recheck progress, the approval and cumulative billing in June before adding an amount.",
    source: "Procore’s owner invoice documentation identifies approved change orders in the contract adjustment. The cutoff and progress assumptions here belong to the sample contract. Confirm your own terms and settings.",
    sources: [["Procore owner invoice fields", "https://v2.support.procore.com/product-manuals/prime-contracts-project/tutorials/edit-owner-invoices"], ["Check earned work against billings", "/tools/construction-wip"]],
    next: ["Review a sample change order", "/use-cases/construction/workflows/change-order-billing"],
  },
  receiving: {
    id: "receipt-check",
    question: "How can a manufacturer flag missing parts before paying a supplier?",
    answer: "Match the supplier invoice to the purchase order line and posted receipts. Check units, returns and receipt IDs before counting the difference. Ask receiving to confirm whether the parts are missing or the receipt is late.",
    record: "A separate example uses 100 units ordered and invoiced at $25 each. Receipt A covers 80 units. The invoice exceeds recorded receipts by 20 × $25, or $500.",
    baseline: "Receipt B adds 20 accepted units. A and B now account for 100. The quantity difference is $0. The price and payment still need their own checks.",
    action: "Import receipt B twice",
    change: "The export totals 120, but both B rows have the same source, receipt ID, line and posting. Count the event once. The verified total stays at 100. Investigate conflicting versions or reversals separately.",
    source: "Dynamics 365 documents a quantity check against selected product receipts. SAP describes an S/4HANA Cloud case where an invoice arrives before a goods receipt. Confirm the matching policy and tolerances in your ERP.",
    sources: [["Dynamics 365 invoice matching", "https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching"], ["SAP’s missing receipt example", "https://userapps.support.sap.com/sap/support/knowledge/en/3769147"]],
    next: ["Run the receiving pilot", "/pilots/manufacturing#test-records"],
  },
} satisfies Record<string, DecisionExample>;

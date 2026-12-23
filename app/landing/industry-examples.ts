import type { HeroScene } from "./hero-scenes";

// Each example follows one sample record from the team conversation to the review.
type Field = [label: string, value: string];
type Tab = [title: string, description: string, compact: string];
type Caption = [team: string, task: string];
export type Example = {
  title: string;
  intro: string;
  record: string;
  report: {
    title: string;
    label: string;
    unit: "usd" | "count";
    initial: number;
    increase: number;
    total?: number;
  };
  checks: [string, string];
  status: [pending: string, matched: string];
  action: string;
  chat: {
    team: string;
    ask: string;
    reply: string;
    confirmed: string;
  };
  captions: [Caption, Caption, Caption];
  question: string;
  description: string;
  tabs: [Tab, Tab, Tab, Tab];
  answer: [headline: string, explanation: string];
  resolved: [headline: string, explanation: string];
  proof: { title: string; route?: [string, string]; fields: Field[] };
  document: { title: string; file: string; fields: Field[] };
  result: {
    title: string;
    rows: [label: string, value: string, afterMatch?: string][];
    appLabel: string;
    guide: string;
  };
};

export const examples: Record<HeroScene["id"], Example> = {
  construction: {
    title: "The owner approved $54,000. How much belongs on the next bill?",
    intro: "The field team has the signed change order. Billing included $20,000 of it on the last draw.",
    record: "CO-34",
    report: { title: "Change order", label: "Billed or in draft", unit: "usd", initial: 20000, increase: 34000, total: 54000 },
    checks: ["Owner signed CO-34", "$20,000 billed to date"],
    status: ["$34,000 unbilled", "Draft updated"],
    action: "Draft the balance",
    chat: {
      team: "Field & billing",
      ask: "How much is left on CO-34?",
      reply: "Here’s the signed order for $54,000.",
      confirmed: "The draft now includes the remaining $34,000.",
    },
    captions: [
      ["Project accounting", "Compare the signed value with prior draws and the current draft."],
      ["Billing", "Add only the unbilled portion to the next payment application."],
      ["Field team", "Send the signed change order with the job number so billing can verify it."],
    ],
    question: "What can we bill on CO-34?",
    description: "Check the last draw before adding the remaining $34,000 to the draft for review.",
    tabs: [
      ["Check the balance", "Compare the signed amount with earlier draws.", "Ask"],
      ["Check the last draw", "Find the amount already billed on this job.", "Draw"],
      ["Match the signed change", "Check the job and change order numbers.", "Match"],
      ["Prepare the next draw", "Send the balance to the project manager for review.", "Draft"],
    ],
    answer: ["$34,000 is still unbilled.", "The last draw includes $20,000. Match the signed order before adding the balance to this draft."],
    resolved: ["The draft includes $34,000.", "Together, the two draws account for the full $54,000. The project manager can review the new line."],
    proof: { title: "Prior draw", fields: [["Job", "CN-106"], ["Change order", "CO-34"], ["Already billed", "$20,000"]] },
    document: { title: "Signed change order", file: "CO-34.pdf", fields: [["Job", "CN-106"], ["Signed value", "$54,000"]] },
    result: {
      title: "Draft draw",
      rows: [["Signed change", "$54,000"], ["Previously billed", "$20,000"], ["In this draw", "$0", "$34,000"]],
      appLabel: "Review change orders", guide: "Check change order billing",
    },
  },
  "real-estate": {
    title: "Why ask the seller for a document your team already has?",
    intro: "Leasing has the concessions ledger for Cedar Row. The deal team still lists it as missing.",
    record: "Cedar Row",
    report: { title: "Deal checklist", label: "Documents on file", unit: "count", initial: 2, increase: 1, total: 5 },
    checks: ["Rent roll received", "Operating statement filed"],
    status: ["3 requests open", "2 requests open"],
    action: "Verify the ledger",
    chat: {
      team: "Deal team",
      ask: "Which file did the seller send?",
      reply: "The concessions ledger for Cedar Row.",
      confirmed: "Ledger filed. Two requests are still open.",
    },
    captions: [
      ["Acquisitions", "Count the files received against the five items on the property checklist."],
      ["Diligence", "Confirm the property and reporting period before marking the ledger received."],
      ["Leasing", "Share the ledger that explains discounts on the rent roll."],
    ],
    question: "Is Cedar Row ready to close?",
    description: "Trace each document to the property and keep outstanding requests on the closing checklist.",
    tabs: [
      ["Check the deal file", "Compare the five requests with the files on hand.", "Ask"],
      ["Review the checklist", "See which documents the seller has supplied.", "Files"],
      ["Verify the ledger", "Match the property and reporting period.", "Match"],
      ["Follow up with the seller", "Review the requests that still need evidence.", "Open"],
    ],
    answer: ["Three requests are open.", "We have the rent roll and operating statement. Check the property and month on the ledger before counting it."],
    resolved: ["Cedar Row still needs two files.", "The ledger matches the request. Ask the seller for the latest tax assessment and capital expenditure history."],
    proof: { title: "File request", fields: [["Property", "Cedar Row"], ["Document", "Concessions ledger"], ["Period", "November 2026"]] },
    document: { title: "Concessions ledger", file: "Cedar_Nov.pdf", fields: [["Property", "Cedar Row"], ["Period", "November 2026"]] },
    result: {
      title: "Seller requests",
      rows: [["Concessions ledger", "Open", "Received"], ["Tax assessment", "Open"], ["Capital expenditure history", "Open"]],
      appLabel: "Review property diligence", guide: "Check property documents",
    },
  },
  manufacturing: {
    title: "Can all 500 castings be here when the log says 480?",
    intro: "Receiving has a slip from the last truck. Accounts payable needs to know which order it belongs to.",
    record: "PO 92",
    report: { title: "Receiving log", label: "Castings accounted for", unit: "count", initial: 480, increase: 20, total: 500 },
    checks: ["500 castings billed", "480 in two deliveries"],
    status: ["20 to verify", "Quantity matched"],
    action: "Check receipt R10",
    chat: {
      team: "Receiving & payables",
      ask: "Did the last 20 castings arrive?",
      reply: "Yes. They came on a separate truck.",
      confirmed: "Receipt R10 brings the count to 500.",
    },
    captions: [
      ["Purchasing", "Compare the number of castings on the supplier invoice with the receiving log."],
      ["Accounts payable", "Keep the invoice on hold until receiving accounts for all 500 castings."],
      ["Receiving", "Attach the final delivery slip to the right purchase order line."],
    ],
    question: "Did we receive all 500 castings?",
    description: "Trace the deliveries to line 2 of PO 92 before accounts payable reviews the invoice.",
    tabs: [
      ["Check the quantity", "Compare the invoice with the receiving log.", "Ask"],
      ["Count the receipts", "Add the two deliveries already on file.", "Log"],
      ["Match the last delivery", "Check the order line and the 20 castings on receipt R10.", "Match"],
      ["Review the invoice", "Check the remaining quantity gap before payment.", "Invoice"],
    ],
    answer: ["Only 480 castings are on file.", "The invoice lists 500. Check whether the last 20 came in on the same order line."],
    resolved: ["All 500 castings are accounted for.", "The last receipt adds 20 to the 480 on file. Accounts payable still needs to verify price and approve payment."],
    proof: { title: "Receiving log", fields: [["PO 92", "Line 2"], ["Receipt R8", "300 castings"], ["Receipt R9", "180 castings"]] },
    document: { title: "Delivery slip", file: "Receipt_R10.pdf", fields: [["PO 92", "Line 2"], ["Quantity", "20 castings"]] },
    result: {
      title: "Invoice review",
      rows: [["Billed", "500 castings"], ["Received", "480 castings", "500 castings"], ["Unmatched", "20 castings", "0 castings"]],
      appLabel: "Compare supplier invoices", guide: "Check supplier invoice quantities",
    },
  },
  dealerships: {
    title: "The repair is closed. Why is the claim still open?",
    intro: "Service finished repair 77. The warranty desk submitted a $690 claim. The manufacturer paid $610.",
    record: "Claim C9",
    report: { title: "Warranty payments", label: "Applied to claim C9", unit: "usd", initial: 0, increase: 610, total: 690 },
    checks: ["Repair order 77 closed", "$690 claim submitted"],
    status: ["Payment unlinked", "$80 open"],
    action: "Apply $610 payment",
    chat: {
      team: "Warranty desk",
      ask: "Did the manufacturer pay C9?",
      reply: "I found a $610 payment on line 14.",
      confirmed: "Applied $610 to C9. I’ll check the $80 difference.",
    },
    captions: [
      ["Accounting", "Compare the amount applied to the warranty claim with the amount submitted."],
      ["Warranty", "Match the payment by claim ID and flag the shortfall for follow-up."],
      ["Service", "Share the payment detail with the repair order so the team can trace the difference."],
    ],
    question: "How much is still open on claim C9?",
    description: "Check the payment against the claim ID so the $80 difference stays with the right repair.",
    tabs: [
      ["Check the claim", "Look up the amount submitted for repair 77.", "Ask"],
      ["Trace the repair", "Confirm the repair order and claim ID.", "Claim"],
      ["Match the payment", "Find claim C9 on the manufacturer’s statement.", "Match"],
      ["Review the balance", "Send the remaining amount to the warranty desk.", "Balance"],
    ],
    answer: ["The $690 claim has no payment linked.", "Line 14 shows a $610 payment. Check the claim ID before applying it to repair 77."],
    resolved: ["The payment is $80 short.", "The manufacturer paid $610 against the $690 claim. The warranty desk can now check the reason for the difference."],
    proof: { title: "Warranty claim", fields: [["Repair order", "77"], ["Claim ID", "C9"], ["Submitted", "$690"]] },
    document: { title: "Payment statement", file: "Payment_W2.pdf", fields: [["Line 14", "Claim C9"], ["Amount paid", "$610"]] },
    result: {
      title: "Claim balance",
      rows: [["Submitted", "$690"], ["Applied", "$0", "$610"], ["Still open", "$690", "$80"]],
      appLabel: "Review warranty claims", guide: "Follow up on warranty claims",
    },
  },
  port: {
    title: "The customer signed for delivery. Did that cover unloading?",
    intro: "Dispatch has a signed delivery record for load 608. The driver sent a separate receipt for $200.",
    record: "Load 608",
    report: { title: "Daily financials", label: "Draft invoices", unit: "usd", initial: 42680, increase: 200 },
    checks: ["Rate confirmed", "Delivery signed"],
    status: ["$200 on hold", "Needs review"],
    action: "Add $200 to draft",
    chat: {
      team: "Dispatch & billing",
      ask: "Can we bill the unloading fee on 608?",
      reply: "The driver just sent the receipt.",
      confirmed: "I matched the receipt to 608. Can you check the agreement?",
    },
    captions: [
      ["Finance", "See how the unloading fee changes the day’s draft total."],
      ["Billing", "Check the agreement and prior invoices before sending the bill."],
      ["Dispatch", "Send the receipt to billing with the load number and the reason for the charge."],
    ],
    question: "What belongs on the draft for load 608?",
    description: "Match the $200 unloading receipt to bring the draft invoice from $2,400 to $2,600.",
    tabs: [
      ["Ask across systems", "Check a shipment against dispatch and accounting records.", "Ask"],
      ["Trace the answer", "See who signed for the delivery and when.", "Proof"],
      ["Verify the unloading fee", "Match a receipt from the driver to the right load.", "Match"],
      ["Review the draft", "Check the customer agreement and look for an earlier charge.", "Draft"],
    ],
    answer: ["The draft covers $2,400 in freight.", "The signature confirms delivery. Match the driver’s receipt to load 608 before adding the $200 unloading fee."],
    resolved: ["The draft now includes $2,600.", "The receipt accounts for the unloading fee. Billing still needs to check the customer agreement and confirm the fee hasn’t already been charged."],
    proof: { title: "Proof of delivery", route: ["Oakland, CA", "Reno, NV"], fields: [["Dispatch record", "Load 608"], ["Delivered", "Friday, 9:42 AM"], ["Received by", "A. Rivera"]] },
    document: { title: "Unloading receipt", file: "Receipt_608.pdf", fields: [["Load reference", "608"], ["Unloading fee", "$200"]] },
    result: {
      title: "Draft invoice",
      rows: [["Freight", "$2,400"], ["Unloading", "On hold", "$200"], ["Draft total", "$2,400", "$2,600"], ["Next check", "Receipt", "Terms and prior bills"]],
      appLabel: "Explore Shipper Billing", guide: "Report unbilled loads",
    },
  },
};

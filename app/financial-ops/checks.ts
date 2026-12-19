import type { FinanceGuide } from "@/lib/finance-guides";
import type { references } from "@/app/evidence/references";

type Review = {
  answer: string;
  record: string;
  amounts: [string, string][];
  conclusion: string;
  reviewer: string;
  steps: [string, string][];
  change: string;
  revised: string;
  reference: keyof typeof references;
  next: FinanceGuide;
};

export const checks: Record<FinanceGuide, Review> = {
  "accounts-payable": {
    answer: "Match the supplier and invoice to the approved order, then match the billed quantity to accepted receipts. Ask the buyer to explain any remaining price difference before approving payment.",
    record: "Carrier invoice 4188",
    amounts: [["Agreed rate", "$2,200"], ["Invoice total", "$2,350"], ["Above agreed rate", "$150"]],
    conclusion: "The extra $150 needs supporting terms. A delivery receipt establishes delivery but cannot establish the agreed price for an extra stop.",
    reviewer: "Accounts payable lead",
    steps: [
      ["Confirm the obligation", "Find the signed rate or order in effect on the service date. Match the vendor, currency, invoice number and load or order reference."],
      ["Check what arrived", "Link each billed line to the receipt or service record. For a partial delivery, exclude quantities already applied to earlier invoices."],
      ["Route the difference", "Compare the price and extra charges separately. Send the buyer the original terms and each unsupported line. Record the reviewer’s decision before anyone releases funds."],
    ],
    change: "The buyer finds a signed $100 stop fee",
    revised: "The buyer should keep $50 open. The signed fee raises the supported amount to $2,300 against the $2,350 invoice. Attach the signed change.",
    reference: "match", next: "duplicate-invoices",
  },
  "duplicate-invoices": {
    answer: "Check the vendor’s identity and invoice number against both posted bills and pending approvals. Compare the currency, amount, date and order reference before treating the second document as a duplicate.",
    record: "Vendor bill 1098",
    amounts: [["Emailed copy", "$420"], ["Existing bill", "$420"], ["New amount to enter", "$0"]],
    conclusion: "Enter $0 for the duplicate copy of bill 1098. Hold the second copy and leave one $420 bill in the queue while a reviewer confirms the match.",
    reviewer: "Accounts payable specialist",
    steps: [
      ["Search across channels", "Check both the invoice mailbox and the ledger. Search number variants with and without prefixes or spaces. Keep the original document number visible."],
      ["Verify the match", "Compare the service period and order lines. Equal amounts can belong to separate monthly bills. Different vendors can reuse the same invoice number."],
      ["Preserve the original", "Link the copy to the existing bill and record the reason for the hold. If both bills were paid, route the payment references for recovery review."],
    ],
    change: "The second file says corrected invoice for $450",
    revised: "Investigate the $30 increase against the supplier’s revision. Check whether the original was paid or reversed before approving any change. Keep the two versions linked.",
    reference: "dupe", next: "accounts-payable",
  },
  collections: {
    answer: "Compare each promised payment date with the latest open invoice balance. Check unapplied cash, credits and disputes before asking a customer to pay again.",
    record: "Atlas · Invoice 901",
    amounts: [["Promised by Friday", "$4,600"], ["Applied by Monday", "$0"], ["Still open", "$4,600"]],
    conclusion: "Monday’s ledger still shows the full $4,600. Check for deposits awaiting allocation before a collector reviews a reminder.",
    reviewer: "Collections lead",
    steps: [
      ["Locate the promise", "Save the dated message with the invoice number, amount, currency and promised payment date. A general promise to pay may cover several invoices."],
      ["Refresh the balance", "Check receipts through the same cutoff as the bank feed. Match credits to invoice 901 and check whether a dispute or payment arrangement is active."],
      ["Decide on contact", "If cash is unallocated, ask the cash application team to resolve it first. Otherwise prepare a draft with the current balance and invoice. Leave sending to the authorized collector."],
    ],
    change: "A $1,600 payment is applied to invoice 901",
    revised: "Invoice 901 has $3,000 left to collect after the partial payment. Update the draft to acknowledge the partial payment and check whether Atlas promised a different date for the remainder.",
    reference: "aging", next: "bank-reconciliation",
  },
  "bank-reconciliation": {
    answer: "Trace the payout ID to the processor’s settlement report. Subtract documented fees and refunds from the related gross sales, include other signed adjustments and compare the resulting net payout with the bank deposit.",
    record: "Single-sale settlement",
    amounts: [["Gross sale", "$1,000"], ["Processor fee", "−$30"], ["Bank deposit", "$970"]],
    conclusion: "The $30 fee explains the entire difference. The expected payout and the posted deposit both equal $970, leaving $0 unexplained.",
    reviewer: "Reconciliation accountant",
    steps: [
      ["Identify the transfer", "Match the bank reference, currency and posting date to the processor payout. Check whether it covers a single sale or a batch."],
      ["Rebuild the net amount", "Reconcile the underlying transactions, including refunds, chargebacks and reserve movements. Keep processor fees separate from customer payments."],
      ["Explain the remainder", "Check pending transfers and cutoff differences before proposing an adjustment. Retain the settlement report and bank reference with the reconciliation."],
    ],
    change: "The same payout shows a deposit of $960",
    revised: "The unexplained difference is $10. Compare the $970 settlement with the $960 bank deposit. Look for a separate adjustment or transfer before recording another fee or contacting the customer.",
    reference: "payout", next: "month-end-close",
  },
  "month-end-close": {
    answer: "A dealership group can find close items that still need the controller’s sign-off by checking the approval status for each store. A missing approval or unresolved reconciliation can delay close under the team’s policy. Reconcile the records at one cutoff and assign an owner to each unresolved item.",
    record: "Controller’s review queue",
    amounts: [["Assigned checks", "12"], ["Completed checks", "9"], ["Awaiting review", "3"]],
    conclusion: "Three checks remain. Review each dependency separately. Adding a disputed bill, an open receivable and a bank difference together would obscure which balance needs correction.",
    reviewer: "Controller",
    steps: [
      ["Freeze the comparison", "Record the entity, period, currency and time of the last successful import. Tie the payable and receivable totals to the ledger for that same date."],
      ["Trace open items", "Have accounts payable verify the disputed charge, collections confirm the invoice balance and treasury match the bank payout. Save the source reference and owner with each item."],
      ["Record the decision", "Distinguish an explained timing difference from a missing entry. Follow the controller’s documented approval policy for any deferral or adjustment and retain the sign-off."],
    ],
    change: "Treasury verifies the $30 processor fee",
    revised: "Two remain open after treasury verifies the fee. Accounts payable and collections each have one review to complete. The controller still needs the decisions on those items before clearing the review queue.",
    reference: "close", next: "collections",
  },
};

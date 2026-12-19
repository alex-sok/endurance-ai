import type { Topic } from "@/lib/industry-pages";

type Check = { question: string; method: string; decision: string };
type Subject = Topic["slug"] | "commission-reconciliation";

const checks: Partial<Record<Subject, Check>> = {
  "commission-reconciliation": {
    question: "How can a freight broker avoid paying a sales rep twice for the same shipment?",
    method: "Before payroll, match each shipment and rep to the deal in effect at the time. Add up payments and adjustments across all closed weeks. Two brokers can share a load, so the shipment number alone can flag a legitimate split.",
    decision: "If the same rep appears twice with identical amounts, Margins blocks the repeat. If a carrier bill changed, review the difference against what the rep already earned before paying an adjustment.",
  },
  "supplier-invoice-matching": {
    question: "What if a machine shop gets a supplier bill for parts that haven’t arrived?",
    method: "Check the packing slips and posted receipts for that purchase order line. If a supplier bills the shop for 100 parts and only 70 arrived, flag the other 30 for receiving to check.",
    decision: "Look for a second delivery or a receipt waiting to be posted. Keep the disputed quantity separate until the shop confirms what arrived and the buyer checks the agreed terms.",
  },
  "production-shortages": {
    question: "Which customer orders could ship late because components are missing?",
    method: "A plant manager can trace each missing component from the parts list to the scheduled production runs, then match those runs to open customer orders. Check which orders already have stock reserved.",
    decision: "For the rest, compare the next confirmed arrival plus assembly time with each promised ship date. If the parts supplier has yet to confirm a date, mark the order at risk and ask the planner before promising a new date.",
  },
  "capital-draw-review": {
    question: "Does the builder’s request for money match the work completed on the property?",
    method: "Ask the builder for the pay application and the latest signed progress report. Check each requested amount against the work certified as complete for that property and budget line.",
    decision: "A builder may request money for materials stored off site. List that amount separately and check the contract and supporting records before including it in the draw. Use the same cutoff for completed work and prior payments.",
  },
  "deal-funding-follow-up": {
    question: "Which cars went home with buyers while the dealership is still waiting for the bank to pay?",
    method: "Start with the dealership’s delivery log. Match each car by deal number and VIN to the lender’s funding notice and the deposit posted by accounting. List delivered cars with no matching payment, oldest first.",
    decision: "If the bank is waiting for a buyer’s signature, send the missing item to the finance manager. If the bank already paid, ask accounting to trace the deposit before calling the buyer again.",
  },
  "unbilled-design-work": {
    question: "Which design hours never made it onto a client invoice?",
    method: "Match the design team’s approved hours to invoice detail by client, project, phase and work date. Check drafts and earlier invoices before adding any hours to the list.",
    decision: "Separate design work included in a fixed fee from hourly work the client authorized. Ask the project lead to explain hours left off the invoice and record whether to bill, defer or write them off.",
  },
  "field-ticket-billing": {
    question: "Did every signed daily work slip make it onto an oilfield contractor’s invoice?",
    method: "Compare the crew’s daily log with the signed work slips for each job. Match each slip number to a posted invoice line, including tickets rolled into a weekly bill.",
    decision: "Give the billing team a list of signed slips that have yet to be invoiced. If an oilfield crew replaced a slip, keep the original reference with the correction so the contractor bills the work once.",
  },
  "vendor-visit-verification": {
    question: "How can a property manager check whether the cleaning company showed up before paying the bill?",
    method: "Match each cleaning date on the bill to a signed site log or completed work order for the property. Check the company, building and visit time. A cleaning schedule alone only shows when the crew was expected.",
    decision: "If the company billed for two visits, check whether the crew actually signed in twice or cleaned two floors in one visit. Ask the site manager for the missing record before paying a disputed visit charge.",
  },
  "golf-outing-billing": {
    question: "Does a corporate golf tournament bill match who actually played?",
    method: "Reconcile the club’s tournament sign-in sheet with the starter’s record of players who went out. Separate guests who only attended dinner from those who played golf.",
    decision: "For example, if 72 golfers booked and 68 played, check whether the corporate agreement guarantees 72 places. The club can then reconcile the bill for golf, carts and meals before subtracting the deposit.",
  },
  "advisory-fee-exceptions": {
    question: "How can an RIA check whether clients were charged the agreed fees?",
    method: "For each client, trace the effective date, fee schedule and exclusions in the signed advisory agreement to the billing worksheet for that period. Compare the recalculated fee with the amount actually charged on the statement.",
    decision: "If a client signed an amendment, check which terms applied on the billing date. Give the reviewer both versions and the statement. The fictional threshold in this example helps prioritize review.",
  },
  "delivery-payout-checks": {
    question: "Why is the restaurant’s bank deposit from a delivery app short?",
    method: "Start with the delivery app’s settlement ID. Compare the restaurant’s order total with the payout after fees, refunds and credits. Match that net amount to the bank deposit, allowing for a batch that settled on a different day.",
    decision: "If the deposit is still short, list the orders with unexplained deductions. Check whether the delivery app already included each refund before subtracting it again.",
  },
  "daypart-labor-review": {
    question: "Are we overstaffing our restaurants at lunch?",
    method: "Compare scheduled hours, clocked hours, orders and sales for the same lunch period at each restaurant. The cutoff for splitting time clock records between lunch and dinner is the daypart boundary. Apply it to sales too.",
    decision: "A slow lunch can raise labor cost as a share of sales even when staffing stays flat. Before changing a shift, check whether extra hours coincided with long waits, catering orders or training. The numbers alone cannot establish overstaffing.",
  },
  "billing-lockup-review": {
    question: "How do we find time our lawyers logged months ago that clients still haven’t been billed for?",
    method: "Sort approved time entries by work date and match them to issued bills by client, matter and entry ID. Look for time still in a draft, on hold or missing from the billing run.",
    decision: "Give each lawyer the oldest unmatched entries and their status. If a bill already went out to the client, track it with unpaid invoices so the same time never goes out twice.",
  },
};

export function PracticalCheck({ subject }: { subject: Subject }) {
  const check = checks[subject];
  if (!check) return null;
  return <section className="wrap chapter ledger" id="practical-check">
    <div><p className="eyebrow">At work</p><h2>{check.question}</h2></div>
    <div className="ledger-text"><p>{check.method}</p><p>{check.decision}</p></div>
  </section>;
}

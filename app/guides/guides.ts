import type { publicPages } from "@/lib/seo";

type Guide = {
  path: Extract<keyof typeof publicPages, `/guides/${string}`>;
  product: "/" | "/margins";
  desk: string;
  illustration: string;
  headline: string;
  answer: string;
  sample: { title: string; rows: [string, string][]; result: string };
  task: string;
  steps: [string, string, { href: keyof typeof publicPages; label: string }?][];
  question: string;
  explanation: string;
  evidence: string;
  sources: [string, string][];
  pilot: string;
  invitation: string;
};

export const guides: Guide[] = [
  {
    path: "/guides/mcleod-order-entry",
    product: "/",
    desk: "Dispatch",
    illustration: "truck",
    headline: "McLeod order entry automation from Microsoft Teams",
    answer: "At one brokerage, a dispatcher can enter an order in McLeod from a load sheet shared in Microsoft Teams. brainOS checks the last trip in McLeod and applies the customer’s rules. The dispatcher reviews the draft in Teams. After approval, the McLeod write tool requires a separate confirmation call. It cannot independently verify human approval.",
    sample: {
      title: "Pickup appointment",
      rows: [
        ["Previous order", "8:00 a.m."],
        ["New load sheet", "10:30 a.m."],
        ["Teams draft", "10:30 a.m."],
        ["Before approval", "No new order"],
        ["After approval", "Verify 10:30 a.m."],
      ],
      result: "Check the new time before confirming",
    },
    task: "What should dispatch check?",
    steps: [
      ["Identify the shipment", "Compare the customer, reference number and stops with open orders in the transportation management system (TMS). If the reference already exists, check whether the email changes that order."],
      ["Compare the new sheet with the last trip", "Check the dates, appointment windows, equipment and rate. In the sample, the last pickup was at 8:00 a.m. The new sheet says 10:30 a.m. Check the local time and the facility’s instructions before accepting the change."],
      ["Verify the saved order", "After approval, open the new order in McLeod. Check its number, stops and times against the draft. If a connection drops during confirmation, look for the saved record before trying again."],
    ],
    question: "Can a draft change the TMS by itself?",
    explanation: "No. In this deployment, the first request produces a preview. brainOS is instructed to wait for approval. To save the order, the McLeod connector requires a separate confirmation call. The tool can verify the call. It cannot independently verify who approved the change.",
    evidence: "At one brokerage, five people created 94 orders with brainOS between September 21 and 11:09 a.m. Eastern on September 25, 2026. The team later voided nine. The published counts alone cannot tell us why those orders were voided.",
    sources: [
      ["McLeod integration and permissions", "/brain-os/technical#tools"],
      ["How confirmation works", "/brain-os/technical#guard"],
      ["What the controls cover", "/brain-os/technical#limits"],
      ["Dispatch activity and voids", "/brain-os/use-cases#order-counts"],
    ],
    pilot: "Test a familiar lane",
    invitation: "Choose a repeat lane, one changed appointment and one order already on file. In a read-only test, a dispatcher should verify the new appointment and stop the duplicate order.",
  },
  {
    path: "/guides/unbilled-loads",
    product: "/",
    desk: "Billing",
    illustration: "depot",
    headline: "Delivered but unbilled loads checklist",
    answer: "Export all delivered loads from your transportation management system (TMS), including loads with a bill date. Match each charge to invoices, credits and open drafts by provider, customer and load. Review unmatched charges against the agreement and delivery paperwork.",
    sample: {
      title: "Load 608",
      rows: [
        ["Oakland to Reno", "$2,400"],
        ["Proof of delivery", "Signed"],
        ["Unloading fee", "$200 on hold"],
        ["Ready for review", "$2,400"],
      ],
      result: "See the three billing checks",
    },
    task: "Build the morning billing list",
    steps: [
      ["Check for an existing invoice", "Match the load number and customer reference to the accounting ledger. An invoice can exist even when the TMS has a blank bill date. Resolve that discrepancy before drafting another invoice."],
      ["Separate the missing paperwork", "At one brokerage, brainOS flags missing proof of delivery. If the customer requires signed proof of delivery (POD), check that the document names the right shipment and receiver. Send the carrier the load number and ask for the missing signature or page.",
        { href: "/workflows/proof-of-delivery", label: "Find loads missing proof of delivery" }],
      ["Verify lumper receipts", "Match each unloading receipt to the facility, date, load and amount. Check the customer’s terms before adding a fee. Reconcile the carrier’s bill separately.",
        { href: "/workflows/carrier-invoice-audit", label: "Audit the carrier invoice against the signed rate" }],
    ],
    question: "Can the freight charge go out before the receipt arrives?",
    explanation: "It depends on the customer’s billing rules. In the sample, a signed POD clears the $2,400 base charge. If the receipt belongs to a different load, keep the $200 fee on hold. Once the reference and amount match, billing can review a $2,600 draft. A customer that requires a single complete invoice would wait for both documents.",
    evidence: "At one brokerage, brainOS prepares a morning list of delivered loads with no bill date, flags missing proof of delivery and identifies the carrier to contact. Load 608 illustrates the document check with sample amounts.",
    sources: [
      ["Morning billing workflow at one brokerage", "/brain-os/use-cases#before-after"],
      ["Try the receipt check on load 608", "/use-cases/freight-brokerage"],
    ],
    pilot: "Compare one morning’s records",
    invitation: "Run a read-only list beside the billing team’s own report. Count missed loads, invoices already on file and missing receipts. Ask billing to resolve each difference before using the new list.",
  },
  {
    path: "/guides/freight-commission-audit",
    product: "/margins",
    desk: "Commissions",
    illustration: "core",
    headline: "Freight broker commission spreadsheet for Excel",
    answer: "In Excel, multiply the eligible margin by the broker’s percentage, add approved adjustments and subtract prior payments for that load, broker and deal. Download the workbook to check split commissions, repeated loads and rebills across weeks.",
    sample: {
      title: "Weekly statement",
      rows: [
        ["Eligible margin", "$8,000"],
        ["Broker share", "15%"],
        ["Adjustment", "−$50"],
        ["Commission due", "$1,150"],
      ],
      result: "Check the adjustment against the load",
    },
    task: "Rebuild a statement from the loads",
    steps: [
      ["Verify the payee and the week", "Match the load identifier and agent code to the broker on the statement. Look up the deal that applied in the original week. A newer rate can change the result when you rerun an old file."],
      ["Recalculate the split", "In this sample, 15% of $8,000 in eligible margin gives the broker $1,200. Subtract the approved $50 adjustment to reach $1,150. Keep the reason and approval with the adjustment so the broker can check it."],
      ["Compare prior runs", "Look up the load across earlier files and check every payee and rule. Two brokers can legitimately share a load. Investigate a repeated payment for the same broker under the same rule."],
    ],
    question: "Is a second bill a duplicate or a correction?",
    explanation: "Compare the original and revised charges, carrier cost and prior payout. Margins blocks duplicate loads before payment and sends a rebilled load with changed amounts for review. A correction should show the difference owed and the reason for it, while preserving the original statement.",
    evidence: "One brokerage used Margins to price 24,299 loads across 20 closed weekly pay runs from March 29 through August 16, 2026. It stopped 20 duplicate loads before payment, with about $5,491 in potential duplicate payments. The $1,150 statement above is a worked example.",
    sources: [
      ["Pay runs and source figures", "/margins/proof#ledger"],
      ["How to count a shared load", "/margins/proof#counting"],
      ["Duplicate loads and exceptions", "/margins/proof#catches"],
      ["How 20 duplicate loads translate to 8.23 per 10,000", "/research/freight-operations#payroll"],
      ["How the Margins pilot works", "/margins#pilot"],
    ],
    pilot: "Reconcile a closed week",
    invitation: "Pick a week that includes a shared load, a rebill and an adjustment. Run the calculation alongside the original statements. Match totals by broker and trace each difference to a load and a rule.",
  },
];

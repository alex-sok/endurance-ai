// Shared between metadata, the finance directory and the static article routes.
export const financeIndex = {
  "accounts-payable": {
    label: "Accounts payable", title: "How do you check a supplier invoice before paying it?",
    description: "Match the invoice to the order and receipt. Trace a $150 price difference to the signed terms and see how an approved extra charge changes the review.",
  },
  "duplicate-invoices": {
    label: "Duplicate invoices", title: "Has this vendor bill already been entered?",
    description: "Check the supplier, invoice number, currency and amount against existing bills. Distinguish a second copy from a legitimate corrected invoice.",
  },
  collections: {
    label: "Collections", title: "Who missed a promised payment?",
    description: "Match a promise to the open invoice, payments and credits. Check a partial receipt before drafting a customer reminder for the remaining balance.",
  },
  "bank-reconciliation": {
    label: "Bank reconciliation", title: "Why is the bank deposit smaller than the sale?",
    description: "Reconcile a gross sale to a processor payout and bank deposit. Separate a documented fee from a real shortfall using a settlement reference.",
  },
  "month-end-close": {
    label: "Month-end close", title: "What is still holding up the month-end close?",
    description: "Review outstanding bills, receivables and deposits at a common cutoff. Assign each unresolved difference and keep the supporting evidence with the decision.",
  },
} as const;

export type FinanceGuide = keyof typeof financeIndex;
export type FinancePath = `/financial-ops/${FinanceGuide}`;
export const financeGuides = Object.keys(financeIndex) as FinanceGuide[];
export const financePath = (slug: FinanceGuide): FinancePath => `/financial-ops/${slug}`;
export const financePages = Object.fromEntries(financeGuides.map(slug => {
  const { label, description } = financeIndex[slug];
  return [financePath(slug), { title: label + " review guide | Endurance Financial Ops", description, type: "article" }];
})) as Record<FinancePath, { title: string; description: string; type: "article" }>;

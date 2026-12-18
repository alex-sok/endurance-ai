import { BRAIN_BANDS } from "@/components/landing/brain-pricing-content";
import { BANDS, PRICE } from "@/components/margins/pricing-content";
import { GuideLink } from "@/app/guides/guide-link";

export const choices = [
  {
    name: "Brain", path: "/brain", task: "Find a customer’s written instructions and open the source document.",
    price: BRAIN_BANDS[0].monthly + " a month", terms: BRAIN_BANDS[0].range + " people. No setup fee. Headcount at signature sets the rate for twelve months.", pricing: "/brain/pricing",
    buyer: "Teams looking up company knowledge", question: "What did the customer agree to?",
    start: "Choose a folder and a team. Check a signed agreement against a later amendment. Require the answer to point to the right version and test a user who should have no access.",
    limit: "A company knowledge subscription cannot write dispatch orders. Updating a TMS order requires a separately scoped Brain OS workflow.",
    proof: "/brain/pricing", link: "Review Brain plans by number of people",
  },
  {
    name: "Brain OS", path: "/", task: "Draft an order in McLeod or find delivery paperwork before billing.",
    price: "Custom quote", terms: "Based on usage and integrations. Workflow apps and onboarding are separate.", pricing: "/book",
    buyer: "Operations teams coordinating work across systems", question: "Can dispatch change the pickup time?",
    start: "Pick a closed order, establish read access and name the dispatcher who can approve a change. Compare the proposed update with the saved record. Confirm supported actions on the specific system.",
    limit: "At one brokerage the McLeod connector requires a separate confirmation call. The assistant is instructed to wait for approval. Check how your own connector enforces approvals.",
    proof: "/integrations/mcleod", link: "See the McLeod review process",
  },
  {
    name: "Financial Ops", path: "/financial-ops", task: "Use Brain OS to reconcile invoices, payments and bank settlements with the existing ledger.",
    price: "Request a quote", terms: "Confirm finance workflows, ERP connections, permissions and onboarding in writing.", pricing: "/book",
    buyer: "Controllers, accounts payable and receivables teams", question: "Why does the deposit differ from the sale?",
    start: "Bring one closed settlement. Match the ledger, processor report and bank reference at the same cutoff. Ask the reviewer to distinguish fees from unexplained differences.",
    limit: "Financial Ops applies Brain OS to finance work. Confirm the read, draft and posting permissions for your ERP. The example systems illustrate possible connections.",
    proof: "/financial-ops/bank-reconciliation", link: "Follow a $1,000 sale to a $970 deposit",
  },
  {
    name: "Margins", path: "/margins", task: "Calculate broker commissions, catch duplicate loads and trace each payout back to the original load.",
    price: BANDS[0].monthly + " a month", terms: BANDS[0].range + " weekly payees. Add the " + PRICE.implementation + " implementation fee. Confirm each credit in the written quote.", pricing: "/margins/pricing",
    buyer: "Freight brokerages running commissions", question: "Was the same load paid twice?",
    start: "Compare one closed week with the original statements, TMS records and pay rules. The free pilot uses a parallel pay run over two to three days. Verify corrections with the payroll owner.",
    limit: "A split between two earners can be valid. Check the load, earner and rule against earlier runs before counting a duplicate. Keep payment authorization in your existing process.",
    proof: "/margins/proof", link: "Review the commission audit",
  },
] as const;

export function ComparisonTable() {
  return <table aria-label="Endurance product comparison">
    <thead><tr><th scope="col">Product</th><th scope="col">What your team can do</th><th scope="col">Monthly pricing</th></tr></thead>
    <tbody>{choices.map(item => <tr key={item.name}>
      <th scope="row"><GuideLink href={item.path}>{item.name}</GuideLink></th>
      <td>{item.task}</td>
      <td><GuideLink href={item.pricing}>{item.price}</GuideLink><span>{item.terms}</span></td>
    </tr>)}</tbody>
  </table>;
}

import type { MeetingFocus } from "@/app/book/review-plan";
import { BANDS, PRICE } from "@/components/margins/pricing-content";
import { GuideLink } from "@/app/guides/guide-link";

export const choices = [
  {
    name: "brainOS", path: "/brain-os", task: "Find a customer’s instructions, check the source and use them to draft an order in McLeod or find delivery paperwork before billing.",
    price: "Custom quote", terms: "Based on usage and integrations. Workflow apps and onboarding are separate.", pricing: "/book",
    buyer: "Operations teams coordinating work across systems", question: "Can dispatch change the pickup time?",
    start: "Start with a closed order and the customer’s written instructions. Check that the answer cites the right version and respects access permissions. Name the dispatcher who can approve a change. Compare the proposed update with the saved record. Confirm supported actions on the specific system.",
    limit: "At one brokerage the McLeod connector requires a separate confirmation call. The assistant is instructed to wait for approval. Check how your own connector enforces approvals.",
    proof: "/integrations/mcleod", link: "See the McLeod review process",
  },
  {
    name: "Financial Ops", path: "/financial-ops", task: "Use brainOS to reconcile invoices, payments and bank settlements with the existing ledger.",
    price: "Request a quote", terms: "Confirm finance workflows, ERP connections, permissions and onboarding in writing.", pricing: "/book",
    buyer: "Controllers, accounts payable and receivables teams", question: "Why does the deposit differ from the sale?",
    start: "Bring one closed settlement. Match the ledger, processor report and bank reference at the same cutoff. Ask the reviewer to distinguish fees from unexplained differences.",
    limit: "Financial Ops applies brainOS to finance work. Confirm the read, draft and posting permissions for your ERP. The example systems illustrate possible connections.",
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
  {
    name: "Endurance CRM", path: "/crm", task: "Review suggested deal updates from email and call notes, edit follow-up drafts, and ask Rocky which deals have gone quiet.",
    price: "Ask about access", terms: "Tell us how your sales team tracks deals and where customer conversations happen.", pricing: "/book",
    buyer: "Sales teams managing accounts and deals", question: "What did we promise on the last call?",
    start: "Compare the suggested next step with the customer’s words. Accept or dismiss the change, then review the draft reply.",
    limit: "A request for pricing can move a conversation forward without changing the deal stage. Your team decides which updates to accept and what to send.",
    proof: "/crm#example", link: "Review a sales follow-up",
  },
  {
    name: "Looking Glass", path: "/looking-glass", task: "Use an outer-loop IDE to track coding agents across repos, plan with Scout, and review pull requests and handoffs.",
    price: "Ask about access", terms: "Tell us which repos and coding agents your team uses.", pricing: "/book",
    buyer: "Engineering teams working with coding agents", question: "Did CI test the commit your agent finished?",
    start: "Open a handoff from your shift brief. Compare the local branch with the linked pull request. If a teammate has unpushed commits, ask them to push the changes and check the new CI results.",
    limit: "Accepting a handoff records the reviewer’s decision. Your team still controls when to merge and deploy the change.",
    proof: "/looking-glass#example", link: "Review an agent handoff",
  },
] as const;

export function ComparisonTable({ quotes = [] }: { quotes?: MeetingFocus[] }) {
  return <table aria-label="Endurance product comparison">
    <thead><tr><th scope="col">Product</th><th scope="col">What your team can do</th><th scope="col">Monthly pricing</th></tr></thead>
    <tbody>{choices.map(item => <tr key={item.name}>
      <th scope="row"><GuideLink href={item.path}>{item.name}</GuideLink></th>
      <td>{item.task}</td>
      <td>
        <GuideLink href={quotes.find(q => q.workflow === item.name + " quote")?.href ?? item.pricing} data-workflow={item.name} aria-label={item.price + " for " + item.name}>
          {item.price}
        </GuideLink>
        <span>{item.terms}</span>
      </td>
    </tr>)}</tbody>
  </table>;
}

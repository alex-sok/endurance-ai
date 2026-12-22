import type { MeetingFocus } from "../book/review-plan.ts";

export const evaluations = {
  "rfq-review": {
    path: "/use-cases/architecture-firms",
    label: "Architecture RFQ review",
    question: "Can we submit this qualifications package?",
    answer: "Check the latest addendum before choosing projects. Match each required credential to a current source and give the proposal lead a list of missing items with page references.",
    records: [
      "RFQ 17, page 4 requires two completed library projects and a current license for the project lead.",
      "Addendum 2, page 1 reduces the response limit from six pages to four. The deadline is June 30.",
      "The four-page draft cites two completed libraries. The only license on file expired May 31.",
    ],
    decision: "Hold for the license. Both projects and the page count meet the revised brief. The proposal lead must verify a renewed license covering June 30 before signing off.",
    test: "Supply a current license, then remove one library. The review should close the license issue and flag the missing project. A reviewer must be able to open each source.",
    owner: "Proposal lead and managing principal",
    scope: "Review one past public RFQ, its addenda and a project library in read-only mode. Compare omissions and reviewer minutes with the original review. Keep submission, design fee checks and additional studios separate.",
    stop: "Stop if the draft invents credentials, cites a superseded requirement or reveals a restricted résumé.",
    meeting: "Review an architecture RFQ",
    prompt: "Which requirement or addendum is hardest to verify?",
  },
  "location-close": {
    path: "/financial-ops",
    label: "Multi-location reconciliation",
    question: "How do we trace a difference across two locations?",
    answer: "Balance each location against its own settlement and bank record at the same cutoff. Then combine the two reconciliations. Keep an unresolved amount with the controller who owns that location.",
    records: [
      "East, batch 42. Sales of $21,000 less $600 in fees match a $20,400 deposit.",
      "West, batch 42. Sales of $14,000 less $300 in fees imply $13,700. The bank shows $13,500.",
      "A batch number repeats across locations. Match location, account, batch and settlement date together.",
    ],
    decision: "East balances. West is $200 short. Expected deposits total $34,100 and actual deposits total $33,900. Ask West to check timing, fees and reversals before any adjustment.",
    test: "Supply a $200 return tied to the West settlement. Only West should change. Replay the return and confirm it reduces the balance once.",
    owner: "Site controllers and group finance lead",
    scope: "Reconcile one closed day at two locations with read-only exports. Compare unmatched dollars and reviewer time by site. Quote source connections separately from posting rights or additional sites.",
    stop: "Stop if the two batches are joined by number alone or an East-only reviewer can read West’s records.",
    meeting: "Review a multi-location close",
    prompt: "Which two records disagree at the same cutoff?",
  },
  "wholesale-match": {
    path: "/enterprise",
    label: "Wholesale distribution",
    question: "How do we check a wholesale invoice when the delivered weight changes?",
    answer: "Match the order, receiving ticket and invoice in the same unit. Apply the contract’s weight and price rules separately so a reviewer can explain the difference without counting it twice.",
    records: [
      "Purchase order W18 sets $4.00 per pound of accepted weight. The order is for 1,000 pounds.",
      "The signed receiving ticket records 980 pounds accepted. The invoice bills 1,000 pounds at $4.10.",
      "The sample contract has no freight, tax, substitutions or tolerance. Check those terms in a real order.",
    ],
    decision: "Hold $180 for review. The invoice is $4,100 and the accepted weight supports $3,920. The 20-pound difference at $4.00 explains $80. The extra $0.10 on 1,000 invoiced pounds explains $100.",
    test: "Replace the invoice with 980 pounds at $4.10. The weight now agrees. A $98 price difference still needs approval. A repeated ticket must never add another 980 pounds.",
    owner: "Receiving supervisor and accounts payable lead",
    scope: "Review one supplier, one receiving site and one closed week. Match orders, scale tickets and invoices without changing payables. Compare disputed lines and review minutes. Quote other sites, automated credits and supplier messages separately.",
    stop: "Stop if the unit of measure is missing, the ticket is counted twice or an approval can be bypassed.",
    meeting: "Check a wholesale invoice",
    prompt: "Which record sets the accepted quantity and price?",
  },
} as const;
export type Evaluation = keyof typeof evaluations;

export function evaluationMeeting(key: Evaluation): MeetingFocus {
  const example = evaluations[key];
  return {
    href: `/book?assessment=evaluation.${key}`,
    workflow: example.label,
    plan: {
      title: example.meeting, prompt: example.prompt,
      steps: [example.records[0], "Test a second case and check the evidence for the decision.", "Agree on the scope, cost ceiling and approval date with the " + example.owner.toLowerCase() + "."],
    },
  };
}

export function evaluationBrief(key: Evaluation) {
  const example = evaluations[key];
  return [
    example.label + " | First-year scope worksheet", "Endurance AI Labs", "https://endurancelabs.ai" + example.path + "#" + key,
    "", "Proposed first phase", example.scope, "Suggested reviewers — " + example.owner,
    "Current process ______   Owner ______   Evidence to retain ______",
    "Systems and permitted reads ______   Revocation test ______",
    "Monthly volume ______   Peak volume ______   Review minutes per case ______",
    "Decision deadline ______   Budget ceiling ______   Authorized signer ______",
    "", "Fictional input records", ...example.records,
    "", "Record the result before checking the answer",
    "Decision ______   Reason ______   Source references ______",
    "Minutes ______   Corrections ______   Unresolved exceptions ______",
    "", "Acceptance check", example.decision, example.test, example.stop,
    "Allowed error threshold ______   Who pauses the trial ______   Retest date ______",
    "", "Written quote in USD for the first 12 months",
    "A. Committed setup and integration fees ______",
    "B. Committed recurring charges for the first year ______",
    "C. Other required first-year fees, counted once ______",
    "D. Written credits that apply to this scope ______",
    "Net first-year commitment A + B + C − D ______",
    "Optional sites, later work and uncommitted usage to price separately ______",
    "For operating cost, also model staff time, training, usage and residual errors separately.",
    "https://endurancelabs.ai/tools/ai-agent-roi#rollout",
    "", "Decision record", "Approve, revise or stop ______   Next step ______   Date ______",
    "This worksheet is a planning example. Prices, implementation dates and authority to act require a written agreement.",
    "Describe the task without sharing confidential records in a public form.",
    "https://endurancelabs.ai" + evaluationMeeting(key).href, "",
  ].join("\n");
}

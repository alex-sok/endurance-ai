import { DecisionDate } from "./decision-date";
import { commercialMeeting } from "../book/commercial-meetings";
import { EvaluationCase } from "./evaluation";
import Link from "next/link";
import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { timeline, returnExample } from "./timeline";
import { pageMetadata } from "@/lib/seo";
import { industries, calculatorFor, type Industry } from "@/lib/industry-reading";
import { Chapter, Copy, Reading } from "./reading";

const path = "/enterprise";
export const metadata = pageMetadata(path);
const topics = {
  cost: "Implementation cost", build: "Build or partner", rfp: "Vendor selection",
  rollout: "Rollout plan", adoption: "Adoption and return", purchasing: "Industry approvals",
  "decision-date": "Purchasing planner", implementation: "First 90 days", "wholesale-match": "Wholesale example",
};

const first: Industry[] = ["freight-brokerage", "architecture-firms", "auto-dealerships", "construction", "manufacturing"];
const ordered = [...first, ...industries.filter(item => !first.includes(item))];

export default function EnterpriseGuide() {
  return <Reading path={path} title="Buying AI for a group of companies"
    lead="Choose one task you can verify in the source system. Price it at two locations, test a difficult exception and agree on a stop rule before expanding. Download an editable scorecard, rollout plan and executive business case below."
    topics={topics} workflow="Enterprise rollout and business case"
    sources={["/pricing", "/tools/ai-agent-roi", "/trust", "/compatibility", "/pilots"]}>
    <Chapter id="cost" label="01 · Implementation cost" title="What will the first year cost across locations?"
      links={{"/tools/ai-agent-roi": "Run your cost comparison", "/pricing#quote": "Check the scope of a brainOS quote"}}>
      <Copy>Count shared setup once. Add configuration and training at each site, then a year of subscriptions, consumption, maintenance and staff time. Include review, corrections and the old system while both are running. Ask which items the quoted price includes.</Copy>
      <Copy><strong>Fictional example in US dollars.</strong> Two sites verify 1,000 invoices each per month. A shared connector costs $12,000 to set up and each site needs $3,000 of training. Monthly software costs $2,000 across both sites. Review and corrections take 60 hours at $50 an hour. Assume no other incremental fees.</Copy>
      <Copy>First-year cost is $18,000 + 12 × ($2,000 + $3,000) = $78,000. Divide by 24,000 verified invoices for $3.25 each. If a third site needs its own connector, price that separately. Endurance quotes brainOS by usage and integrations, with separate onboarding. Get the terms in writing.</Copy>
    </Chapter>
    <Chapter id="build" label="02 · Engineering decision" title="Should we build internally or use a partner?"
      links={{"/compare/brain-os-vs-in-house": "Compare brainOS with an internal build", "/compatibility": "Check integration requirements"}}>
      <Copy>Build internally when the workflow depends on private rules that change often and your team can own testing, incident response and maintenance. Consider a partner when it can demonstrate the difficult integration and commit to support, export and transition terms. Keep the current process if neither option clears your control and cost tests.</Copy>
      <Copy>Give both teams an invoice with two receipts, a duplicate and a restricted attachment. Compare time to a verified result, incorrect changes and who fixes a broken connection. Ask the internal team to price on-call coverage. Ask the partner to price a schema change and a complete exit.</Copy>
      <Copy>For a three-year comparison, add initial work, three years of operating costs and the switch-off cost. If a build costs $36,000 more up front but saves $1,200 per month, the difference takes 30 months to recover before financing or exit costs. A one-year contract alone cannot establish that result.</Copy>
    </Chapter>
    <Chapter id="rfp" label="03 · Request for proposals" title="What should an AI vendor prove in an RFP?"
      links={{"/resources/vendor-scorecard.txt": "Download the vendor scorecard (TXT)", "/pilots": "Choose a test and quote brief", "/compare": "Compare workflows by industry", "/trust": "Check approval and pause controls"}}>
      <Copy>Require a demonstration with the same fictional records for every bidder. A restricted user must learn nothing from a protected document. Replaying an invoice must leave the balance unchanged. Rejecting a draft must leave the source untouched. Record the resulting IDs and timestamps and ask someone outside the demo team to reproduce the checks.</Copy>
      <Copy>Hold any bid that fails a required control or lacks evidence. For the rest, score verified accuracy out of 40, operating cost out of 25, integration effort out of 20 and support and exit out of 15. A bidder scoring 4 out of 5 for accuracy earns 32 of those 40 points. Keep the underlying evidence beside each score.</Copy>
    </Chapter>
    <Chapter id="rollout" label="04 · Multi-company rollout" title="When should a second location go live?"
      links={{"/resources/implementation-plan.txt": "Download the implementation plan (TXT)", "/trust#recovery": "Review a failed change"}}>
      <Copy>Start with a read-only comparison at one company. Name the person who approves exceptions, the person who can halt work and the person who reconciles the source after a failure. Agree on a full operating cycle and acceptance criteria before testing.</Copy>
      <Copy>For the next company, reuse a supplier number across the two ledgers. Give a local reviewer access to one company only. Check the result, the audit log, exported rows and the denied lookup. Repeat with an amended receipt and a delayed posting. A shared software name does not guarantee the same permissions or mapping.</Copy>
      <Copy>Expand one site at a time after local sign-off. If a balance moves twice or a record crosses companies, pause processing, reconcile every affected entry and retest before resuming. Test separate controls for queued actions and external messages.</Copy>
    </Chapter>
    <Chapter id="adoption" label="05 · Executive review" title="What level of adoption justifies renewal?"
      links={{"/resources/executive-business-case.txt": "Download the executive business case (TXT)", "/research/workflow-costs": "Check four financial examples", "/tools/ai-agent-roi#review-rate": "Stress-test the review rate"}}>
      <Copy>Measure adoption as verified pilot completions divided by eligible tasks at each site. Count each task once. Track incorrect actions, unresolved exceptions, review minutes and the cost of fallback work alongside usage.</Copy>
      <Copy>In the two-site example, the old process takes 160 hours per month at $50, or $96,000 a year. At full adoption the model frees 100 hours per month and lowers annual cost by $18,000. If staff time scales with volume, each invoice shifted saves $2.50 of labor. Annual fixed costs of $42,000 require 16,800 invoices, or 70% adoption, to break even.</Copy>
      <Copy>At 60% adoption the model falls short by $6,000 in year one. Released staff time creates capacity. Count cash savings only when spending actually falls. Ask finance to verify that separately before renewing or adding a location.</Copy>
    </Chapter>
    <Chapter id="purchasing" label="06 · Industry approvals" title="What does purchasing need to approve one pilot?"
      links={Object.fromEntries(ordered.map(slug => ["/pilots/" + slug + "#approval", calculatorFor(slug).industry]))}>
      <Copy>Give the signer a written scope for one location, a spending limit and an acceptance test. Separate setup, integration and support fees from optional expansion. Ask who can stop the work if a restricted record appears or a charge repeats.</Copy>
      <Copy>Choose an industry below for a 15-business-day planning example, a test record and an editable approval brief. Set dates with your team and vendor before committing.</Copy>
      <Copy>For an evaluation tied to a specific purchase, try an <Link className="inline" href="/use-cases/architecture-firms#rfq-review">architecture RFQ review</Link>, a <Link className="inline" href="/financial-ops#location-close">two-location close</Link> or a <Link className="inline" href="#wholesale-match">wholesale invoice match</Link>. Each includes sample records and a first-year scope worksheet.</Copy>
      <Copy>Include the <Link className="inline" href="/tools/ai-agent-roi#rollout">first-year cost comparison</Link> with missed errors and a delayed rollout. Agree on which expense will actually fall and who will check it.</Copy>
    </Chapter>
    <DecisionDate context={{
      title: "Enterprise rollout", reviewer: "Operations lead", sponsor: "Finance lead",
      test: "Reconcile a sample across two locations. Replay an update and check that restricted records stay private.",
      meeting: commercialMeeting(path).href,
    }}/>
    <Chapter id="implementation" label="07 · Implementation" title="What happens in the first 90 days with brainOS?"
      links={{"/resources/first-90-days.txt": "Download the 90-day review plan (TXT)", "/tools/ai-agent-roi#rollout": "Model first-year costs", "/trust#recovery": "Check how to pause a workflow", "/pricing#quote": "Prepare a written quote"}}>
      <Copy>Start with one task. Agree on the baseline, test read access, run the workflow alongside your current process and take measured results to finance. The aim is to show a return within 90 days. Agree on dates, deliverables and fees in writing. Delays in access or approval can move the review date.</Copy>
      <Copy>The 15-business-day purchasing example helps a team decide whether to start. The timeline below illustrates an implementation after authorization. The weeks overlap as the team moves from discovery to testing.</Copy>
      {timeline.map(phase => <Stack key={phase.when} gap={2}>
        <Heading level={3}>{phase.when} · {phase.title}</Heading>
        <Copy>{phase.body}</Copy>
        <Copy>{phase.result}</Copy>
      </Stack>)}
      <Copy>{returnExample}</Copy>
    </Chapter>
    <EvaluationCase name="wholesale-match"/>
  </Reading>;
}

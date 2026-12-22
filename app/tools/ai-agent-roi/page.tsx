import { reviewPlan, assessments, type MeetingFocus } from "@/app/book/review-plan";
import { references } from "@/app/evidence/references";
import { ArrowLeft } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { organization, productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_URL } from "@/lib/seo";
import { WorkflowCalculator } from "./calculator";
import ui from "../../evidence/pages.module.css";
import styles from "../../buyer-resources/resources.module.css";

const path = "/tools/ai-agent-roi";
const title = "AI agent ROI calculator";
export const metadata = pageMetadata(path);

export default function AgentROI() {
  const focus: MeetingFocus = { href: "/book?assessment=roi", workflow: assessments.roi, plan: reviewPlan(assessments.roi) };
  return <Frame current="/tools" focus={focus}>
    <StructuredData graph={[{
      ...productPage(path, "/"),
      mainEntity: {
        "@type": "WebApplication", "@id": SITE_URL + path + "#calculator", name: title, url: SITE_URL + path,
        applicationCategory: "BusinessApplication", operatingSystem: "Web browser",
        provider: { "@id": organization["@id"], "@type": "Organization", name: organization.name, url: SITE_URL },
        isAccessibleForFree: true,
        featureList: ["Cost per verified task", "Human review and rework costs", "First-year ROI",
          "Three-year cost", "Setup payback", "Break-even staff cost", "Break-even review rate", "CSV export"],
        description: publicPages[path].description,
      },
    }, {
      "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Calculators", item: SITE_URL + "/tools" },
        { "@type": "ListItem", position: 2, name: title, item: SITE_URL + path },
      ],
    }]}/>
    <main id="main" className={ui.page}>
      <div className={styles.resources}>
        <WorkflowCalculator hero={`wrap guide-intro ${styles.hero}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/tools"><ArrowLeft size={15}/>All calculators</GuideLink> / Workflow costs
            </nav>
            <h1>{title}</h1>
            <p className="lead">Compare cost per verified task before and after an AI pilot. Include human review and rework to see first-year ROI, setup payback and three-year cost.</p>
            <div className="actions">
              <a className="inline" href="#rollout">Model missed errors and rollout costs</a>
              <a className="inline" href="#quotes">Compare two quotes and find the maximum fee</a>
              <a className="inline" href="#method">Check the math</a>
              <a className="inline" href="#scorecard">Measure a pilot</a>
            </div>
            <p className="source-line">Free from Endurance AI Labs. No sign-up required. Start with the fictional invoice example or enter your own costs and a written <GuideLink href="/pricing">software quote</GuideLink>.</p>
          </div>
        </WorkflowCalculator>
        <section className="wrap chapter ledger" id="method">
          <div><p className="eyebrow">01 · Method</p><h2>How do you calculate AI agent ROI?</h2></div>
          <div className="ledger-text">
            <p>For the same number of verified tasks, subtract the AI pilot’s first-year cost from the current process’s first-year cost. Divide those savings by the extra setup and fees for year one, then multiply by 100. If setup and fees don’t increase, compare total costs directly.</p>
            <h3>How do I include human review and rework?</h3>
            <p>Choose <b>Hours and rates</b>. For each process, add up the time people spend doing the work, checking it and correcting mistakes. Enter each hour once. The calculator multiplies those monthly hours by the hourly cost of staff, including benefits. If you know the full monthly labor cost, use <b>Monthly totals</b> instead.</p>
            <h3 id="review-rate">What share of tasks can people review before the pilot costs more?</h3>
            <p>Choose <b>Review rates</b>. In this fictional pilot, reviewing 30% of 100 tasks at six minutes each takes three hours. Reworking 20% of those 30 at ten minutes each adds one hour. Six hours of processing brings the total to ten hours.</p>
            <p>At $50 per hour, the monthly staff budget of $600 allows six hours for checks and corrections after processing. Each reviewed task averages eight extra minutes including rework. The pilot breaks even at 45 reviews out of 100. If the required review rate is higher, include that cost in the decision.</p>
            <p>For this estimate, every submitted task eventually finishes. Use actual hours when some cases remain open. Count all attempts and compare equal completed volumes.</p>
            <h3 id="staffing">Should I use Netray or the Endurance ROI calculator?</h3>
            <p>Use the free <a className="inline" href={references.netrayStaffing.url}>Netray staffing calculator</a> to size a review queue. Use this free calculator to include implementation, monthly fees and setup payback. Neither figure is a vendor quote.</p>
            <p>For the same 100 tasks, enter 70% auto-approval in Netray or 30% review here. Keep the six review minutes, 20% rework rate and ten correction minutes the same. Compare the four hours of review and correction before adding other staff work. <GuideLink className="inline" href="/compare/brain-os-vs-in-house#review-costs">Compare operating and build costs</GuideLink>.</p>
            <h3>What goes into the total cost of ownership?</h3>
            <p>Count setup, integration and training once. Add monthly software, usage, support and staff costs for 12 months. Include time spent reviewing drafts, handling failures and maintaining the connection. The three-year total uses 36 months at the same rates and volume. Saved hours may free up staff time while payroll stays the same.</p>
            <h3>What is the cost per verified task?</h3>
            <p>Divide first-year cost by 12 months of verified completions. Count a corrected invoice once, even if the agent needed three tries. Include the cost of every attempt. Exclude unfinished invoices from the completion count.</p>
            <p>For a freight invoice, a reviewer can check the signed delivery record and match the receipt to the load. <GuideLink href="/#how-it-works">Try the $200 receipt example</GuideLink> or <GuideLink href="/guides/unbilled-loads">use the unbilled loads checklist</GuideLink> to define the checks.</p>
          </div>
        </section>
        <section className="wrap chapter ledger" id="example">
          <div><p className="eyebrow">02 · Worked example</p><h2>When does extra review erase the savings?</h2></div>
          <div className="ledger-text">
            <p>Two extra hours a month erase the first-year savings in this fictional invoice pilot. Both teams verify 100 invoices a month at $50 per staff hour.</p>
            <h3>What changes per invoice?</h3>
            <p>The current process takes 20 hours a month. The pilot takes six hours of processing, three of review and one of rework. With $1,200 in setup, $300 in monthly fees and $500 in monthly staff time, first-year cost falls from $12,000 to $10,800. Cost per verified task falls from $10 to $9.</p>
            <h3>How long does it take to recover setup costs?</h3>
            <p>Monthly operating costs fall from $1,000 to $800. At $200 saved per month, the pilot recovers its $1,200 setup cost in month six. First-year savings are $1,200 on $4,800 of new spending, giving a 25% return. At the same volume, three-year cost falls from $36,000 to $30,000.</p>
            <h3>What is the break-even staff cost?</h3>
            <p>Subtract setup and a year of pilot fees from the current first-year cost. Divide the remaining budget by 12. Here that leaves $600 a month for staff, or 12 hours. Try raising monthly staff cost from $500 to $650. The same pilot now costs $600 more in year one.</p>
            <p>Use <b>Save CSV</b> to take your inputs and results to a budget review. A blank result means the comparison isn’t available. Compare equal volumes and count only the tasks your team verified.</p>
          </div>
        </section>
        <section className="wrap chapter ledger" id="scorecard">
          <div><p className="eyebrow">03 · Pilot scorecard</p><h2>How do you know the agent finished the work?</h2></div>
          <div className="ledger-text">
            <p>Agree on what counts as done before starting. For an invoice review, check that the approved amount or the reason for a hold appears on the right record. Give the current team and the pilot the same cases and deadline.</p>
            <h3>Measure completion and incorrect actions separately</h3>
            <p>Suppose an agent reviews 100 invoices. It gets 92 right on the first pass, refers six to a person and applies the wrong amount to two. The first-pass completion rate is 92%. The incorrect-action rate is 2% of submitted invoices. If the team resolves all eight exceptions, count 100 verified completions and include the extra staff time.</p>
            <h3>Check what the logs can prove</h3>
            <p>At one brokerage, five people created 94 orders with brainOS from September 21 through 11:09 a.m. Eastern on September 25, 2026. They later voided nine. Those counts show activity. Calculating ROI would also require a baseline, verified outcomes and the cost of review.</p>
            <nav className={ui.links} aria-label="Pilot evidence">
              <a href="/research/freight-operations#dispatch">Check the dispatch figures</a>
              <GuideLink href="/pilots">Try a pilot kit</GuideLink>
              <a href="/enterprise#cost">Price a two-site rollout</a>
              <GuideLink href="/compare/brain-os-vs-in-house">Compare build and support costs</GuideLink>
              <a href="/trust#recovery">Test failure recovery</a>
            </nav>
          </div>
        </section>
        <section className="wrap contact">
          <h2>Check your break-even point with us.</h2>
          <a className="btn" href={focus.href} data-workflow="AI agent ROI">Review a pilot budget</a>
        </section>
      </div>
    </main>
  </Frame>;
}

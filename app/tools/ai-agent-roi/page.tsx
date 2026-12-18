import { ArrowLeft } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_URL } from "@/lib/seo";
import { WorkflowCalculator } from "./calculator";
import ui from "../../evidence/pages.module.css";
import styles from "../../buyer-resources/resources.module.css";

const path = "/tools/ai-agent-roi";
const title = "AI agent ROI calculator";
export const metadata = pageMetadata(path);

export default function AgentROI() {
  return <Frame current="/tools">
    <StructuredData graph={[{
      ...productPage(path, "/"),
      mainEntity: {
        "@type": "WebApplication", name: title, url: SITE_URL + path,
        applicationCategory: "BusinessApplication", operatingSystem: "Web browser",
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
        <header className={`wrap guide-intro ${styles.hero}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/tools"><ArrowLeft size={15}/>All calculators</GuideLink> / Workflow costs
            </nav>
            <h1>{title}</h1>
            <p className="lead">What does it cost to get one invoice right? Compare your current workflow with an AI pilot, including the cost of human review and rework.</p>
            <div className="actions">
              <a className="inline" href="#method">Check the math</a>
              <a className="inline" href="#scorecard">Measure a pilot</a>
            </div>
            <p className="source-line">The starting figures are fictional. Use your own labor costs and a written <GuideLink href="/pricing">software quote</GuideLink>.</p>
          </div>
          <WorkflowCalculator/>
        </header>
        <section className="wrap chapter ledger" id="method">
          <div><p className="eyebrow">01 · Method</p><h2>How do you calculate AI agent ROI?</h2></div>
          <div className="ledger-text">
            <p>Subtract the full first-year cost of the AI workflow from the cost of doing the same work today. Divide those net savings by the extra first-year spending on setup and fees. Multiply by 100 for a percentage. If setup and fees don’t increase, compare total costs directly.</p>
            <h3>What goes into the total cost of ownership?</h3>
            <p>Count setup, integration and training once. Add monthly software, usage, support and staff costs for 12 months. Include time spent reviewing drafts, handling failures and maintaining the connection. The three-year total uses 36 months at the same rates and volume. Saved hours may free up staff time while payroll stays the same.</p>
            <h3>What is the cost per verified task?</h3>
            <p>Divide first-year cost by 12 months of verified completions. Count a corrected invoice once, even if the agent needed three tries. Include the cost of every attempt. Exclude unfinished invoices from the completion count.</p>
            <h3>What if review takes longer?</h3>
            <p>In the fictional example, 100 invoices a month cost $12,000 a year under the current process. The AI pilot costs $1,200 to set up plus $300 in fees and $500 in staff time each month. That’s $10,800 a year, or $9 per verified invoice compared with $10 today. The $1,200 savings on $4,800 of new spending give a 25% first-year ROI.</p>
            <p>Try raising monthly staff cost from $500 to $650 for extra review. The same pilot now costs $600 more than the current process in year one.</p>
          </div>
        </section>
        <section className="wrap chapter ledger" id="scorecard">
          <div><p className="eyebrow">02 · Pilot scorecard</p><h2>How do you know the agent finished the work?</h2></div>
          <div className="ledger-text">
            <p>Agree on what counts as done before starting. For an invoice review, check that the approved amount or the reason for a hold appears on the right record. Give the current team and the pilot the same cases and deadline.</p>
            <h3>Measure completion and incorrect actions separately</h3>
            <p>Suppose an agent reviews 100 invoices. It gets 92 right on the first pass, refers six to a person and applies the wrong amount to two. The first-pass completion rate is 92%. The incorrect-action rate is 2% of submitted invoices. If the team resolves all eight exceptions, count 100 verified completions and include the extra staff time.</p>
            <h3>Check what the logs can prove</h3>
            <p>At one brokerage, five people created 94 orders with brainOS from September 21 through 11:09 a.m. Eastern on September 25, 2026. They later voided nine. Those counts show activity. Calculating ROI would also require a baseline, verified outcomes and the cost of review.</p>
            <nav className={ui.links} aria-label="Pilot evidence">
              <a href="/research/freight-operations#dispatch">Check the dispatch figures</a>
              <GuideLink href="/pilots">Try a pilot kit</GuideLink>
              <a href="/trust#recovery">Test failure recovery</a>
            </nav>
          </div>
        </section>
        <section className="wrap contact">
          <h2>Measure one workflow with us.</h2>
          <a className="btn" href="/book" data-workflow="AI agent ROI">Book a walkthrough</a>
        </section>
      </div>
    </main>
  </Frame>;
}

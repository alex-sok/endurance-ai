import { ScopeReview } from "../enterprise/scope-review";
import { Link } from "@astryxdesign/core/Link";
import { commercialMeeting, quoteChoices } from "@/app/book/commercial-meetings";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { ComparisonTable } from "@/app/products/comparison";
import { PriceGuide, PlanFlow } from "@/app/experience/price-guide";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { Frame } from "@/app/experience/frame";
import { BANDS } from "@/components/margins/pricing-content";
import styles from "./comparison.module.css";

export const metadata = pageMetadata("/pricing");

export default function Page(){
  const focus = commercialMeeting("/pricing");
  return <Frame current="/pricing" focus={focus} choices={[...quoteChoices, commercialMeeting("/enterprise")]}>
    <StructuredData graph={[productPage("/pricing", "/")]} />
<main id="main" className="plans">
<div className="plan-intro wrap">
<h1>brainOS pricing</h1>
<p className={styles.intro}>What two things drive the monthly price of brainOS? Endurance bases your operations team’s quote on usage and integrations.</p>
</div>
<PriceGuide>
  <div className="price-panel platform-plans">
    <section>
      <PlanFlow tier={1} />
      <h2>Explore</h2>
      <strong>Free</strong>
      <small>Interactive demo</small>
      <p>See how brainOS works before connecting your systems.</p>
      <a className="btn ghost" href="/demos">
        Explore a workspace
      </a>
      <ul>
        <li>Four industry workspaces</li>
        <li>Sample data and guided prompts</li>
        <li>No account or card needed</li>
      </ul>
    </section>
    <section className="business-plan">
      <PlanFlow tier={2} />
      <h2>Business</h2>
      <strong>Custom</strong>
      <small>Monthly subscription</small>
      <p>Start with one team. Choose the work you want to automate and who approves changes.</p>
      <button className="btn" data-signup="" data-plan="Business">
        Get early access
      </button>
      <ul>
        <li>One company workspace</li>
        <li>Workflow apps priced separately</li>
        <li>Pricing based on usage and integrations</li>
      </ul>
    </section>
    <section>
      <PlanFlow tier={3} />
      <h2>Enterprise</h2>
      <strong>Custom</strong>
      <small>Tailored agreement</small>
      <p>Plan a rollout across multiple teams, locations or business units.</p>
      <button className="btn ghost" data-signup="" data-plan="Enterprise">
        Request pricing
      </button>
      <Link className="inline" hasUnderline href="#enterprise-scope">Compare rollout costs</Link>
      <ul>
        <li>Multi-team rollout planning</li>
        <li>Integration and security review</li>
        <li>Custom onboarding scope</li>
      </ul>
    </section>
  </div>
  <div className="story-wrap">
    <div className="sales-row">
      <p>No payment required to sign up. Onboarding is quoted separately.</p>
      <a className="story-link" href={focus.href}>
        Book a meeting with sales
      </a>
    </div>
    <section className="story-pair product-rates" aria-label="Product pricing">
      <article>
        <p className="story-eyebrow">Company knowledge</p>
        <h2>brainOS</h2>
        <p>brainOS finds answers in company records and shows the original source. Check the customer’s instructions before drafting an order.</p>
        <a className="btn ghost" href="/brain-os#answers">
          Try a contract question
        </a>
      </article>
      <article>
        <p className="story-eyebrow">Freight commissions</p>
        <h2>Margins</h2>
        <p>
          <strong>{BANDS[0].monthly} a month</strong> for {BANDS[0].range} weekly payees. The annual price is {BANDS[0].annual} before implementation and credits.
        </p>
        <a className="btn ghost" href="/margins/pricing">
          Margins pricing
        </a>
      </article>
    </section>
  </div>
</PriceGuide>
<section className={`wrap ${styles.compare}`} id="compare" aria-labelledby="compare-title">
  <p className="eyebrow">Compare products</p>
  <h2 id="compare-title">Which Endurance product do I need?</h2>
  <ComparisonTable quotes={quoteChoices}/>
  <h3 id="task-cost">Does brainOS charge per seat or per completed task?</h3>
  <p>We don’t publish a flat rate per seat or per completed task. Endurance bases the monthly price of a brainOS Business subscription on usage and integrations. Workflow apps and onboarding are separate.</p>
  <article id="quote">
    <Heading level={3}>What inputs do we need for a monthly brainOS quote?</Heading>
    <Text as="p" display="block">A monthly brainOS quote depends on usage and integrations. Send a description of one task, normal and peak monthly volume, the systems involved and which records the team needs to read or change. Name the person who approves each change. Use counts and fictional examples here.</Text>
    <Text as="p" display="block">For dispatch, specify how many orders need a lookup and how many need a draft saved in the TMS. Ask for separate amounts for onboarding, workflow apps, recurring fees and overages. <GuideLink href="/pilots">Get an industry quote brief</GuideLink> or <Link className="inline" hasUnderline href={focus.href}>discuss your workflow</Link>.</Text>
  </article>
  <article id="first-90-days">
    <Heading level={3}>What does a 90-day brainOS implementation cover?</Heading>
    <Text as="p" display="block">Our goal is to show a return on one task in 90 days. In this planning example, weeks 1–2 establish the baseline, weeks 2–3 confirm read access and scope, and weeks 3–12 cover a parallel trial with weekly reviews. By day 90, finance compares verified results, time, fees and errors. The sponsor decides whether to stop, revise or expand.</Text>
    <Text as="p" display="block">Confirm access dates, setup costs, milestones and the decision to proceed in the written quote. A separate Margins pilot compares a pay run over two to three days. <Link className="inline" hasUnderline href="/enterprise#implementation">See the proposed schedule and cost example</Link> or <Link className="inline" hasUnderline download href="/resources/first-90-days.txt">download the review plan (TXT)</Link>.</Text>
  </article>
  <h3>How can we limit AI spending?</h3>
  <p>One freight brokerage ran Claude with a <a href="/brain-os/technical#runs">spending cap per message</a>. For your own quote, ask for costs at normal and peak volume. Check whether your agreement limits total spend and how it treats retries and overages.</p>
  <h3>How much does a completed task cost?</h3>
  <p>Divide the full cost of the workflow by the number of results your team verified over the same period. Include setup, fees and time spent checking and correcting work. When comparing a pay-per-task offer, check whether a draft, a retry or only a verified result counts toward the bill. <GuideLink href="/tools/ai-agent-roi">Compare cost per task and first-year ROI</GuideLink>.</p>
  <h3>Can brainOS update orders in my TMS?</h3>
  <p>brainOS answers questions with sources. To update an order, you also need a workflow and a connection to your transportation management system (TMS). We quote these separately. <a href="/brain-os/technical#tools">See how the integrations work</a>.</p>
  <p><GuideLink href="/products">Compare products and implementation steps</GuideLink></p>
  <p><GuideLink href="/enterprise">Estimate rollout costs and build an executive business case</GuideLink></p>
  <Text as="p">Have two proposals? <Link className="inline" hasUnderline href="/tools/ai-agent-roi#quotes">Compare fees and download a finance review</Link> or <Link className="inline" hasUnderline href="/enterprise#decision-date">plan backward from a signature date</Link>.</Text>
  <p><GuideLink href="/compare">Compare brainOS and Margins with your current process</GuideLink></p>
  <p><GuideLink href="/trust">Check permissions, rollout steps and pilot terms</GuideLink></p>
</section>
<ScopeReview pricing meeting={commercialMeeting("/enterprise").href}/>
</main>
</Frame>;
}

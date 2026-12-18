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
return <Frame current="/pricing">
    <StructuredData graph={[productPage("/pricing", "/")]} />
<main id="main" className="plans">
<div className="plan-intro wrap">
<h1>brainOS pricing</h1>
<p>Try a demo for free. The monthly price of a brainOS Business subscription depends on usage and integrations. For an operations team quote, bring one workflow and the systems your team uses.</p>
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
      <p>Start with one team and choose the workflows you want to automate.</p>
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
      <a className="story-link" target="_blank" rel="noopener noreferrer" href="/book">
        Book a meeting with sales
      </a>
    </div>
    <section className="story-pair product-rates" aria-label="Product pricing">
      <article>
        <p className="story-eyebrow">Company knowledge</p>
        <h2>brainOS</h2>
        <p>Find answers in your company’s documents and messages. Check the source before using an answer to draft an order.</p>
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
  <ComparisonTable/>
  <h3>Can brainOS update orders in my TMS?</h3>
  <p>brainOS answers questions with sources. To update an order, you also need a workflow and a connection to your transportation management system (TMS). We quote these separately. <a href="/brain-os/technical#tools">See how the integrations work</a>.</p>
  <p><GuideLink href="/products">Compare products and implementation steps</GuideLink></p>
  <p><GuideLink href="/compare">Compare brainOS and Margins with your current process</GuideLink></p>
  <p><GuideLink href="/trust">Check permissions, rollout steps and pilot terms</GuideLink></p>
</section>
</main>
</Frame>;
}

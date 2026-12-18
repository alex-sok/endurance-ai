import { PriceGuide, PlanFlow } from "@/app/experience/price-guide";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { Frame } from "@/app/experience/frame";
import { BRAIN_BANDS } from "@/components/landing/brain-pricing-content";
import { BANDS, PRICE } from "@/components/margins/pricing-content";
import styles from "./comparison.module.css";

export const metadata = pageMetadata("/pricing");

export default function Page(){
return <Frame current="/pricing">
    <StructuredData graph={[productPage("/pricing", "/")]} />
<main id="main" className="plans">
<div className="plan-intro wrap">
<h1>Brain OS pricing</h1>
<p>Try a demo for free. For a quote, bring one workflow and the systems your team uses.</p>
</div>
<PriceGuide>
  <div className="price-panel platform-plans">
    <section>
      <PlanFlow tier={1} />
      <h2>Explore</h2>
      <strong>Free</strong>
      <small>Interactive demo</small>
      <p>See how Brain OS works before connecting your systems.</p>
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
        <p className="story-eyebrow">Knowledge base</p>
        <h2>Brain</h2>
        <p>
          <strong>{BRAIN_BANDS[0].monthly} a month</strong> for {BRAIN_BANDS[0].range.toLowerCase()}{" "}
          people. Compiling your company’s knowledge is included.
        </p>
        <a className="btn ghost" href="/brain/pricing">
          View Brain plans
        </a>
      </article>
      <article>
        <p className="story-eyebrow">Freight commissions</p>
        <h2>Margins</h2>
        <p>
          <strong>{BANDS[0].monthly} a month</strong> for {BANDS[0].range} weekly payees. Your closed pay runs
          determine the price.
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
  <table aria-labelledby="compare-title">
    <thead>
      <tr><th scope="col">Product</th><th scope="col">What your team can do</th><th scope="col">Monthly pricing</th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><a href="/brain">Brain</a></th>
        <td>Find a customer’s written instructions and open the source document.</td>
        <td><a href="/brain/pricing">{BRAIN_BANDS[0].monthly} a month</a><span>{BRAIN_BANDS[0].range} people. No setup fee.</span></td>
      </tr>
      <tr>
        <th scope="row"><GuideLink href="/use-cases/freight-brokerage">Brain OS</GuideLink></th>
        <td>Use those instructions to draft an order in McLeod or find delivery paperwork before billing.</td>
        <td><a href="/book">Custom quote</a><span>Based on usage and integrations. Workflow apps and onboarding are separate.</span></td>
      </tr>
      <tr>
        <th scope="row"><a href="/margins">Margins</a></th>
        <td>Calculate broker commissions, catch duplicate loads and trace each payout back to the original load.</td>
        <td><a href="/margins/pricing">{BANDS[0].monthly} a month</a><span>{BANDS[0].range} weekly payees. See the {PRICE.implementation} implementation fee and credit terms.</span></td>
      </tr>
    </tbody>
  </table>
  <h3>Does a Brain subscription include writing orders to my TMS?</h3>
  <p>Brain answers questions with sources. Endurance quotes Brain OS workflows and the connection to your transportation management system separately. <a href="/brain-os/technical#tools">See how the integrations work</a>.</p>
  <p><GuideLink href="/compare">Compare Brain OS and Margins with your current process</GuideLink></p>
  <p><GuideLink href="/trust">Check permissions, rollout steps and pilot terms</GuideLink></p>
</section>
</main>
</Frame>;
}

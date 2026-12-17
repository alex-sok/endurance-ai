import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { Frame } from "@/app/experience/frame";

export const metadata = pageMetadata("/pricing");

export default function Page(){
return <Frame current="/pricing">
    <StructuredData graph={[productPage("/pricing", "/")]} />
<main id="main" className="plans">
<div className="plan-intro wrap">
<p className="eyebrow">Pricing</p>
<h1>Start with <span>one workflow.</span></h1>
<p>Try a workspace with sample data or sign up to bring Brain OS to your team.</p>
</div>
<div className="plan-grid wrap">
<section>
<h2>Explore</h2><strong>Free</strong><small>Interactive demo</small>
<p>See how Brain OS works before connecting your systems.</p>
<a className="plan-action" href="/demos">Explore a workspace</a>
<ul><li>Four industry workspaces</li><li>Sample data and guided prompts</li><li>No account or card needed</li></ul>
</section>
<section className="featured">
<h2>Business</h2><strong>Custom</strong><small>Monthly subscription</small>
<p>Start with one team and choose the workflows you want to automate.</p>
<button className="plan-action" data-signup="" data-plan="Business">Get early access</button>
<ul><li>One company workspace</li><li>Workflow apps priced separately</li><li>Pricing based on usage and integrations</li></ul>
</section>
<section>
<h2>Enterprise</h2><strong>Custom</strong><small>Tailored agreement</small>
<p>Plan a rollout across multiple teams, locations or business units.</p>
<button className="plan-action" data-signup="" data-plan="Enterprise">Request pricing</button>
<ul><li>Multi-team rollout planning</li><li>Integration and security review</li><li>Custom onboarding scope</li></ul>
</section>
</div>
<div className="plan-note wrap">No payment required to sign up. Onboarding is quoted separately. <a target="_blank" rel="noopener noreferrer" href="/book">Book a meeting with sales</a></div>
<div className="plan-note wrap">Looking for knowledge base pricing? <a href="/brain/pricing">View Brain plans</a> · <a href="/margins/pricing">Margins pricing</a></div>
</main>
</Frame>;
}

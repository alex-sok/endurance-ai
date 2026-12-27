import { commercialMeeting } from "@/app/book/commercial-meetings";
import { brainOSRef, breadcrumbs, StructuredData, webPage } from "@/app/structured-data";
import { GuideLink } from "../guides/guide-link";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import { Frame } from "@/app/experience/frame";

export const metadata = pageMetadata("/case-studies");

export default function Page(){
return <Frame current="/case-studies" focus={commercialMeeting("/case-studies")}>
    <StructuredData graph={[
      webPage("/case-studies", { about: brainOSRef }),
      breadcrumbs([[SITE_NAME, "/"], ["Case studies", "/case-studies"]]),
    ]}/>
<link rel="preload" as="image" href="/assets/models-compact.webp" media="(max-width: 720px)" fetchPriority="high" />
    <link rel="preload" as="image" href="/assets/models.webp" media="(width > 720px)" fetchPriority="high" />
<main id="main">
  <div className="directory-intro wrap">
    <h1>Freight brokerage case studies</h1>
    <p className="lead">Check a truckload plan against the planner’s count. Then follow the records behind dispatch orders and commission payments.</p>
    <div className="actions">
      <GuideLink className="btn" href="/case-studies/freight-load-planning">See the 14-truck planning test</GuideLink>
      <GuideLink className="inline" href="/research/freight-operations">Explore ten freight measures and download the data ↗</GuideLink>
      <GuideLink className="inline" href="/research/workflow-costs">Try four fictional comparisons in other industries ↗</GuideLink>
    </div>
  </div>
  <nav className="wrap study-pair" aria-label="Case studies">
    <a href="/brain-os/use-cases">
      <div className="model truck" aria-hidden="true"/>
      <div><p className="eyebrow ribbon-label">brainOS · Dispatch</p>
        <h2>Freight dispatch with brainOS</h2>
        <p>Five people created 94 orders at one brokerage in September 2026. The team later voided nine of those orders. Follow the record from Teams to McLeod.</p>
        <span>Read the study ↗</span></div>
    </a>
    <a href="/margins/proof">
      <div className="model depot" aria-hidden="true"/>
      <div><p className="eyebrow ribbon-label">Margins · Commissions</p>
        <h2>Twenty pay runs</h2>
        <p>One brokerage priced 24,299 loads over 20 closed weekly runs. Margins flagged 20 duplicate loads before payment, with about $5,491 in potential duplicate payments.</p>
        <span>Read the study ↗</span></div>
    </a>
  </nav>
  <section className="section wrap case-numbers">
    <p className="eyebrow">Logistics, September 2026</p>
    <h2>From questions <span>to orders.</span></h2>
    <p className="lead">The team keeps operating rules in brainOS. A dispatcher preparing an order can check those rules against the load record and see what paperwork still needs attention.</p>
    <dl className="metrics">
      <div><dt>People who asked questions</dt><dd>35</dd><dd>7 days ending September 24</dd></div>
      <div><dt>Orders created</dt><dd>94</dd><dd>September 21–25*</dd></div>
      <div><dt>Operating rules recorded</dt><dd>153</dd><dd>July 24–September 21</dd></div>
    </dl>
    <p className="note">Figures from one deployment in 2026. *Through 11:09 a.m. Eastern on September 25. The team later voided nine of those 94 orders. The log lists 13 void actions during the reporting window, including actions that can involve earlier orders.</p>
    <div className="actions">
      <a className="btn" href="/brain-os/use-cases">Read the full case study</a>
      <a className="inline" href="/brain-os/use-cases#order-counts">How to read the void counts</a>
      <button className="btn ghost" data-catalog="Logistics">Browse logistics apps</button>
      <button className="inline" data-demo="freight" data-page="loads">Try the logistics demo</button>
    </div>
  </section>
  <section className="chapter wrap split ledger-case">
    <div className="story">
      <p className="eyebrow">Margins</p><h2>From a closed load<span>to a commission.</span></h2>
      <p className="lead">Follow the payroll ledger from source records to a broker’s statement. The study documents one deployment and the adjustments behind each payout.</p>
      <a className="inline" href="/margins/proof">Read the Margins study</a>
      <p><a className="inline" href="/margins/proof#counting">How the brokerage counted duplicates</a> · <a className="inline" href="/research/freight-operations#payroll">See the exposure calculation</a></p>
    </div>
    <div className="sample-desk"><article className="sample"><div className="sample-head"><span data-icon="calc"></span><strong>Commission review</strong><small>Sample data</small></div><div className="sample-content">
      <h3>$1,150 payable</h3>
      <dl><div><dt>Eligible margin</dt><dd>$8,000</dd></div><div><dt>Broker share</dt><dd>15%</dd></div><div><dt>Adjustment</dt><dd>−$50</dd></div></dl>
      <button className="quiet" data-app="commissions">Check the calculation</button>
    </div></article></div>
  </section>
  <section className="wrap contact">
    <h2>How would this work at your brokerage?</h2>
    <div className="actions">
      <a className="btn" href={commercialMeeting("/case-studies").href} data-workflow="Freight brokerage">Book a walkthrough</a>
      <GuideLink className="inline" href="/use-cases/freight-brokerage">Explore freight workflows</GuideLink>
    </div>
  </section>
</main>
</Frame>;
}

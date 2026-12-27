import { Link } from "@astryxdesign/core/Link";
import { ScopeReview } from "../enterprise/scope-review";
import { commercialMeeting, quoteChoices } from "@/app/book/commercial-meetings";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { ArrowUpRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { brainOSRef, breadcrumbs, StructuredData, webPage } from "@/app/structured-data";
import { PRICE } from "@/components/margins/pricing-content";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { choices, ComparisonTable } from "./comparison";
import ui from "../evidence/pages.module.css";
import styles from "../pricing/comparison.module.css";

export const metadata = pageMetadata("/products");

export default function Products() {
  return <Frame current="/products" focus={commercialMeeting("/products")} choices={[...quoteChoices, commercialMeeting("/enterprise")]}>
    <StructuredData graph={[webPage("/products", {
      "@type": "CollectionPage", about: brainOSRef,
      mainEntity: { "@type": "ItemList", itemListElement: choices.map((item,i) => ({
        "@type": "ListItem", position: i+1, name: item.name, url: SITE_URL + item.path,
      })) },
    }), breadcrumbs([[SITE_NAME, "/"], ["Products", "/products"]])]}/>
    <main id="main" className={ui.page}>
      <DirectoryIntro path="/products">
        <h1>Which Endurance product fits your team?</h1>
        <p className="lead">Endurance AI Labs builds brainOS, Margins, Financial Ops, Endurance CRM and Looking Glass. Use brainOS to find answers in company records. Financial Ops uses brainOS to reconcile payments. Margins handles freight broker commissions. Endurance CRM tracks sales follow-ups. Looking Glass is an outer-loop IDE for teams working with coding agents.</p>
        <nav className={ui.links} aria-label="On this page">
          <Link href="#enterprise-scope">Enterprise scope</Link><a href="#pricing">Pricing</a><a href="#first-year-cost">Compare quotes</a>{choices.map(c => <a key={c.name} href={"#" + c.path.slice(1)}>{c.name}</a>)}
        </nav>
      </DirectoryIntro>
      <section className={`wrap ${styles.compare} ${styles.summary}`} id="pricing">
        <h2>Compare scope and cost</h2>
        <ComparisonTable quotes={quoteChoices}/>
        <h3>Which product runs freight commission calculations for payroll?</h3>
        <p>Endurance’s freight brokerage pay-run product is <GuideLink className="inline" href="/margins">Margins</GuideLink>. It calculates weekly commissions. Your payroll team reviews exceptions and authorizes payment.</p>
        <h3>Which platform can prepare a freight order for our TMS?</h3>
        <p>Use brainOS to prepare an order from a load sheet. Dispatch gets sourced answers about pickup times and customer instructions so a reviewer can check each field before saving. The quote specifies the TMS connection, permitted changes and approval steps. <GuideLink href="/guides/mcleod-order-entry">See the order entry example</GuideLink> or <GuideLink href="/pricing">check pricing</GuideLink>.</p>
      </section>
      {choices.map(item => <section key={item.name} id={item.path.slice(1)} className="wrap chapter ledger">
        <div><p className="eyebrow">{item.buyer}</p><h2>{item.name}</h2>
          <GuideLink className={ui.source} href={item.path}>Explore {item.name}<ArrowUpRight size={18} aria-hidden="true"/></GuideLink>
        </div>
        <div className="ledger-text">
          <h3>{item.question}</h3><p>{item.start}</p><p>{item.limit}</p>
          <GuideLink className={ui.source} href={item.proof}>{item.link}<ArrowUpRight size={18} aria-hidden="true"/></GuideLink>
        </div>
      </section>)}
      <section id="credits" className="wrap chapter ledger">
        <div><p className="eyebrow">Margins terms</p><h2>Two separate credits</h2></div>
        <div className="ledger-text">
          <h3>Implementation</h3>
          <p>The {PRICE.implementation} implementation fee is due at signature. Subscription credits begin in the month the third live run closes and continue for twelve months.</p>
          <h3>Mispayments caught</h3>
          <p>The separate {PRICE.implementation} credit applies if Margins identifies less than {PRICE.warrantyBar} in mispayments before payment during the first twelve months.</p>
          <p>Use your written quote to confirm eligibility, rounding, timing and whether the credits can be combined.</p>
          <nav className={ui.links} aria-label="Buyer resources">
            <GuideLink href="/margins/pricing">Check credit terms</GuideLink>
            <GuideLink href="/trust">Check access and rollout</GuideLink>
          </nav>
        </div>
      </section>
      <section className="wrap chapter ledger" id="first-year-cost">
        <Heading level={2}>Which cost items belong in first-year software quotes?</Heading>
        <article className="ledger-text">
          <Text as="p" display="block" size="lg">When comparing first-year software quotes, ask vendors for setup costs, minimum fees, usage at peak volume, integration work, training and support. Give each vendor the same monthly volume and the same exception. Check which cost items the subscription already covers.</Text>
          <Text as="p" display="block" size="lg">For a dispatch trial, count an order only after you can verify it in the TMS. Include time spent on failed attempts and corrections. Compare the full first-year cost per verified order with the process you use today.</Text>
          <nav className={ui.links} aria-label="Compare a written offer">
            <GuideLink href="/pilots">Get an industry quote brief</GuideLink>
            <GuideLink href="/tools/ai-agent-roi">Check the break-even review rate</GuideLink>
          </nav>
        </article>
      </section>
      <ScopeReview meeting={commercialMeeting("/enterprise").href}/>
      <section className="wrap contact"><h2>Bring one task to compare.</h2>
        <a className="btn" data-workflow="Product comparison" href={commercialMeeting("/products").href}>Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

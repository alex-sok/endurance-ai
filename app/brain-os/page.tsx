import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { BrainOSConsole } from "@/components/landing/BrainOSConsole";
import { Frame, EndSection } from "../experience/frame";
import { industries } from "@/app/landing/industries";
const industryExamples = industries.filter(({ id }) => id === "auto-dealerships" || id === "architecture-firms" || id === "golf-courses");

export const metadata = pageMetadata("/brain-os");

export default function BrainOSPage() {
  return <Frame current="/brain-os">
    <StructuredData graph={[productPage("/brain-os", "/")]} />
    <main id="main">
      <section className="wrap directory-intro">
        <h1><span className="eyebrow block">Brain OS</span> Industry console</h1>
        <p className="lead">Explore seven industries with sample records. Start in logistics to review loads, check carrier charges and reconcile invoices.</p>
        <p className="source-line">DAT, Samsara and QuickBooks appear in the demo. The September 2026 brokerage deployment did not connect them. <GuideLink className="inline" href="/integrations">See documented connections</GuideLink></p>
      </section>
      <div className="wrap industry-console" id="console-tool">
        <BrainOSConsole variant="full"/>
      </div>
      <section className="wrap chapter demo-extras">
        <h2>Workflows by industry</h2>
        <div className="demo-links">{industryExamples.map(i=>
          <a key={i.id} id={i.id} href={"/use-cases#"+i.id}><strong>{i.label}</strong><span>{i.copy}</span></a>
        )}</div>
        <nav className="actions" aria-label="Brain OS resources">
          <a className="inline" href="/use-cases">All industries</a>
          <a className="inline" href="/use-cases/freight-brokerage">AI for freight brokers</a>
          <a className="inline" href="/brain-os/use-cases">Freight dispatch case study</a>
          <a className="inline" href="/brain-os/technical">Brain OS technical guide</a>
        </nav>
      </section>
      <EndSection/>
    </main>
  </Frame>;
}

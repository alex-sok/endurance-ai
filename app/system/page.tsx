import type { Metadata } from "next";
import { Frame, EndSection } from "../experience/frame";

const TITLE = "Marketing system — Endurance AI Labs";
const DESCRIPTION =
  "The colors, typography, components, and illustrations used on the Endurance site.";

export const metadata: Metadata = {
  title: TITLE,
  robots: { index: false, follow: false },
  description: DESCRIPTION,
  alternates: {
    canonical: "https://endurancelabs.ai/system",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://endurancelabs.ai/system",
    type: "website",
  },
};

export default function SystemPage() {
  const colors = [
    ["Canvas","#090a0b"],["Surface","#17181b"],["Primary text","#f4f5f6"],
    ["Secondary text","#a2a5ae"],["Signal","#f49355"]
  ];
  return <Frame current="/system">
    <main id="main">
      <section className="wrap guide-intro"><div>
        <p className="eyebrow">Endurance AI Labs</p><h1>Design system</h1>
        <p className="lead">The type, colors, and components used in our product pages and guides.</p>
        <div className="actions"><a className="btn" href="#parts">See components</a></div>
      </div><div className="model stack" aria-hidden="true"/></section>
      <nav className="guide-index" aria-label="On this page"><div className="wrap">
        <a href="#color">Color</a><a href="#type">Type</a><a href="#parts">Components</a>
        <a href="#recipes">Layouts</a><a href="#rules">Illustration</a></div></nav>
      <section className="wrap chapter ledger" id="color"><div><h2>Color</h2><p className="lead">Use neutral surfaces for structure. A small amount of orange draws attention to the object a reader can inspect.</p></div>
        <dl>{colors.map(([label,value])=><div key={label}><dt><span className="swatch" style={{backgroundColor:value}}/>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <section className="wrap chapter ledger" id="type">
        <div><h2>Typography</h2><p className="lead">Geist carries the page from headlines to data labels. Use tabular figures for comparisons.</p></div>
        <div className="ledger-text"><h2>One load at a time.</h2><p className="lead">Trace a delivery to its invoice.</p><p className="source-line">Load 608 · Sample records</p></div>
      </section>
      <section className="wrap chapter ledger" id="parts">
        <div><h2>Components</h2><p className="lead">Keep the next step in reach. Use the filled button for the primary action.</p>
        <div className="actions"><a className="btn" href="/demos">Try a demo</a><a className="btn ghost" href="/pricing">View pricing</a></div></div>
        <div className="mini-result"><div className="screen-bar ribbon-label">Shipper billing <span>Sample</span></div>
          <p>The delivery is signed. The $200 unloading fee still needs a receipt.</p><button className="quiet" data-app="billing">Review the record</button></div>
      </section>
      <section className="wrap chapter ledger" id="recipes"><div><h2>Layouts</h2></div>
        <div className="faq"><details open><summary>Technical guide</summary><p>Keep the section links in view. Give the reader a worked example before the architecture diagram.</p><a className="inline" href="/brain-os/technical">Inside Brain OS</a></details>
          <details><summary>Case study</summary><p>Place the measurement dates and limitations next to the results.</p><a className="inline" href="/brain-os/use-cases">A week in freight</a></details>
        </div>
      </section>
      <section className="wrap chapter ledger" id="rules"><div><h2>Illustration</h2><p className="lead">Use one recognizable object, a dark field, and a single light source. Keep labels and controls in live text.</p></div>
        <div className="model depot" aria-hidden="true"/></section>
      <EndSection/>
    </main>
  </Frame>;
}

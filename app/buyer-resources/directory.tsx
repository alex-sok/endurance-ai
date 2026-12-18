import { GuideLink } from "@/app/guides/guide-link";
import type { ReactNode } from "react";
import { IndustryLinks } from "@/app/industry-resources/navigation";
import { ArrowUpRight, ArrowRight, Truck, Plug, Scale } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { Directory, Detail } from "@/lib/buyer-pages";
import { workflows } from "./workflows";
import { comparisons } from "./comparisons";
import { BANDS } from "@/components/margins/pricing-content";
import { integrations } from "./integrations";
import type { Entry } from "./types";
import styles from "./resources.module.css";

export const resources: Record<Detail, Entry> = { ...workflows, ...integrations, ...comparisons };
export const directories = {
  "/workflows": {
    label: "Freight workflows", icon: Truck,
    title: "Freight brokerage workflows",
    intro: "Change a receipt, a timestamp or a carrier bill and see what the team should review next. Each example runs here with fictional records.",
    note: "Bring a case from your own desk",
    action: "Choose one load with a disputed charge or a corrected payout. With identifying details removed, compare the decision your team made with the steps in the example.",
  },
  "/integrations": {
    label: "Integrations", icon: Plug,
    title: "brainOS integrations",
    intro: "Find the software your team uses and check what brainOS can read or update.",
    note: "Which accounting software was connected?",
    action: "The broker had no QuickBooks connection in September 2026. You can see DAT, Samsara and QuickBooks in the demo. None was connected to the brokerage on September 22, 2026. DAT was in development.",
  },
  "/compare": {
    label: "Compare options", icon: Scale,
    title: "Compare freight software",
    intro: "Start with the way your team works today. Compare options for dispatch, billing and commissions using the same shipment or closed pay run.",
    note: "What belongs in a fair trial?",
    action: "Include one routine case, one missing document and one correction. Track review time, incorrect decisions and any work that falls back to a person. Include implementation and support in the cost for each option.",
  },
};

export function pathsFor(group: Directory) {
  return (Object.keys(resources) as Detail[]).filter(path => path.startsWith(group + "/"));
}

export function ResourceDirectory({ group, children }: { group: Directory; children?: ReactNode }) {
  const info = directories[group];
  const items = pathsFor(group);
  const isIntegrations = group === "/integrations";
  const Heading = isIntegrations ? "h3" : "h2";
  const collection = {
    "@type": "CollectionPage", name: info.title, url: SITE_URL + group,
    description: publicPages[group].description,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
    mainEntity: { "@type": "ItemList", itemListElement: items.map((path, i) => ({
      "@type": "ListItem", position: i + 1, name: resources[path].headline, url: SITE_URL + path,
    })) },
  };
  return <Frame current={group}>
    <StructuredData graph={[collection]}/>
    <main id="main" className={styles.resources}>
      <div className={`directory-intro wrap${isIntegrations ? " " + styles.integrationIntro : ""}`}>
        {!isIntegrations && <p className="eyebrow">Endurance AI Labs · Freight brokerage</p>}
        <h1>{info.title}</h1>
        <p className="lead">{info.intro}</p>
        {group === "/compare" && <p>brainOS answers questions with sources. TMS writes require a separately scoped workflow. Ask for a custom quote covering access, workflow apps and onboarding. <a className="inline" href="/products">Check plan coverage</a></p>}
        {!isIntegrations && <nav className={styles.switcher} aria-label="Freight resources">
          {Object.entries(directories).map(([path, { label, icon: Icon }]) =>
            <a key={path} href={path} aria-current={group === path ? "page" : undefined}><Icon size={17} aria-hidden="true"/>{label}</a>)}
        </nav>}
      </div>
      {children}
      <nav className={`wrap ${styles.directory}`} aria-label={info.label}>
        {items.map(path => {
          const item = resources[path];
          return <a href={path} key={path}>
            <span>{item.kind === "integration" ? item.access : item.kind === "workflow" ? item.record : item.alternative}</span>
            <div><Heading>{item.label}</Heading><p>{item.headline}</p></div><ArrowUpRight aria-hidden="true"/>
          </a>;
        })}
      </nav>
      <section className="wrap chapter ledger" id="scope">
        <h2>{info.note}</h2>
        <div className="ledger-text">
          <p>{info.action}</p>
          {group === "/compare" && <>
            <h3>Can your team maintain a dispatch integration?</h3>
            <p>Budget twelve months of engineering, monitoring and incident response. Name an owner for each connector and test a failed write before you <GuideLink className="inline" href="/compare/brain-os-vs-in-house">decide to build in-house</GuideLink>.</p>
            <h3>Is a spreadsheet still enough for payroll?</h3>
            <p>Ask a second reviewer to reproduce a commission split without searching earlier files. If the history is missing, <GuideLink className="inline" href="/compare/margins-vs-spreadsheets">compare the same run in Margins</GuideLink>. For {BANDS[0].range} weekly payees the subscription costs {BANDS[0].monthly} a month, before implementation and credits.</p>
          </>}
          <ul className={styles.links}>
            {isIntegrations && <li><a href="/brain-os/technical#tools">All nine documented connections<ArrowRight size={18}/></a></li>}
            <li><GuideLink href="/guides">Freight guides and worksheets<ArrowRight size={18}/></GuideLink></li>
            <li><a href="/case-studies">Read the two deployment studies<ArrowRight size={18}/></a></li>
            <li><a href="/pricing#compare">Compare products and pricing<ArrowRight size={18}/></a></li>
          </ul>
        </div>
      </section>
      {!isIntegrations && <IndustryLinks group={group}/>}
      <section className="wrap contact">
        <h2>{isIntegrations ? "Check your software with us." : "Walk through a load with us."}</h2>
        <a href="/book" className="btn" data-workflow={isIntegrations ? "Software integrations" : "Freight brokerage"}>Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

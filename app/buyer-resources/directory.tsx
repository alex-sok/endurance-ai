import { GuideLink } from "@/app/guides/guide-link";
import { IndustryLinks } from "@/app/industry-resources/navigation";
import { ArrowUpRight, ArrowRight, Truck, Plug, Scale } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { Directory, Detail } from "@/lib/buyer-pages";
import { workflows } from "./workflows";
import { comparisons } from "./comparisons";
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
    title: "Brain OS freight integrations",
    intro: "At one brokerage, dispatch worked in Teams, checked orders in McLeod and posted loads to Truckstop. Explore five connections documented in September 2026. Each new deployment needs its own access review.",
    note: "Which connections appear only in the demo?",
    action: "DAT, Samsara and QuickBooks appear in illustrative screens. None was connected at the reference brokerage on September 22, 2026. DAT was in development there. Confirm availability and permissions for your systems before planning a rollout.",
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

export function ResourceDirectory({ group }: { group: Directory }) {
  const info = directories[group];
  const items = pathsFor(group);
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
      <div className="directory-intro wrap">
        <p className="eyebrow">Endurance AI Labs · Freight brokerage</p>
        <h1>{info.title}</h1>
        <p className="lead">{info.intro}</p>
        {group === "/integrations" && <p><a className="inline" href="/compatibility">Check software compatibility across industries</a></p>}
        {group === "/compare" && <p>Brain answers questions with sources. TMS writes require a separately scoped Brain OS workflow. <a className="inline" href="/products">Check plan coverage</a></p>}
        <nav className={styles.switcher} aria-label="Freight resources">
          {Object.entries(directories).map(([path, { label, icon: Icon }]) =>
            <a key={path} href={path} aria-current={group === path ? "page" : undefined}><Icon size={17} aria-hidden="true"/>{label}</a>)}
        </nav>
      </div>
      <nav className={`wrap ${styles.directory}`} aria-label={info.label}>
        {items.map(path => {
          const item = resources[path];
          return <a href={path} key={path}>
            <span>{item.kind === "integration" ? item.access : item.kind === "workflow" ? item.record : item.alternative}</span>
            <div><h2>{item.label}</h2><p>{item.headline}</p></div><ArrowUpRight aria-hidden="true"/>
          </a>;
        })}
      </nav>
      <section className="wrap chapter ledger" id="scope">
        <h2>{info.note}</h2>
        <div className="ledger-text">
          <p>{info.action}</p>
          <ul className={styles.links}>
            {group === "/integrations" && <li><a href="/brain-os/technical#tools">All nine documented connections<ArrowRight size={18}/></a></li>}
            <li><GuideLink href="/guides">Freight guides and worksheets<ArrowRight size={18}/></GuideLink></li>
            <li><a href="/case-studies">Read the two deployment studies<ArrowRight size={18}/></a></li>
            <li><a href="/pricing#compare">Compare products and pricing<ArrowRight size={18}/></a></li>
          </ul>
        </div>
      </section>
      <IndustryLinks group={group}/>
      <section className="wrap contact">
        <h2>Walk through a load with us.</h2>
        <a href="/book" className="btn" data-workflow="Freight brokerage">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

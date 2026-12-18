/* Industry artwork ships as local, pre-optimized WebP files. */
/* eslint-disable @next/next/no-img-element */
import { ArrowLeft, ArrowUpRight, ListChecks, Plug, Scale } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { StructuredData } from "@/app/structured-data";
import { industries } from "@/app/landing/industries";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { headline, hubPath, sections, topicPath, type Sector } from "@/lib/industry-pages";
import { recordFor } from "./records";
import { labels } from "./navigation";
import styles from "../buyer-resources/resources.module.css";
import ui from "./industry.module.css";

const icons = { workflows: ListChecks, integrations: Plug, compare: Scale };
const instructions = {
  workflows: "Change one detail in a fictional record and check what the reviewer should do next.",
  integrations: "Plan a read-only test with your own systems. Each plan is a proposal. Confirm connector availability with Endurance.",
  compare: "Try the same case with your current process and a proposed Brain OS pilot. Estimate the cost of each with your own numbers.",
};

export function IndustryHub({ sector }: { sector: Sector }) {
  const path = hubPath(sector);
  const art = industries.find(item => item.id === sector.slug);
  const title = sector.name + " workflows";
  const items = sections.flatMap(section => sector.topics.map(topic => ({
    section, topic, guide: recordFor(topic), name: headline(section, topic), href: topicPath(sector, section, topic),
  })));
  const collection = {
    "@type": "CollectionPage", name: title, url: SITE_URL + path, description: sector.intro,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
    mainEntity: { "@type": "ItemList", itemListElement: items.map(({ name, href }, index) => ({
      "@type": "ListItem", position: index + 1, name, url: SITE_URL + href,
    })) },
  };
  return <Frame current="/use-cases">
    <StructuredData graph={[collection]}/>
    <main id="main" className={styles.resources}>
      <header className={`wrap guide-intro ${styles.hero}`}>
        <div>
          <nav className="eyebrow" aria-label="Breadcrumb"><GuideLink href="/use-cases#industries"><ArrowLeft size={16}/> All industries</GuideLink> / Brain OS</nav>
          <h1>{title}</h1>
          <p className="lead">{sector.intro}</p>
          <nav className={styles.switcher} aria-label="On this page">
            {sections.map(key => {
              const Icon = icons[key];
              return <a key={key} href={"#" + key}><Icon size={16}/>{labels[key]}</a>;
            })}
          </nav>
        </div>
        {art ? <img className={ui.art} src={art.imageSrc} alt=""/> : <div className="model core" aria-hidden="true"/>}
      </header>
      {sections.map(section => <section key={section} className="wrap chapter ledger" id={section}>
        <div><h2>{labels[section]}</h2><p className={ui.hint}>{instructions[section]}</p></div>
        <nav className={ui.list} aria-label={labels[section]}>
          {items.filter(item => item.section === section).map(({ guide, name, href, topic }) =>
            <a key={href} href={href}>
              <div><h3>{name}</h3>
                <p>{section === "workflows" ? topic.question : section === "integrations" ? guide.demo.systems : topic.title}</p></div>
              <ArrowUpRight size={20} aria-hidden="true"/>
            </a>)}
        </nav>
      </section>)}
      <section className="wrap contact">
        <div><h2>Talk through one workflow.</h2><a className="inline" href="/pricing">Brain OS pricing</a></div>
        <a className="btn" href="/book" data-workflow={sector.name}>Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

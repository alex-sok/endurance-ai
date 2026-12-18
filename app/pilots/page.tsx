import { ArrowUpRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { featuredIndustries } from "@/lib/industry-pages";
import { pageMetadata, publicPages, SITE_URL } from "@/lib/seo";
import { pilotPath } from "@/lib/pilots";
import { planFor } from "./plan";
import styles from "../buyer-resources/resources.module.css";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/pilots");

export default function Pilots() {
  const title = "Industry pilot kits";
  const plans = featuredIndustries.map(({ slug }) => planFor(slug));
  return <Frame current="/pilots">
    <StructuredData graph={[{
      "@type": "CollectionPage", url: SITE_URL + "/pilots", name: title,
      description: publicPages["/pilots"].description,
      mainEntity: { "@type": "ItemList", itemListElement: plans.map((plan, i) => ({
        "@type": "ListItem", position: i + 1, name: plan.title, url: SITE_URL + pilotPath(plan.slug),
      })) },
    }]}/>
    <main id="main" className={ui.page}>
      <header className="wrap directory-intro">
        <p className="eyebrow">brainOS · Read-only exercises</p>
        <h1>{title}</h1>
        <p className="lead">Test a workflow against four fictional records. Each kit includes a CSV, an answer key and six checks to run before you consider connecting real data.</p>
        <a className="inline" href="/compatibility">Check software compatibility</a>
      </header>
      <nav className={`wrap ${styles.directory}`} aria-label="Industry pilot kits">
        {plans.map(plan => <a key={plan.slug} href={pilotPath(plan.slug)}>
          <span>{plan.industry}</span><div><h2>{plan.title}</h2><p>{plan.goal}</p></div>
          <ArrowUpRight size={20} aria-hidden="true"/>
        </a>)}
      </nav>
      <section className="wrap contact"><h2>Choose a test with your team.</h2>
        <a className="btn" href="/book" data-workflow="Industry pilot kits">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

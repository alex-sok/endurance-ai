import { GuideLink } from "@/app/guides/guide-link";
import { ArrowUpRight, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { featuredTools } from "@/lib/industry-reading";
import { toolIndex, toolPath } from "@/lib/operations-tools";
import { pageMetadata, SITE_URL, publicPages } from "@/lib/seo";
import { featuredWorkbook, worksheets } from "./calculations";
import styles from "../buyer-resources/resources.module.css";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/tools");

export default function Tools() {
  const title = "Operations calculators and worksheets";
  return <Frame current="/tools">
    <StructuredData graph={[{
      "@type": "CollectionPage", url: SITE_URL + "/tools", name: title, description: publicPages["/tools"].description,
      mainEntity: { "@type": "ItemList", itemListElement: featuredTools.map((tool, i) => ({
        "@type": "ListItem", position: i + 1, url: SITE_URL + toolPath(tool), name: toolIndex[tool].title,
      })) },
    }]}/>
    <main id="main" className={ui.page}>
      <header className="wrap directory-intro">
        <p className="eyebrow">Free tools · Endurance AI Labs</p>
        <h1>{title}</h1>
        <p className="lead">Try a fictional record or enter your own numbers. Each calculator runs in your browser. Use the Excel workbook to check several records at once.</p>
        <a className={ui.source} href={featuredWorkbook} download data-worksheet=""><Download size={18}/>Download {featuredTools.length} Excel worksheets</a>
        <GuideLink className={ui.source} href="/pilots">Test a workflow with a pilot kit<ArrowUpRight size={18}/></GuideLink>
      </header>
      <nav className={`wrap ${styles.directory}`} aria-label="Calculators">
        {featuredTools.map(tool => <a key={tool} href={toolPath(tool)}>
          <span>{toolIndex[tool].industry}</span>
          <div><h2>{toolIndex[tool].title}</h2><p>{worksheets[tool].question}</p></div>
          <ArrowUpRight size={20}/>
        </a>)}
      </nav>
      <section className="wrap contact"><h2>Trace a number to its source.</h2>
        <a href="/book" className="btn" data-workflow="Operations tools">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

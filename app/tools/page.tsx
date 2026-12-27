import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { GuideLink } from "@/app/guides/guide-link";
import { ArrowUpRight, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { brainOSRef, breadcrumbs, StructuredData, webPage } from "@/app/structured-data";
import { reading } from "@/lib/industry-reading";
import { guideIndustries } from "@/lib/industry-pages";
import { toolIndex, toolPath } from "@/lib/operations-tools";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { fullWorkbook, worksheets } from "./calculations";
import styles from "../buyer-resources/resources.module.css";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/tools");

export default function Tools() {
  const tools = guideIndustries.map(({ slug }) => reading[slug].tool);
  const title = "Operations calculators and worksheets";
  const focus = commercialMeeting("/tools");
  return <Frame focus={focus} current="/tools">
    <StructuredData graph={[webPage("/tools", {
      "@type": "CollectionPage", name: title, about: brainOSRef,
      mainEntity: { "@type": "ItemList", itemListElement: [
        { "@type": "ListItem", position: 1, url: SITE_URL + "/tools/ai-agent-roi", name: "AI agent ROI calculator" },
        ...tools.map((tool, i) => ({
          "@type": "ListItem", position: i + 2, url: SITE_URL + toolPath(tool), name: toolIndex[tool].title,
        })),
      ] },
    }), breadcrumbs([[SITE_NAME, "/"], ["Calculators", "/tools"]])]}/>
    <main id="main" className={ui.page}>
      <DirectoryIntro path="/tools">
        <h1>{title}</h1>
        <p className="lead">Try a fictional record or enter your own numbers. Each calculator runs in your browser. The Excel workbook includes one worksheet for each industry.</p>
        <a className={ui.source} href={fullWorkbook} download data-worksheet=""><Download size={18}/>Download {tools.length} Excel worksheets</a>
        <GuideLink className={ui.source} href="/pilots">Test a workflow with a pilot kit<ArrowUpRight size={18}/></GuideLink>
        <GuideLink className={ui.source} href="/research/workflow-costs">See how four amounts change with new evidence<ArrowUpRight size={18}/></GuideLink>
      </DirectoryIntro>
      <nav className={`wrap ${styles.directory}`} aria-label="Calculators">
        <GuideLink href="/tools/ai-agent-roi">
          <span>All industries</span>
          <div><h2>AI agent ROI calculator</h2><p>Compare cost per verified task, first-year ROI and three-year cost after human review and rework.</p></div>
          <ArrowUpRight size={20}/>
        </GuideLink>
        {tools.map(tool => <a key={tool} href={toolPath(tool)}>
          <span>{toolIndex[tool].industry}</span>
          <div><h2>{toolIndex[tool].title}</h2><p>{worksheets[tool].question}</p></div>
          <ArrowUpRight size={20}/>
        </a>)}
      </nav>
      <section className="wrap contact"><h2>Trace a number to its source.</h2>
        <a href={focus.href} className="btn" data-workflow="Operations tools">{focus.plan.title}</a>
      </section>
    </main>
  </Frame>;
}

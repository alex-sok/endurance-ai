import { Text } from "@astryxdesign/core/Text";
import { DecisionCheck } from "@/app/buyer-resources/decision-check";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { GuideLink } from "@/app/guides/guide-link";
import { financeIndex, financePath } from "@/lib/finance-guides";
import { pilotPath, pilotTitle } from "@/lib/pilots";
import { featuredTools, industryFor, reading } from "@/lib/industry-reading";
import { walkthroughPath, walkthroughs } from "@/lib/walkthroughs";
import { studies } from "@/app/research/workflow-costs/experiments";
import { Context } from "@/app/evidence/context";
import { references } from "@/app/evidence/references";
import { toolNames, toolIndex, toolPath } from "@/lib/operations-tools";
import { pageMetadata } from "@/lib/seo";
import { worksheets, featuredWorkbook, fullWorkbook } from "../calculations";
import { workedExample } from "../worked-example";
import { Link } from "@astryxdesign/core/Link";
import { planFor } from "../../pilots/plan";
import { pilotMeeting, scopes } from "../../pilots/purchasing";
import { Calculator } from "../calculator";
import ui from "../../evidence/pages.module.css";
import styles from "../../buyer-resources/resources.module.css";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return toolNames.map(slug => ({ slug })); }
async function find(props: Props) {
  const { slug } = await props.params;
  return toolNames.find(item => item === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return pageMetadata(toolPath(await find(props)));
}

export default async function ToolPage(props: Props) {
  const tool = await find(props);
  const { finance, walkthrough, title } = reading[industryFor(tool)];
  const meta = toolIndex[tool];
  const workbook = featuredTools.includes(tool) ? featuredWorkbook : fullWorkbook;
  const path = toolPath(tool), sheet = worksheets[tool], ref = references[meta.source];
  const focus = commercialMeeting(path);
  const slug = industryFor(tool);
  const plan = planFor(slug);
  const context = {
    title: plan.industry, reviewer: plan.owner, sponsor: scopes[slug].sponsor,
    test: scopes[slug].proof, meeting: pilotMeeting("pilot." + slug)!.href, pilot: pilotPath(slug),
  };
  return <Frame focus={focus} current="/tools">
    <ArticleData path={path} product="/" headline={meta.title} sources={[ref.url, meta.guide, "/tools"]}/>
    <main id="main" className={ui.page}>
      <article className={styles.resources}>
        <Calculator tool={tool} context={context} hero={`wrap guide-intro ${styles.hero}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/tools"><ArrowLeft size={15}/>Calculators</GuideLink> / {meta.industry}
            </nav>
            <h1>{meta.title}</h1>
            <p className="lead">{sheet.answer}</p>
            <ArticleByline path={path}/>
            <div className="actions">
              <a className="btn" href={workbook} download data-worksheet=""><Download size={16}/>Excel worksheets</a>
              <a className="inline" href="#method">Check the math</a>
              <Link className="inline" hasUnderline href="#proposal">Build a CFO proposal</Link>
            </div>
            <p className="source-line">Open the {sheet.tab} tab. The workbook starts with fictional examples and blank rows.</p>
          </div>
        </Calculator>
        <section className="wrap chapter ledger" id="method">
          <div><p className="eyebrow">Calculation method</p><h2>{sheet.question}</h2></div>
          <div className="ledger-text">
            <p>{sheet.method}</p>
            {tool === "accessorial-revenue" && <Text as="p">
              If the base freight was already billed, <Link className="inline" hasUnderline href="/guides/unbilled-loads#unbilled-report">check the invoice register for missing fees</Link>.
              Before adjusting the broker’s split, <Link className="inline" hasUnderline href="/workflows/carrier-invoice-audit">verify the carrier’s invoice</Link>.
            </Text>}
            {tool === "field-ticket" && <>
              <h3>What if the equipment fee lacks a receipt?</h3>
              <p>In a separate example, eight hours at $145 support $1,160 in labor. Set the $90 equipment line aside for backup before billing it.</p>
              <GuideLink className="inline" href="/use-cases/energy/workflows/field-ticket-billing#scenario">Check the revised field ticket</GuideLink>
            </>}
            <h3>Original example</h3><p data-example-result="">{workedExample(tool)}</p>
            <h3>Before you act</h3><p>{sheet.verify}</p>
            {tool === "design-fee" && <p>The $12,000 estimate does not amend the fee agreement. Have the studio principal review the{" "}
              <GuideLink className="inline" href="/use-cases/architecture-firms/workflows/design-scope-fees#scenario">scope change and revised hours</GuideLink> with the client.</p>}
            <Context source={ref}/>
            <nav className={ui.links} aria-label="Related guidance">
              {studies.some(s => s.tool === tool) && <a href={"/research/workflow-costs#" + tool}>See three fictional cases and download the data</a>}
              <GuideLink href={meta.guide}>{meta.label}</GuideLink>
              <GuideLink href={pilotPath(industryFor(tool))}>{tool === "accessorial-revenue" ? "Run a freight revenue leakage audit" : pilotTitle(industryFor(tool))}</GuideLink>
              <a href={pilotPath(industryFor(tool)) + "#quote"}>Compare vendor quotes for {title.toLowerCase()}</a>
              {walkthrough && <GuideLink href={walkthroughPath(walkthrough)}>Walkthrough · {walkthroughs[walkthrough].title}</GuideLink>}
              <GuideLink href={financePath(finance)}>{financeIndex[finance].label} guide</GuideLink>
              <GuideLink href="/trust">Review access and approvals</GuideLink>
            </nav>
          </div>
        </section>
        {tool === "supplier-invoice" && <DecisionCheck name="receiving"/>}
        <section className="wrap contact"><h2>Review a sample together.</h2>
          <a href={focus.href} className="btn" data-workflow={meta.title}>{focus.plan.title}</a>
        </section>
      </article>
    </main>
  </Frame>;
}

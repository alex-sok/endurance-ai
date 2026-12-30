import { CommissionOptions } from "./commission-options";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { FieldForm } from "@/app/freight-review/field-forms";
import { CommissionCalculator } from "@/app/freight-review/commission-calculator";
import { FreightTest } from "@/app/freight-review/section";
import { topicFor, studySourcesFor } from "@/app/freight-review/briefs";
import { Finding } from "@/app/research/freight-operations/finding";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DeliveryOptions, deliverySources } from "./delivery-options";
import { FreightReplay } from "@/app/guides/freight-replay";
import { VendorCheck, vendorSource } from "./vendor-check";
import { MorningReport } from "./morning-report";
import { CommissionCases } from "./commission-cases";
import { GuideIndex } from "@/app/experience/guide-index";
import { notFound } from "next/navigation";
import { ArrowUpRight, ArrowLeft, ArrowRight, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { referenceFor } from "@/app/evidence/references";
import { toolForPage, toolIndex, toolPath } from "@/lib/operations-tools";
import { GuideLink } from "@/app/guides/guide-link";
import { WorkflowReading } from "@/app/industry-resources/reading";
import { Context } from "@/app/evidence/context";
import { PracticalCheck } from "@/app/evidence/practical-check";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import type { Detail, Directory } from "@/lib/buyer-pages";
import { pageMetadata } from "@/lib/seo";
import { directories, pathsFor, resources } from "./directory";
import { Exercise } from "./exercise";
import type { Comparison, Integration, WorkflowPath } from "./types";
import styles from "./resources.module.css";

export type PageProps = { params: Promise<{ slug: string }> };

export function slugs(group: Directory) {
  return pathsFor(group).map(path => ({ slug: path.slice(group.length + 1) }));
}

async function findPath(group: Directory, props: PageProps): Promise<Detail> {
  const { slug } = await props.params;
  return pathsFor(group).find(path => path === group + "/" + slug) ?? notFound();
}

export async function resourceMetadata(group: Directory, props: PageProps) {
  return pageMetadata(await findPath(group, props));
}

function Connection({ entry }: { entry: Integration }) {
  return <aside className={styles.brief} aria-label="Deployment details">
    <div className="model core" aria-hidden="true"/>
    <h2>{entry.label}</h2>
    <dl>
      <div><dt>Access</dt><dd>{entry.access}</dd></div>
      <div><dt>Scope</dt><dd>One brokerage</dd></div>
      <div><dt>Documented</dt><dd>September 2026</dd></div>
    </dl>
    <a href="/brain-os/technical#tools">See the system record<ArrowUpRight size={17}/></a>
  </aside>;
}

function DeliveryCheck() {
  return <section className={`wrap chapter ledger ${styles.deliveryCheck}`} id="pilot-check">
    <div>
      <p className="eyebrow">Four fictional loads</p>
      <h2>Can a tool spot a missing signature when a file is already on record?</h2>
      <a href="/resources/unbilled-loads-practice.csv" download><Download size={17} aria-hidden="true"/>Download the four loads (CSV)</a>
    </div>
    <div className="ledger-text">
      <p>To test a freight AI tool before invoicing, give it only the first nine columns of the sample. Keep the last two as your answer key. Ask which carriers need a request for signed proof of delivery. Keep email sending off.</p>
      <h3>Only load 611 needs a POD request</h3>
      <p>All four loads show a blank bill date. Load 611 has a delivery document, but the signature page is missing. Loads 608 and 610 have signed PODs and need help with unloading receipts. Load 609 already has an invoice in the ledger.</p>
      <h3>What should you measure in a pilot?</h3>
      <p>Compare the tool’s list with a billing clerk’s review of the same loads. Count missing signatures it overlooked and requests it drafted for documents already on file. Record how long staff spent checking and correcting the list. Include those hours in the <GuideLink href="/tools/ai-agent-roi">cost per verified task</GuideLink>.</p>
    </div>
  </section>;
}

function ComparisonTable({ entry, product }: { entry: Comparison; product: string }) {
  return <section className={`wrap chapter ${styles.compare}`} id="comparison">
    <h2 id="table-title">{entry.label}</h2>
    <table aria-labelledby="table-title">
      <thead><tr><th scope="col">Consideration</th><th scope="col">{entry.alternative}</th><th scope="col">{product}</th></tr></thead>
      <tbody>{entry.rows.map(([title, a, b]) => <tr key={title}>
        <th scope="row">{title}</th>
        <td><span aria-hidden="true">{entry.alternative}</span>{a}</td>
        <td><span aria-hidden="true">{product}</span>{b}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}

export async function ResourceArticle({ group, page }: { group: Directory; page: PageProps }) {
  const path = await findPath(group, page);
  const entry = resources[path];
  const reference = referenceFor(path);
  const tool = toolForPage[path];
  const margins = path.includes("/margins-") || path.endsWith("/commission-reconciliation");
  const product = margins ? "Margins" : "brainOS";
  const technical = entry.kind === "integration";
  const compare = entry.kind === "comparison";
  const sources = [...entry.sources];
  if (technical) sources.unshift(["Check documented systems and permissions", "/brain-os/technical#tools"]);
  const invoices = path === "/workflows/carrier-invoice-audit";
  const delivery = path === "/workflows/proof-of-delivery";
  const test = topicFor(path);
  const commissions = path === "/workflows/commission-reconciliation";
  const destination = delivery ? "#morning-report" : commissions ? "#commission-calculator" : invoices ? "#invoice-dispute" : compare ? "#comparison" : "#example";
  const action = delivery ? "Try the morning report" : commissions ? "Calculate a commission" : invoices ? "Get the dispute template"
    : compare ? "Compare side by side" : technical ? "See an example" : "See the steps";
  const label = directories[group].label;
  const focus = commercialMeeting(path);
  return <Frame focus={focus} current={path}>
    <ArticleData path={path} product={margins ? "/margins" : "/"} headline={entry.headline}
      sources={[...new Set([reference.url, ...sources.map(([, href]) => href),
        ...(delivery ? deliverySources : []), ...vendorSource(path), ...studySourcesFor(path)])]}/>
    <main id="main">
      <article className={styles.resources}>
        <header className={`wrap guide-intro ${styles.hero}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <a href={group}><ArrowLeft size={15} aria-hidden="true"/>{label}</a> / {product}
            </nav>
            <h1>{entry.headline}</h1>
            <p className="lead">{entry.answer}</p>
            <ArticleByline path={path} />
            <div className="actions">
              <a className="btn" href={destination}>{action}</a>
              <a className="inline" href={margins ? "/margins/pricing" : "/pricing"}>{product} pricing</a>
            </div>
          </div>
          {entry.kind === "workflow" ? <Exercise path={path as WorkflowPath} record={entry.record}/> :
            technical ? <Connection entry={entry}/> :
            <div className={margins ? "model depot" : "model core"} aria-hidden="true"/>}
        </header>
        <GuideIndex>
          {compare && <a href="#comparison">Comparison</a>}
          {path === "/compare/margins-vs-tms" && <><a href="#software">Six options</a><a href="#closed-week">Test file</a></>}
          {delivery && <a href="#morning-report">Morning report</a>}
          {delivery && <a href="#pod-request">POD email template</a>}
          {invoices && <a href="#invoice-dispute">Dispute template</a>}
          {commissions && <a href="#commission-calculator">Commission calculator</a>}
          {commissions && <Link href="#late-carrier-invoice">Late carrier invoice</Link>}
          {path === "/integrations/mcleod" && <Link href="#commission-export">Commission check</Link>}
          {commissions && <a href="#pay-run-test">Pay run test</a>}
          {test && <a href="#freight-test">3PL and 4PL test</a>}
          {commissions && <a href="#commission-budget">Payroll costs</a>}
          <a href="#example">{compare ? "Test both options" : technical ? "Example" : "Steps"}</a>
          {delivery && <><a href="#pod-software">Compare tools</a><a href="#pilot-check">Pilot check</a></>}
          <a href="#evidence">Evidence</a>
          <a href="#related">Related guides</a>
        </GuideIndex>
        {commissions && <><CommissionCalculator booking={focus.href}/><CommissionCases/><PracticalCheck subject="commission-reconciliation"/></>}
        {invoices && <><FieldForm name="invoice-dispute"/><Finding topic="carrier"/></>}
        {delivery && <><MorningReport/><FieldForm name="pod-request"/></>}
        {test && <FreightTest topic={test} booking={focus.href}/>}
        {compare && <ComparisonTable entry={entry} product={product}/>}
        {path === "/compare/margins-vs-tms" && <CommissionOptions className={`wrap chapter ${styles.compare}`}/>}
        {compare && <VendorCheck path={path}/>}
        <section className="wrap chapter ledger" id="example">
          <div>
            <p className="eyebrow">{compare ? "Buyer evaluation" : "Fictional example"}</p>
            <h2>{compare ? "Try the same test on both" : technical ? "At the freight desk" : entry.record}</h2>
          </div>
          <div className="ledger-text">
            <p>{entry.example}</p>
            {!compare && <ol className={styles.steps}>
              {entry.steps.map(([step, text], index) => <li key={step}>
                <span aria-hidden="true">0{index + 1}</span>
                <div><h3>{step}</h3><p>{text}</p></div>
              </li>)}
            </ol>}
          </div>
        </section>
        {delivery && <><DeliveryOptions/><DeliveryCheck/><FreightReplay check="signatures"/></>}
        <section className="wrap chapter ledger" id="evidence">
          <div><h2>{entry.decision[0]}</h2></div>
          <div className="ledger-text">
            <p>{entry.decision[1]}</p>
            {path === "/integrations/mcleod" && <Stack as="section" gap={3} hAlign="start" paddingBlockStart={4} id="commission-export">
              <Heading level={3}>Can we check freight broker commissions with a McLeod export?</Heading>
              <Text as="p">Start with a read-only comparison of one closed week. Check whether your McLeod edition can export the load IDs, shipper revenue and approved carrier costs. Match those records to payees, dated split agreements and prior settlements from payroll.</Text>
              <Text as="p">The documented McLeod installation covers dispatch at one brokerage. A payroll connection needs a separate review. Test a rebill and a shared load before deciding whether to connect live systems.</Text>
              <Link className="inline" hasUnderline href="/compare/margins-vs-tms#closed-week">Compare a TMS report with a closed pay run</Link>
              <Link className="inline" hasUnderline href="/margins/pricing#weekly-payees">Price a commission review by weekly payee count</Link>
            </Stack>}
            {path === "/compare/brain-os-vs-ai-assistants" && <GuideLink className="inline" href="/use-cases/freight-brokerage#tms-test">Score the same pickup change in three workflows</GuideLink>}
            <Context source={reference}/>
            {technical && <p className={styles.scope}>These capabilities describe one September 2026 deployment. Confirm access, permissions and availability for your own systems.</p>}
            <ul className={styles.links} id="related">
              <WorkflowReading path={path}/>
              {tool && <li><a href={toolPath(tool)}>{toolIndex[tool].title}<ArrowUpRight size={18}/></a></li>}
              <li><GuideLink href="/research/freight-operations">Freight research and calculations<ArrowUpRight size={18}/></GuideLink></li>
              {entry.sources.map(([text, href]) => <li key={href}><a href={href}>{text}<ArrowUpRight size={18} aria-hidden="true"/></a></li>)}
            </ul>
          </div>
        </section>
        <section className="wrap contact" id="contact">
          <div>
            <h2>{margins ? "Compare one closed week." : "Walk through a sample load."}</h2>
            <p className="lead">{margins ? "Bring a split rule and an anonymized statement." : technical ? "Choose a task and the systems your team uses to finish it." : "Bring a sample record and the decision your team needs to make."}</p>
          </div>
          <div className="actions">
            <a className="btn" href={focus.href} data-workflow={entry.label}>{focus.plan.title}</a>
            <a className="inline" href={group}>{label}<ArrowRight size={16} aria-hidden="true"/></a>
          </div>
        </section>
      </article>
    </main>
  </Frame>;
}

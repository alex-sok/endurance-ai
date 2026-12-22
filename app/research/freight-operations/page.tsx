import { Link } from "@astryxdesign/core/Link";
import { FinanceStudy } from "@/app/freight-review/finance-study";
import { ProviderStudy } from "@/app/freight-review/section";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { BlindReview } from "./blind-review";
import { DocumentTests } from "./document-tests";
import { ComponentChecks } from "./component-checks";
import { ReviewTests } from "./review-tests";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { ArticleByline, ArticleData, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { Citation } from "@/app/evidence/citation";
import { display, result, observations, download, studySources, studyPath as path } from "./analysis";
import ui from "../../evidence/pages.module.css";

export const metadata = pageMetadata(path);
const title = "Freight dispatch and commission benchmarks";
const chart = "/resources/freight-duplicate-loads.png";
const sourceNote = "/resources/freight-duplicate-loads.txt";
const fmt = (value: number) => value.toLocaleString("en-US");

export default function FreightResearch() {
  const url = SITE_URL + path;
  const [creations, voids] = observations[0].measures;
  const [frequency, exposure] = observations[1].measures;
  const focus = commercialMeeting("/research/freight-operations");
  return <Frame focus={focus} current="/case-studies">
    <ArticleData path={path} product="/" alsoAbout="/margins" headline={title} sources={studySources}/>
    <StructuredData graph={[{
      "@type": "Dataset", "@id": url + "#observations", name: title, url,
      description: publicPages[path].description, creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
      image: SITE_URL + chart,
      variableMeasured: observations.flatMap(item => item.measures.map(m => m[0])),
      isBasedOn: studySources.map(source => SITE_URL + source),
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: SITE_URL + download }],
    }]}/>
    <main id="main" className={ui.page}>
      <article>
        <DirectoryIntro path="/research/freight-operations">
          <nav className="eyebrow" aria-label="Breadcrumb"><GuideLink href="/case-studies">Case studies</GuideLink> / <span aria-current="page">Freight research</span></nav>
          <h1>{title}</h1>
          <p className="lead">The dispatch log shows {fmt(creations[1])} new orders among {fmt(creations[2])} recorded changes. In a separate freight broker commission audit, Margins flagged {fmt(frequency[1])} duplicate loads before payment. The rate was {display(frequency)} per {fmt(frequency[3])} priced loads. The sample contained {fmt(frequency[2])} priced loads at one brokerage.</p>
          <ArticleByline path={path}/>
          <nav className={ui.links} aria-label="Study sections">
            <a href="#dispatch">Dispatch</a><a href="#payroll">Commissions</a>
            <a href="#workload">Review workload</a><a href="#adoption">Participation</a><a href="#usage">Questions</a>
            <a href="#cite">Cite the findings</a><a href="#duplicate-loads-chart">Download chart</a>
            <a href="#observations">Methods and disclosure</a><a href="#tests">Four fictional tests</a>
            <Link href="#billing-study">12 billing charges</Link>
            <Link href="#payroll-study">Eight payroll lines</Link>
            <Link href="#provider-study">40 logistics decisions</Link>
            <a href="#document-tests">16 document images</a>
            <a href={download} download><Download size={17}/>Download the data · CSV</a>
          </nav>
        </DirectoryIntro>
        {observations.map(item => <section key={item.anchor} id={item.anchor} className="wrap chapter ledger">
          <div><p className="eyebrow">{item.product} · One operation</p>
            <h2>{item.title}</h2><p className="source-line">{item.window}</p>
          </div>
          <div className="ledger-text">
            {item.anchor === "dispatch" ? <p>In this dispatch study, <strong>{display(voids)}</strong> of the {fmt(voids[2])} new orders were later voided through brainOS. Order creation accounted for {display(creations)} of all {fmt(creations[2])} recorded changes.</p>
              : item.anchor === "payroll" ? <p>Estimated exposure per duplicate load was <strong>{"$" + result(exposure)}</strong>. Across 20 closed weekly runs, Margins flagged roughly {"$" + fmt(exposure[1])} in potential double payments for {fmt(exposure[2])} duplicate loads.</p> : null}
            <p>{item.method}</p>
            <dl className={ui.stats}>{item.measures.map(metric =>
              <div key={metric[0]} id={metric[6]}>
                <dt>{metric[0]}<small>{metric[4] === "USD" && "≈ $"}{fmt(metric[1])} ÷ {fmt(metric[2])}{metric[3] !== 1 && " × " + fmt(metric[3])}</small>
                  <Citation anchor={metric[6]} label={metric[0]} source={item.source}
                    text={`${item.product} at one freight brokerage · ${item.window}. ${metric[0]} · ${display(metric)}${metric[4] === "per 10,000" ? " per 10,000 loads" : ""} (${fmt(metric[1])} ÷ ${fmt(metric[2])}${metric[3] !== 1 ? " × " + fmt(metric[3]) : ""}). ${item.limit}`}/>
                </dt>
                <dd>{display(metric)}</dd>
              </div>)}</dl>
            <p>{item.interpretation}</p>
            <h3>Limits of the data</h3><p>{item.limit}</p>
            <h3>Repeat the check</h3><p>{item.check}</p>
            <a className={ui.source} href={item.source}>{item.sourceLabel}<ArrowUpRight size={17}/></a>
            {item.anchor === "payroll" && <GuideLink className={ui.source} href="/guides/freight-commission-audit#worksheet">
              Check a prior pay run with the commission workbook<ArrowUpRight size={17}/>
            </GuideLink>}
          </div>
        </section>)}
        <section id="cite" className="wrap chapter ledger">
          <div><h2>Cite the findings</h2></div>
          <div className="ledger-text">
            <h3><a className="inline" href="#dispatch">Dispatch activity at one brokerage</a></h3>
            <p>Endurance AI Labs recorded {fmt(creations[1])} new orders among {fmt(creations[2])} changes at one freight brokerage from September 21 through 11:09 a.m. Eastern on September 25, 2026. The team later voided {fmt(voids[1])} of those orders through brainOS.</p>
            <h3><a className="inline" href="#payroll">Potential duplicate payments</a></h3>
            <p>The brokerage flagged these loads before payment. The amount measures exposure when the run was checked. It cannot establish money recovered, net savings or an annual return.</p>
            <p>In a separate study of 20 closed weekly pay runs from March 29 through August 16, 2026, Endurance AI Labs found {fmt(frequency[1])} duplicate loads among {fmt(frequency[2])} loads priced at one brokerage. Potential duplicate payouts totaled approximately {"$" + fmt(exposure[1])}.</p>
            <figure id="duplicate-loads-chart" className={ui.figure}>
              <a href={chart} aria-label="View the full-size duplicate loads chart">
                <Image src={chart} alt="20 of 24,299 priced loads were duplicates at one brokerage, or 8.23 per 10,000." width={2400} height={1500} unoptimized/>
              </a>
              <figcaption>
                <strong>How to cite the rate</strong>
                <p>{fmt(frequency[1])} ÷ {fmt(frequency[2])} × 10,000 = {display(frequency)} per 10,000 priced loads. Count each load once, even if two people earned commission. This rate describes one brokerage.</p>
                <nav className={ui.links} aria-label="Download freight research">
                  <a href={chart} download><Download size={16}/>Chart · PNG</a>
                  <a href={sourceNote} download>Source note · TXT</a>
                  <a href={download} download>Calculations · CSV</a>
                </nav>
              </figcaption>
            </figure>
            <p>Use the copy button beside any result to include its calculation, observation window, limits and source link.</p>
            <p>Source · Endurance AI Labs, <cite>{title}</cite> (2026). Include the observation window and link to the relevant calculation when quoting a figure.</p>
          </div>
        </section>
        <section id="observations" className="wrap chapter ledger">
          <div><h2>How to use these figures</h2></div>
          <div className="ledger-text">
            <p>Endurance AI Labs makes brainOS and Margins. We calculated these figures from our own case studies. The underlying dispatch logs and payroll records are private. Readers can check the arithmetic from the published totals. We have no independent audit of the records to report.</p>
            <p>Each study covers a single operation and a different observation window. Compare each result with your own records using the same definitions. Do not combine the samples or extrapolate to the freight industry.</p>
            <p>The download contains aggregate figures and all ten calculations. Multiply each numerator by its multiplier and divide by its denominator before rounding. The original commission exposure was approximate.</p>
            <h3>How did a draft compare with a human plan?</h3>
            <p>In a separate December 2026 test, a freight planner counted 14 trucks for a shipment. The original brainOS draft called for 16 and a repeat test returned 14. The <GuideLink href="/case-studies/freight-load-planning" className="inline">packing list case study</GuideLink> includes the counts and explains what the comparison can establish.</p>
            <nav className={ui.links} aria-label="Research resources"><a href={download} download>Download CSV</a><GuideLink href="/case-studies">Case studies</GuideLink><GuideLink href="/margins/pricing">Price a weekly run</GuideLink><GuideLink href="/compare/margins-vs-tms">Test your TMS against a repeat</GuideLink><GuideLink href="/tools">Try the calculators</GuideLink></nav>
          </div>
        </section>
        <FinanceStudy/>
        <ProviderStudy/>
        <BlindReview/>
        <DocumentTests/>
        <ComponentChecks/>
        <ReviewTests/>
      </article>
      <section className="wrap contact"><h2>Compare a closed week.</h2><a className="btn" href={focus.href} data-workflow="Margins commission review">Review a pay run</a></section>
    </main>
  </Frame>;
}

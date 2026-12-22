import { commercialMeeting } from "@/app/book/commercial-meetings";
import { ArrowLeft, Download } from "lucide-react";
import { Citation } from "@/app/evidence/citation";
import { Frame } from "@/app/experience/frame";
import { PackingListCheck } from "./packing-list-check";
import { GuideLink } from "@/app/guides/guide-link";
import { ArticleByline, ArticleData, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { counts, download, gap, path, plan, planningLimit, planningSummary, replies, replyLimit, replySummary } from "./records";
import ui from "@/app/evidence/pages.module.css";
import css from "./planning.module.css";

const title = "Open-deck load planning from a packing list";
const url = SITE_URL + path;
const timing = "/brain-os/use-cases#before-after";
const dispatch = "/research/freight-operations#dispatch";
export const metadata = pageMetadata(path);

function TruckCounts() {
  return <figure className={css.figure}>
    <figcaption>Trucks proposed <span>One shipment</span></figcaption>
    <dl>{counts.map(([label, count]) => <div key={label}>
      <dt>{label}</dt><dd>{count}</dd>
      <dd aria-hidden="true" className={css.units}>
        {Array.from({ length: plan.initial }, (_, index) =>
          <span key={index} className={index >= count ? css.empty : index >= plan.reference ? css.extra : undefined}/>)}
      </dd>
    </div>)}</dl>
    <p>Each block represents one truck. The first draft exceeded the planner’s count by {gap(plan.initial)}.</p>
  </figure>;
}

export default function FreightLoadPlanning() {
  return <Frame current="/case-studies" focus={commercialMeeting("/case-studies/freight-load-planning")}>
    <ArticleData path={path} product="/" headline={title} sources={[timing, dispatch]}/>
    <StructuredData graph={[{
      "@type": "Dataset", "@id": url + "#results", name: title, url,
      description: publicPages[path].description, creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
      variableMeasured: ["Trucks proposed", "Absolute difference from planner (trucks)", "Messages sent", "Messages answered"],
      isAccessibleForFree: true, distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: SITE_URL + download }],
    }]}/>
    <main id="main" className={ui.page}>
      <article>
        <header className={`wrap directory-intro ${css.intro}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/case-studies"><ArrowLeft size={16} aria-hidden="true"/>Case studies</GuideLink> / Freight
            </nav>
            <h1>{title}</h1>
            <p className="lead">At one freight brokerage, planners paste a packing list into brainOS by Endurance AI Labs. The software drafts a truckload plan by trailer type and flags oversize or overweight pieces for review.</p>
            <ArticleByline path={path}/>
            <nav className={ui.links} aria-label="Study resources">
              <a href="#truck-count">Check the result</a>
              <a href="#packing-list">Try a packing list</a>
              <a href={download} download><Download size={17} aria-hidden="true"/>Download results (CSV)</a>
            </nav>
          </div>
          <TruckCounts/>
        </header>
        <section id="truck-count" className="wrap chapter ledger">
          <div><p className="eyebrow">One packing list</p><h2>Did the draft match the planner?</h2></div>
          <div className="ledger-text">
            <p>{planningSummary}</p>
            <h3>How did brainOS choose the trailer mix?</h3>
            <p>The brokerage supplied its own rules for flatbeds, step decks, double drops and lowboys. The planner checks each piece’s dimensions and weight against the proposed equipment. Deck height matters because it changes the height of the loaded trailer.</p>
            <p>Endurance changed the model handling the request and updated the planning instructions with the operator’s trailer rules. The planner also reviewed the instructions and corrected two deck heights. The repeat test covered the same shipment. The team did not isolate the effect of each change.</p>
            <h3>How we scored the count</h3>
            <p>We took the absolute difference between each proposed count and the planner’s count. The gap fell from {gap(plan.initial)} trucks to {gap(plan.repeat)}. The planner’s number was the reference for this check. We did not verify what the carrier dispatched or charged.</p>
            <p>Two plans can have the same truck count and assign different pieces to each trailer. A planner still needs to check the dimensions, units, orientation and trailer assignments against the original list.</p>
            <p>This study did not test 3D loading, axle weights, securement, route clearance or permit costs. If the brokerage needs those checks for a quote, ask for a separate demonstration with a planner.</p>
            <a className={ui.source} href={timing}>See the open-deck planner’s workflow</a>
            <Citation anchor="truck-count" label="Truck count comparison" text={planningSummary + " " + planningLimit}/>
          </div>
        </section>
        <PackingListCheck/>
        <section id="responses" className="wrap chapter ledger">
          <div><p className="eyebrow">Two days of messages</p><h2>Did the planner get an answer?</h2></div>
          <div className="ledger-text">
            <p>Long packing lists had previously timed out. {replySummary} The follow-up record shows {replies.sent - replies.answered} timeouts in that window.</p>
            <p>{replyLimit} We do not know how many distinct shipments those messages represent.</p>
            <Citation anchor="responses" label="Planner message responses" text={replySummary + " " + replyLimit}/>
            <h3>How long did planning take?</h3>
            <p>In an earlier account, a customer reported about two hours by hand and 30 seconds with brainOS for one truckload planning task. We have no measured end-to-end time for this December comparison, including human review.</p>
            <a className={ui.source} href={timing}>Read the earlier customer account</a>
          </div>
        </section>
        <section id="results" className="wrap chapter ledger">
          <div><p className="eyebrow">Source and method</p><h2>How to check a load planning tool</h2></div>
          <div className="ledger-text">
            <p>Endurance AI Labs builds brainOS. We reviewed an operator’s reported discrepancy, the repeat test and a message count recorded in the December 10, 2026 engineering follow-up. This is a first-party case study. The original shipment documents and messages remain private.</p>
            <p>The CSV contains the three truck counts and two message counts. Keep the samples separate. A single match cannot establish a typical accuracy rate, the number of trucks saved or a return on investment.</p>
            <h3>For a brokerage pilot</h3>
            <p>Set aside completed shipments before adjusting the tool. Have a planner record a count and a loading plan for each one before seeing the draft. Keep failed requests in the sample. Count each shipment once, even after a retry.</p>
            <p>Record whether the first draft matched the count, which assignments the planner changed, and how many minutes passed before sign-off. Compare that time and the cost of corrections with the same work done by hand.</p>
            <nav className={ui.links} aria-label="More freight evidence">
              <a href={dispatch}>Check dispatch order counts</a>
              <GuideLink href="/tools/ai-agent-roi">Include review costs</GuideLink>
              <GuideLink href="/use-cases/freight-brokerage">Freight workflows</GuideLink>
            </nav>
          </div>
        </section>
      </article>
      <section className="wrap contact">
        <h2>Review a sample packing list.</h2>
        <a className="btn" href={commercialMeeting("/case-studies/freight-load-planning").href} data-workflow="Freight load planning">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

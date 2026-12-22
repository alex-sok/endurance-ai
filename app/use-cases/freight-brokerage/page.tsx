import { Link } from "@astryxdesign/core/Link";
import { ShipmentDemo } from "@/app/freight-review/shipment-demo";
import { FreightOverview } from "@/app/freight-review/section";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DecisionCheck } from "@/app/buyer-resources/decision-check";
import { ArrowDown } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { IndustryMain } from "@/app/industry-resources/industry-main";
import { IndustryReading } from "@/app/industry-resources/reading";
import { dispatchChanges, dispatchTotal, studyPath } from "@/app/research/freight-operations/analysis";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { BillingExample } from "./billing-example";
import styles from "../showcase.module.css";
import freight from "./freight.module.css";

const path = "/use-cases/freight-brokerage";
export const metadata = pageMetadata(path);

const breadcrumbs = {
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Use cases", item: SITE_URL + "/use-cases" },
    { "@type": "ListItem", position: 2, name: "Freight brokerage", item: SITE_URL + path },
  ],
};

function DispatchChart() {
  const changes = dispatchChanges.toSorted((a, b) => b.value - a.value).slice(0, 5);
  const largest = changes[0]?.value;
  if (!largest) return null;

  return (
    <figure className={freight.chart}>
      <figcaption>Five most frequent changes in the TMS</figcaption>
      <ul>
        {changes.map(({ label, value }) => (
          <li key={label} className={label === "Orders created" ? freight.orders : undefined}>
            <span>{label}</span>
            <strong>{value}</strong>
            <div aria-hidden="true">
              <span style={{ width: `${(value / largest) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p>
        Nine people made {dispatchTotal} changes in total.{" "}
        <a className="inline" href={`${studyPath}#dispatch`}>See how we counted them</a>
      </p>
    </figure>
  );
}

export default function FreightBrokeragePage() {
  return (
    <Frame current="/use-cases" focus={commercialMeeting(path)} choices={[commercialMeeting("/brain-os/use-cases")]}>
      <StructuredData graph={[productPage(path, "/"), breadcrumbs]} />
      <IndustryMain>
        <section className="wrap guide-intro">
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Frame initializes the demo catalog on document load. */}
              <a href="/use-cases">Use cases</a> / <span aria-current="page">Freight brokerage</span>
            </nav>
            <h1>AI for freight brokers</h1>
            <p className="lead">
              brainOS by <GuideLink className="inline" href="/about">Endurance AI Labs</GuideLink> connects your transportation management system (TMS) with dispatch messages
              and delivery paperwork. Draft orders, find unbilled loads and see which charges
              still need a receipt.
            </p>
            <div className="actions">
              <button className="btn" data-demo="freight" data-page="loads">Try the freight demo</button>
              <a className="inline" href={commercialMeeting(path).href}>Book a walkthrough</a>
            </div>
            <p><Link className="inline" hasUnderline href="#provider-workflows">Explore five checks for brokers, 3PLs and 4PLs</Link></p>
          </div>
          <a className={styles.illustration} href="#load-608">
            <span className="model depot" aria-hidden="true" />
            <span className={styles.tag}>Review load 608 <ArrowDown size={15} aria-hidden="true" /></span>
          </a>
        </section>

        <section className={`wrap chapter ${styles.split}`} id="workflows" aria-labelledby="billing-title">
          <div className="ledger-text">
            <h2 id="billing-title">What can we bill today?</h2>
            <p>
              At one brokerage, brainOS prepares a morning list of delivered loads that still
              need billing, flags missing proof of delivery and identifies which carrier to contact.
            </p>
            <p>
              On sample load 608, the receiver’s signature clears the $2,400 freight charge.
              The $200 unloading fee needs its own receipt. Check the load number, amount and customer terms before adding the fee to the shipper invoice.
            </p>
            {/* The shared Frame binds dialogs and controls on a full document load. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="inline" href="/#how-it-works">Inspect the documents for load 608</a>
            <Link className="inline" hasUnderline href="/guides/unbilled-loads#unbilled-report">Check delivered loads against invoices and credits</Link>
            <Link className="inline" hasUnderline href="/pilots/freight-brokerage">Audit freight revenue leakage by charge</Link>
            <a className="inline" href="/brain-os/use-cases#before-after">See the brokerage’s daily workflow</a>
          </div>
          <BillingExample />
        </section>

        <FreightOverview/>
        <ShipmentDemo/>
        <section className="wrap chapter ledger" id="integrations">
          <div>
            <h2>Where dispatch uses AI</h2>
            <a className="inline" href="/brain-os/technical#tools">See the TMS integrations and controls</a>
            <div className={`model ${freight.truck}`} aria-hidden="true" />
          </div>
          <div className="ledger-text">
            <article>
              <h3>Draft an order from a load sheet</h3>
              <p>
                In one brokerage’s Microsoft Teams workflow, a dispatcher shares a load sheet.
                brainOS checks the previous trip in McLeod and applies the customer’s rules.
                The dispatcher reviews the draft in Teams before confirming the order.
              </p>
              <GuideLink className="inline" href="/guides/mcleod-order-entry">Check McLeod order entry and duplicate orders</GuideLink>
            </article>
            <article>
              <h3>Find a carrier for a lane</h3>
              <p>
                Ask who ran the lane before. Compare the equipment, last trip and contact details
                for each carrier, then decide who to call.
              </p>
            </article>
            <article>
              <h3>Answer a shipper’s status request</h3>
              <p>
                Compare the stop record, driver’s latest text and carrier’s email in one place.
                If the arrival times disagree, open the source messages before updating the shipper.
              </p>
              <GuideLink className="inline" href="/compare/brain-os-vs-ai-assistants">Compare a chat assistant with a connected dispatch workflow</GuideLink>
            </article>
          </div>
        </section>

        <section className={`wrap chapter ${styles.split}`} aria-labelledby="study-title">
          <div className="ledger-text">
            <h2 id="study-title">What one brokerage measured</h2>
            <p>
              From September 21 through 11:09 a.m. Eastern on September 25, 2026, five people
              created 94 orders with brainOS. The team later voided nine of those orders.
            </p>
            <a className="inline" href="/brain-os/use-cases">Read the dispatch case study</a>
            <a className="inline" href="/brain-os/use-cases#calculator">Estimate time savings for your team</a>
          </div>
          <DispatchChart />
        </section>

        <section className="wrap chapter ledger" id="compare">
          <div>
            <h2>Planning a pilot</h2>
            <GuideLink className="inline" href="/guides">Explore the freight guides</GuideLink>
            <p><GuideLink className="inline" href="/workflows#freight-brokerage">Try five freight workflows</GuideLink></p>
            <p><GuideLink className="inline" href="/integrations">Check your systems</GuideLink></p>
            <p><GuideLink className="inline" href="/compare#freight-brokerage">Compare freight software</GuideLink></p>
          </div>
          <div className="ledger-text">
            <article>
              <h3>What stops a draft from changing McLeod?</h3>
              <p>The first request produces a preview. brainOS is instructed to wait for the dispatcher’s approval. McLeod changes require a separate confirmation call. The tool checks for that call and cannot independently verify the human reply.</p>
              <a className="inline" href="/brain-os/technical#guard">Check permissions by role</a>
            </article>
            <article>
              <h3>Do we need to change our TMS?</h3>
              <p>
                brainOS connects to the system you already use. Start by checking which records
                your TMS makes available, who can read them and which changes need approval.
                One way to test the fit is to compare a read-only billing list with the one your
                team prepares by hand.
              </p>
              <GuideLink className="inline" href="/guides/unbilled-loads">Build an unbilled loads report</GuideLink>
            </article>
            <article>
              <h3>Can brainOS plan open-deck freight from a packing list?</h3>
              <p>Paste the packing list to get a draft by trailer type. In one test, the first brainOS draft proposed 16 trucks. A repeat matched the planner’s 14. The planner still checks each piece against the proposed trailer.</p>
              <GuideLink className="inline" href="/case-studies/freight-load-planning">Check the truck counts and try a packing list</GuideLink>
            </article>
            <article>
              <h3>Which carriers need a request for proof of delivery?</h3>
              <p>At one brokerage, brainOS lists delivered loads missing a POD after more than three days and names the carrier to contact. Staff review the email before it goes out and check the signed page before invoicing.</p>
              <GuideLink className="inline" href="/workflows/proof-of-delivery">Try the morning report and test a missing signature</GuideLink>
            </article>
            <article>
              <h3>Can we catch duplicate commissions without losing valid splits?</h3>
              <p>
                Margins is Endurance AI Labs’ separate product for freight broker commissions. It checks each
                broker’s share against prior weekly pay runs, blocks exact repeats and sends changed amounts to payroll for review.
              </p>
              <a className="inline" href="/margins">Explore freight broker commission software</a>
              <p><GuideLink className="inline" href="/workflows/commission-reconciliation">Test a shared load against two pay runs</GuideLink></p>
            </article>
          </div>
        </section>

        <DecisionCheck name="comparison"/>
        <IndustryReading industry="freight-brokerage"/>
        <section className="wrap contact" id="contact">
          <div>
            <h2>Supercharge your logistics ops</h2>
            <p className="lead">Bring your TMS name and the step that holds up billing.</p>
          </div>
          <div className="actions">
            <a className="btn" href={commercialMeeting("/brain-os/use-cases").href}>Check a dispatch order</a>
            <a className="btn ghost" href="/pricing#compare">Compare products</a>
          </div>
        </section>
      </IndustryMain>
    </Frame>
  );
}

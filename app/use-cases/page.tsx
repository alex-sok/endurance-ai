import { pageMetadata } from "@/lib/seo";
import { sectors, hubPath } from "@/lib/industry-pages";
import { IndustryLinks } from "../industry-resources/navigation";
import { GuideLink } from "../guides/guide-link";
import { Frame, EndSection } from "../experience/frame";
import { industries } from "../landing/industries";
import { CornerDownRight, Building2, CarFront, DraftingCompass, Factory, Flag, HardHat, Truck, Wrench, Zap } from "lucide-react";

export const metadata = pageMetadata("/use-cases");

const cases = {
  logistics: {
    Icon: Truck, question: "Can we bill this delivery?",
    label: "Shipper Billing", app: "billing",
    rows: [["Proof of delivery", "Signed"], ["Unloading fee", "$200"]],
    answer: "Get the unloading receipt before billing.",
  },
  construction: {
    Icon: HardHat, question: "Are we billing enough?",
    label: "WIP Schedules", app: "cn-wip-close",
    rows: [["Earned at 68% complete", "$102,000"], ["Billed to date", "$90,000"]],
    answer: "The crew has earned $12,000 more than the team has billed.",
  },
  manufacturing: {
    Icon: Factory, question: "Did the entire order arrive?",
    label: "Supplier Invoice Match", app: "supplier-match",
    rows: [["Supplier invoice", "500 castings"], ["Receiving log", "480 castings"]],
    answer: "Verify the 20 missing castings before paying.",
  },
  "real-estate": {
    Icon: Building2, question: "Which opportunities fit the fund?",
    label: "Broker Intake to IC Memo", app: "re-deal-screen-underwrite-ic",
    rows: [["Broker inbox", "14 emails"], ["Unique deals", "12"]],
    answer: "Seven fit the mandate. One needs more information.",
  },
  "auto-dealerships": {
    Icon: CarFront, question: "Which claims need follow-up?",
    label: "Warranty Recovery", app: "ad-warranty",
    rows: [["Claim 274", "Missing notes"], ["Second claim", "$80 short"]],
    answer: "Request the technician’s notes and check the payment gap.",
  },
  "architecture-firms": {
    Icon: DraftingCompass, question: "What belongs in this proposal?",
    label: "RFP & RFQ Response Builder", app: "rfp",
    rows: [["Civic projects", "3"], ["Staff résumés", "2"]],
    answer: "Keep the library proposal within twelve pages.",
  },
  "golf-courses": {
    Icon: Flag, question: "Can we fill the empty tee time?",
    label: "Tee Sheet Recovery", app: "tee-sheet",
    rows: [["Saturday cancellation", "4 spots"], ["Waitlist matches", "2 groups"]],
    answer: "Offer the time to the first group on the waiting list.",
  },
  energy: {
    Icon: Zap, question: "Can the crew close this inspection?",
    label: "Inspection Closeout", app: "inspection",
    rows: [["Completion photos", "2 missing"], ["Supervisor signature", "Pending"]],
    answer: "Keep the inspection at Site 17 open until both arrive.",
  },
  facilities: {
    Icon: Wrench, question: "Are these separate work orders?",
    label: "Work Order Triage", app: "triage",
    rows: [["Lobby leak", "3 reports"], ["Maintenance jobs", "1"]],
    answer: "Route one work order to maintenance and link all three reports.",
  },
} as const;

export default function UseCases(){
  return <Frame current="/use-cases">
    <main id="main">
      <div className="wrap directory-intro">
        <h1>Brain OS use cases</h1>
        <p className="lead">Try sample workflows across twelve industries, from freight billing to construction job costing. Explore setup guides and compare the options for your team.</p>
        <a className="inline" href="#industries">Browse all industry guides ↓</a>
      </div>
      <section className="wrap sectors-list" aria-label="Industry examples">
        {Object.keys(cases).map(key=>{
          const id=key as keyof typeof cases;
          const item=industries.find(i=>i.id===id)!;
          const {Icon,question,answer,label,app,rows}=cases[id];
          const sector=sectors.find(item=>item.slug===id);
          return <details key={id} id={id} name="sector" open={id==="logistics"}>
            <summary><span><Icon size={19} strokeWidth={1.55}/>{item.label}</span><span>{question}</span></summary>
            <div className="sector-detail">
              <div><h2>{item.title}</h2><p className="lead">{item.copy}</p>
                <p className="source-line">{item.examples.join(" · ")}</p>
                {id === "logistics" && <>
                  <GuideLink className="inline" href="/use-cases/freight-brokerage">AI for freight brokers</GuideLink>
                  <p><a className="inline" href="/logistics/new/">Freight marketplace for shippers and carriers</a></p>
                </>}
                {id === "manufacturing" && <a className="inline" href="/financial-ops">Invoice matching in Financial Ops</a>}
                {sector && <p><a className="inline" href={hubPath(sector)}>{sector.name} workflows and guides</a></p>}
              </div>
              <div className="mini-result case-record">
                <div className="screen-bar"><Icon size={16} aria-hidden="true"/>{label}<span>Sample</span></div>
                <dl>{rows.map(([field, value]) =>
                  <div key={field}><dt>{field}</dt><dd>{value}</dd></div>
                )}</dl>
                <p><CornerDownRight size={16} aria-hidden="true"/>{answer}</p>
                <div className="actions">
                  <button data-app={app} className="quiet">Explore workflow</button>
                  <a className="inline" href="/book" data-workflow={label}>Book a walkthrough</a>
                </div>
              </div>
            </div>
          </details>;
        })}
      </section>
      <IndustryLinks />
      <section className="wrap chapter app-invite">
        <p>Explore the complete catalog of workflows and integrations.</p>
        <button className="btn ghost" data-catalog="">Browse the App Store</button>
      </section>
      <EndSection title="See what changes in practice."/>
    </main>
  </Frame>;
}

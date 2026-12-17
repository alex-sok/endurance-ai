import { Frame, EndSection } from "../experience/frame";
import { industries } from "../landing/industries";
import { Boxes, Building2, CarFront, DraftingCompass, Factory, Flag, HardHat, Truck, Wrench, Zap } from "lucide-react";

export const metadata = {title:"Brain OS use cases — Endurance AI Labs", description:"Explore everyday decisions across nine industries, with working examples from the Brain OS App Store.",alternates:{canonical:"https://endurancelabs.ai/use-cases"}};

const cases = {
  logistics: [Truck, "Can we bill this delivery?", "The delivery is signed. The $200 unloading fee still needs a receipt.", "Shipper Billing", "billing"],
  construction: [HardHat, "Are we billing enough?", "The project is 68% complete. The crew has earned $102,000, but the team has billed $90,000.", "WIP Schedules", "cn-wip-close"],
  manufacturing: [Factory, "Did the entire order arrive?", "The invoice lists 500 castings. Receiving recorded 480. Verify the difference before paying.", "Supplier Invoice Match", "supplier-match"],
  "real-estate": [Building2, "Which opportunities fit the fund?", "Fourteen emails describe twelve deals. Seven fit the mandate. One needs more information.", "Broker Intake to IC Memo", "re-deal-screen-underwrite-ic"],
  "auto-dealerships": [CarFront, "Which claims need follow-up?", "Claim 274 needs the technician’s notes. A second claim shows an $80 shortfall.", "Warranty Recovery", "ad-warranty"],
  "architecture-firms": [DraftingCompass, "What belongs in this proposal?", "The library brief calls for three civic projects and two staff résumés in twelve pages.", "RFP & RFQ Response Builder", "rfp"],
  "golf-courses": [Flag, "Can we fill the empty tee time?", "A Saturday foursome canceled. Two groups on the waiting list requested that time.", "Tee Sheet Recovery", "tee-sheet"],
  energy: [Zap, "Can the crew close this inspection?", "Site 17 still needs two completion photos and the supervisor’s signature.", "Inspection Closeout", "inspection"],
  facilities: [Wrench, "Are these separate work orders?", "Three occupants reported the same leak in the lobby. Route one job to maintenance.", "Work Order Triage", "triage"],
} as const;

export default function UseCases(){
  return <Frame current="/use-cases">
    <main id="main">
      <div className="wrap directory-intro">
        <h1>Use cases</h1>
        <p className="lead">Start with a question your team asks every day.</p>
      </div>
      <section className="wrap sectors-list" aria-label="Industry examples">
        {Object.keys(cases).map(key=>{
          const id=key as keyof typeof cases;
          const item=industries.find(i=>i.id===id)!;
          const [Icon,question,answer,label,app]=cases[id];
          return <details key={id} id={id} name="sector" open={id==="logistics"}>
            <summary><span><Icon size={19} strokeWidth={1.55}/>{item.label}</span><span>{question}</span></summary>
            <div className="sector-detail">
              <div><h2>{item.title}</h2><p className="lead">{item.copy}</p>
                <p className="source-line">{item.examples.join(" · ")}</p>
              </div>
              <div className="mini-result"><div className="screen-bar"><Boxes size={16}/>{label}<span>Sample</span></div>
                <p>{answer}</p><button data-app={app} className="quiet">Explore workflow</button>
              </div>
            </div>
          </details>;
        })}
      </section>
      <section className="wrap chapter app-invite">
        <p>Explore the complete catalog of workflows and integrations.</p>
        <button className="btn ghost" data-catalog="">Browse the App Store</button>
      </section>
      <EndSection title="See what changes in practice."/>
    </main>
  </Frame>;
}

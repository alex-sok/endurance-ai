import { commercialMeeting } from "@/app/book/commercial-meetings";
import { pageMetadata } from "@/lib/seo";
import { Frame, EndSection } from "../experience/frame";
import { Maximize2 } from "lucide-react";
import { walkthroughNames, walkthroughPath, walkthroughs } from "@/lib/walkthroughs";
import styles from "../walkthroughs/walkthrough.module.css";

export const metadata = pageMetadata("/demos");

const desks = [
  {name:"Logistics", key:"freight", model:"truck", company:"Logistics Brokerage", file:"freight.html", task:"loads", title:"Follow a load.", copy:"Trace a shipment from dispatch to delivery. Open the load record to check its stops and paperwork.", app:"billing", label:"Shipper billing"},
  {name:"Construction", key:"construction", model:"excavator", company:"Canyon Ridge", file:"construction/index.html", task:"wip", title:"Reconcile a job.", copy:"Review the work in progress schedule. Compare earned revenue, remaining costs, and billing for each project.", app:"cn-wip-close", label:"WIP schedules"},
  {name:"Real estate", key:"realEstate", model:"block", company:"Blackwater Partners", file:"real-estate.html", task:"pipeline", title:"Screen an acquisition.", copy:"Open a deal in the pipeline. Check the property against the investment mandate and review its underwriting.", app:"re-deal-screen-underwrite-ic", label:"Deal screening"},
  {name:"Dealerships", key:"dealer", model:"car", company:"Suncrest Motor Group", file:"dealership.html", task:"operations", title:"Find a funding delay.", copy:"See which deals are waiting on paperwork and identify the next person who needs to follow up.", app:"ad-warranty", label:"Warranty recovery"}
];
export default function DemoLibrary(){
  return <Frame current="/demos" focus={commercialMeeting("/demos")}>
    <link rel="preload" as="image" href="/assets/models-compact.webp" media="(max-width: 720px)" fetchPriority="high" />
    <link rel="preload" as="image" href="/assets/models.webp" media="(width > 720px)" fetchPriority="high" />
    <main id="main">
      <div className="wrap directory-intro">
        <h1>Try BrainOS</h1>
        <p className="lead">Four working demos. Sample records, no account required.</p>
      </div>
      <section className="wrap desk-browser" data-switcher="" aria-label="Interactive workspaces">
        <div className="sectors" role="group" aria-label="Choose an industry">
          {desks.map((d,i)=><button key={d.key} data-switch={i} aria-controls={d.key} aria-pressed={i===0}>
            <span className={'model '+d.model} aria-hidden="true"/><strong>{d.name}</strong>
          </button>)}
        </div>
        <div aria-live="polite">
          {desks.map((d,i)=><div className="start-desk" hidden={i!==0} key={d.key} data-panel={i} id={d.key}>
            <div><p className="eyebrow ribbon-label">{d.company}</p><h2>{d.title}</h2><p className="lead">{d.copy}</p></div>
            <div className="desk-actions">
              <button className="btn" data-demo={d.key} data-page={d.task}>Open workspace</button>
              <a className="btn ghost" target="_blank" rel="noopener" href={`/demos/${d.file}#${d.task}`}><Maximize2 size={14}/> Full screen</a>
              <button className="inline" data-app={d.app}>Try {d.label.toLowerCase()}</button>
              {d.key==="realEstate"?<a className="btn ghost" href="/demos/distress">Open Distress Monitor</a>:null}
            </div>
          </div>)}
        </div>
      </section>
      <section className={`wrap chapter ${styles.library}`} id="walkthroughs">
        <p className="eyebrow">Screens and transcripts</p>
        <h2>Follow a sample record</h2>
        <div className={styles.links}>
          {walkthroughNames.map(slug => <a key={slug} href={walkthroughPath(slug)}>
            <span>{walkthroughs[slug].name}</span><strong>{walkthroughs[slug].title}</strong>
          </a>)}
        </div>
      </section>
      <section className="wrap chapter demo-extras">
        <h2>More to explore</h2>
        <div className="demo-links">
          <a href="/brain/demo"><strong>Ask BrainOS</strong><span>Follow a question to its sources.</span></a>
          <a href="/brain-os"><strong>Industry console</strong><span>Explore operations across seven industries.</span></a>
          <a href="/margins"><strong>Margins</strong><span>Trace an agent’s commission from load to statement.</span></a>
          <a href="/demos/distress"><strong>Distress Monitor</strong><span>Track agency DSCR stress and distressed apartment metros.</span></a>
        </div>
      </section>
      <section className="wrap chapter app-invite"><p>Prefer to explore one task at a time?</p><button className="btn ghost" data-catalog="">Browse all workflows</button></section>
      <EndSection booking={commercialMeeting("/demos").href} title="Try it with your team." signup/>
    </main>
  </Frame>;
}

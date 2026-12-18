import { Citation } from "@/app/evidence/citation";
import { ArrowUpRight, Download, ShieldCheck } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/trust");
const sections = [
  {
    id: "access", title: "Who can see which records?",
    evidence: "In the documented freight deployment, dispatch, billing and leadership have separate permissions. Dispatch can read shipment information. Billing and leadership have additional financial access. Some settlement and commission permissions depend on the operation.",
    verify: "Request an access matrix for each role, channel and connected account. Test the same shipment as a dispatcher and a billing user. Check that a restricted user cannot retrieve the financial data through a summary.",
    links: [["Role permissions and controls", "/brain-os/technical#guard"], ["Teams conversations", "/integrations/microsoft-teams"]],
  },
  {
    id: "approval", title: "Can Brain OS make changes without a person?",
    evidence: "For a chat request to change a McLeod record at the reference brokerage, the first call returns a draft. Writing the change requires a separate confirmation call. The assistant is instructed to wait for human approval. The connector checks the call and cannot verify the person’s decision. Email relies on a draft-first instruction. Scheduled tasks can run separately.",
    verify: "List every action as read, draft, confirmed write or scheduled job. Ask which controls the software enforces. Test a rejected change, an expired permission and a scheduled run using sample records before authorizing live writes.",
    links: [["Connector permissions and email limits", "/brain-os/technical#tools"], ["Scheduled work", "/brain-os/technical#jobs"]],
  },
  {
    id: "audit", title: "How do operators stop and trace an action?",
    evidence: "At the reference brokerage, requested actions were logged against the requester. The pause control covers system writes, driver texts and load board posts, including scheduled work. The pause switch does not cover email. Leadership or a maintainer releases the pause. An outbound financial warning does not block delivery of a message. It alerts the user so they can check the answer.",
    verify: "Demonstrate the stop control on the proposed integration and verify that a queued write stays stopped. Inspect a sample audit entry. Name the person responsible for investigating and correcting a completed action in the source system.",
    links: [["Approval, audit and pause behavior", "/brain-os/technical#guard"], ["Dispatcher activity records", "/brain-os/use-cases#actions"]],
  },
  {
    id: "data", title: "Where does data go, and what security terms apply?",
    evidence: "Endurance makes no certification claim in this guide. Request security reports for your proposed environment and check what each report covers. Data location, model access, retention and deletion are deployment decisions. The public technical guide documents one configuration. A buyer needs written terms for the proposed environment, including any model provider’s handling of prompts and files.",
    verify: "Ask for the data flow from source to model, logs and backups. Confirm hosting region, providers, training terms, retention periods, deletion owner and incident contact.",
    links: [["Architecture review questions", "/brain-os/technical#runs"], ["Documented limits", "/brain-os/technical#limits"]],
  },
  {
    id: "deployment", title: "Which integrations are available?",
    evidence: "One brokerage used McLeod, Teams, Truckstop and Highway. The construction example in the technical guide was in development in autumn 2026. The other industry integration plans describe proposed read-only tests. A demo does not confirm availability in your environment.",
    verify: "Confirm your software edition and access options. Record who owns credentials, how current the records must be and which actions are supported. Test a missing permission and a stale record before moving beyond reads.",
    links: [["Software compatibility", "/compatibility"], ["Five freight connections", "/integrations"], ["Other implementation contexts", "/brain-os/technical#travels"]],
  },
  {
    id: "pilot", title: "How long did the freight brokerage take to roll out Brain OS?",
    evidence: "At the reference freight broker, the implementation took nine weeks from the start of read access to company access. The separate Margins pilot compares a pay run over two to three days. These are different scopes. Confirm the schedule and cost for your own deployment.",
    verify: "Choose one workflow, an owner and a closed example with a known correction. Agree on the expected result and failure conditions. Ask for a written quote covering usage, integrations, workflow apps and onboarding. Keep any implementation credit separate from any mispayment credit until the quote explains their interaction.",
    links: [["Brain OS rollout timeline", "/brain-os/use-cases#rollout"], ["Margins pilot", "/margins#pilot"], ["Margins pricing terms", "/margins/pricing"], ["Compare product pricing", "/pricing#compare"]],
  },
];

export default function TrustCenter() {
  return <Frame current="/trust">
    <StructuredData graph={[productPage("/trust", "/")]}/>
    <main id="main" className={ui.page}>
      <header className="wrap directory-intro">
        <p className="eyebrow">Endurance AI Labs · December 17, 2026</p>
        <h1>Buyer trust center</h1>
        <p className="lead">Review how one freight team controlled access, approved changes and paused automation. Use the checklist to document what your own Brain OS or Margins deployment needs.</p>
        <a className={ui.source} href="/resources/buyer-review.txt" download><Download size={18}/>Download the buyer checklist</a>
        <nav className={ui.links} aria-label="Review topics">
          {sections.map(({ id }, i) => <a href={"#" + id} key={id}>{["Access", "Approvals", "Audit", "Data", "Integrations", "Pilot"][i]}</a>)}
        </nav>
      </header>
      {sections.map((section, i) => <section className="wrap chapter ledger" key={section.id} id={section.id}>
        <div><p className="eyebrow">0{i + 1} / Buyer review</p><h2>{section.title}</h2></div>
        <div className="ledger-text">
          <p>{section.evidence}</p>
          <Citation anchor={section.id} label={section.title}
            text={"Buyer trust center · " + section.evidence} source={section.links[0][1]}/>
          <h3><ShieldCheck size={19} aria-hidden="true"/> What to verify</h3><p>{section.verify}</p>
          <ul className={ui.reading}>{section.links.map(([name, href]) => <li key={href}>
            <a href={href}>{name}<ArrowUpRight size={17}/></a>
          </li>)}</ul>
        </div>
      </section>)}
      <section className="wrap contact">
        <div><h2>Plan a review with your team.</h2><GuideLink href="/tools" className="inline">Try the sample worksheets</GuideLink></div>
        <a className="btn" href="/book" data-workflow="Access and implementation review">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

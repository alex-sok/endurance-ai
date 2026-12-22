import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { Citation } from "@/app/evidence/citation";
import { ArrowUpRight, Download, ShieldCheck } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/trust");
const sections = [
  {
    id: "access", label: "Access", title: "Who can see which records?",
    evidence: "In the documented freight deployment, dispatch, billing and leadership have separate permissions. Dispatch can read shipment information. Billing and leadership have additional financial access. Some settlement and commission permissions depend on the operation.",
    verify: "Request an access matrix for each role, channel and connected account. Test the same shipment as a dispatcher and a billing user. Check that a restricted user cannot retrieve the financial data through a summary.",
    links: [["Role permissions and controls", "/brain-os/technical#guard"], ["Teams conversations", "/integrations/microsoft-teams"]],
  },
  {
    id: "approval", label: "Approvals", title: "Can brainOS make changes without a person?",
    evidence: "For a chat request to change a McLeod record at the reference brokerage, the first call returns a draft. Writing the change requires a separate confirmation call. The assistant is instructed to wait for human approval. The connector checks the call and cannot verify the person’s decision. Email relies on a draft-first instruction. Scheduled tasks can run separately.",
    verify: "List every action as read, draft, confirmed write or scheduled job. Ask which controls the software enforces. Test a rejected change, an expired permission and a scheduled run using sample records before authorizing live writes.",
    links: [["Connector permissions and email limits", "/brain-os/technical#tools"], ["Scheduled work", "/brain-os/technical#jobs"]],
  },
  {
    id: "audit", label: "Audit and pause", title: "Does brainOS have an audit log and a kill switch?",
    evidence: "Any operator could shut off automated writes if an agent made a bad change. The command “pause writes” stopped record changes, driver texts and load board posts, including scheduled work. The brainOS audit log linked each requested action to the person who asked for it. The pause switch does not cover email. Only leadership or a maintainer could resume writes. A financial warning does not block an outgoing message.",
    verify: "Test the pause control with a queued change in a sandbox. Check the original record while paused, inspect the audit log and have an authorized person resume. Confirm what happens to queued work and which channels need a separate stop procedure.",
    links: [["Approval, audit and pause behavior", "/brain-os/technical#guard"], ["Dispatcher activity records", "/brain-os/use-cases#actions"]],
  },
  {
    id: "recovery", label: "Failure recovery", title: "How do you catch a silent AI agent failure?",
    evidence: "Check the saved record against the approved change. In the sample McLeod order, the dispatcher expects a 10:30 a.m. pickup. If the agent reports success but McLeod still shows 8:00 a.m., keep the task open. Check the order ID and audit log before retrying so a delayed response doesn’t lead to a duplicate order.",
    verify: "In a test system, interrupt the response after a save. Ask the operator to find the original order, resolve any mismatch and show that exactly one correct record remains. Record who handles the exception and how long the correction takes.",
    links: [["Check the sample appointment", "/guides/mcleod-order-entry"], ["Review the McLeod connector", "/integrations/mcleod"]],
  },
  {
    id: "data", label: "Data", title: "Where does data go, and what security terms apply?",
    evidence: "Endurance makes no certification claim in this guide. Request security reports for your proposed environment and check what each report covers. Data location, model access, retention and deletion are deployment decisions. The public technical guide documents one configuration. A buyer needs written terms for the proposed environment, including any model provider’s handling of prompts and files.",
    verify: "Ask for the data flow from source to model, logs and backups. Confirm hosting region, providers, training terms, retention periods, deletion owner and incident contact.",
    links: [["Architecture review questions", "/brain-os/technical#runs"], ["Documented limits", "/brain-os/technical#limits"]],
  },
  {
    id: "deployment", label: "Integrations", title: "Which integrations are available?",
    evidence: "One brokerage used McLeod, Teams, Truckstop and Highway. The construction example in the technical guide was in development in autumn 2026. The other industry integration plans describe proposed read-only tests. A demo does not confirm availability in your environment.",
    verify: "Confirm your software edition and access options. Record who owns credentials, how current the records must be and which actions are supported. Test a missing permission and a stale record before moving beyond reads.",
    links: [["Software compatibility", "/compatibility"], ["Five freight connections", "/integrations#freight"], ["Other implementation contexts", "/brain-os/technical#travels"]],
  },
  {
    id: "pilot", label: "Pilot", title: "How long did the freight brokerage take to roll out brainOS?",
    evidence: "At the reference freight broker, the implementation took nine weeks from the start of read access to company access. The separate Margins pilot compares a pay run over two to three days. These are different scopes. Confirm the schedule and cost for your own deployment.",
    verify: "Choose one workflow and one owner. Run the same cases through the current process and the pilot. Compare completion rates, incorrect actions, review time and cost per verified task. Agree on what would stop the rollout before running the test.",
    links: [["brainOS rollout timeline", "/brain-os/use-cases#rollout"], ["Try a read-only pilot kit", "/pilots"], ["Calculate AI agent ROI", "/tools/ai-agent-roi"], ["Margins pilot", "/margins#pilot"], ["Margins pricing terms", "/margins/pricing"], ["Compare product pricing", "/pricing#compare"]],
  },
];

export default function TrustCenter() {
  const focus = commercialMeeting("/trust");
  return <Frame focus={focus} current="/trust">
    <StructuredData graph={[{
      ...productPage("/trust", "/"),
      "@type": "FAQPage",
      mainEntity: sections.map(({ id, title, evidence }) => ({
        "@type": "Question", name: title, url: SITE_URL + "/trust#" + id,
        acceptedAnswer: { "@type": "Answer", text: evidence },
      })),
    }]}/>
    <main id="main" className={ui.page}>
      <DirectoryIntro path="/trust">
        <h1>Buyer trust center</h1>
        <p className="source-line">Endurance AI Labs, <time dateTime="2026-12-17">December 17, 2026</time></p>
        <p className="lead">At one freight brokerage, the control that paused writes was available to any operator. Only leadership or a maintainer could turn writes back on. Use the checklist to test those controls in your own workflow.</p>
        <a className={ui.source} href="/resources/buyer-review.txt" download><Download size={18}/>Download the buyer checklist</a>
        <nav className={ui.links} aria-label="Review topics">
          {sections.map(({ id, label }) => <a href={"#" + id} key={id}>{label}</a>)}
        </nav>
      </DirectoryIntro>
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
        <a className="btn" href={focus.href} data-workflow="Access and implementation review">{focus.plan.title}</a>
      </section>
    </main>
  </Frame>;
}

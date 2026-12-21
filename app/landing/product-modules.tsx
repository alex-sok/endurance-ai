import { Stack } from "@astryxdesign/core/Stack";
import { Relay } from "@lucasmarkes/hairline/react";
import {
  ArrowRight, ArrowUpRight, CalendarDays, ClipboardList, Database,
  FileSearch, KeyRound, ListChecks, ShieldCheck, UserRoundCheck,
} from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";

const examples = [
  { label: "Manufacturing", app: "shortages" },
  { label: "Construction", app: "cn-addenda" },
  { label: "Architecture", app: "drawing-review" },
];

export function IndustryDemos() {
  return (
    <section className="pm-demos" id="demos" aria-labelledby="demos-title">
      <Stack className="pm-width" direction="horizontal" vAlign="center" hAlign="between">
        <h2 id="demos-title">Try a sample in your industry</h2>
        {examples.map(({label, app}) =>
          <button type="button" key={app} data-app={app} aria-haspopup="dialog">{label}<ArrowUpRight aria-hidden="true"/></button>)}
        <GuideLink href="/use-cases" aria-label="Explore all industries">Explore all<ArrowRight aria-hidden="true"/></GuideLink>
      </Stack>
    </section>
  );
}

export function Founders() {
  return (
    <section id="belief" className="pm-section" aria-labelledby="mission-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="mission-title">The morning after the demo</h2>
        <p className="pm-intro">In 2024, Ramzy built an AI prototype at his real estate firm. Getting it to work once raised a harder question. Could his team use it the next morning without him in the room?</p>
        <Stack className="pm-grid" gap={0}>
          <article>
            <Stack paddingInline={6} paddingBlockStart={6} gap={1}>
              <h3>Ramzy Azar</h3>
              <p>Co-founder &amp; COO</p>
            </Stack>
            <Stack className="pm-caption">
              <p>Ramzy brought the problem to Alex. Today he draws on his experience as a real estate private equity principal to lead operations and finance at Endurance.</p>
            </Stack>
          </article>
          <article>
            <Stack paddingInline={6} paddingBlockStart={6} gap={1}>
              <h3>Alex Sok</h3>
              <p>Co-founder &amp; CEO</p>
            </Stack>
            <Stack className="pm-caption">
              <p>Alex started in an AI research lab in 2018. He went on to lead AI product teams in wealth management and legal services.</p>
            </Stack>
          </article>
          <article>
            <Stack paddingInline={6} paddingBlockStart={6} gap={1}>
              <h3>Sid Bhambhani</h3>
              <p>Co-founder &amp; CTO</p>
            </Stack>
            <Stack className="pm-caption">
              <p>Sid has spent 25 years building software. He founded and sold a software company and now leads engineering at Endurance.</p>
            </Stack>
          </article>
        </Stack>
        <Stack as="nav" direction="horizontal" className="pm-explore" aria-label="About Endurance">
          <a className="inline" href="/about">Meet Endurance</a>
          <a className="inline" href="/values">Our core values</a>
        </Stack>
      </Stack>
    </section>
  );
}

const steps = [
  [CalendarDays, "The first 30 minutes", "Walk Alex or Ramzy through a job you finished. Where did someone have to stop and check?"],
  [FileSearch, "Two weeks on site", "If we work together, we sit with your team and follow the job across screens, emails and conversations. We measure what it takes today."],
  [ClipboardList, "An eight-step roadmap", "Back in the lab, we rank the opportunities by expected return. You see the cost and projected savings for each step before you commit to a build."],
  [ListChecks, "The first build", "We build the first step and run it against finished jobs. Your team checks the result. Does it still save time once you’ve made the corrections?"],
] as const;

export function Delivery() {
  return (
    <section className="pm-section pm-enterprise" id="work" aria-labelledby="work-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="work-title">How we work with you</h2>
        <p className="pm-intro">The person who catches a mistake can usually tell you where to look for it. That’s who we sit with first.</p>
        <Stack className="pm-specs" gap={0}>
          <Stack className="pm-spec-nav" gap={0} hAlign="start">
            <h3>One job from start to finish</h3>
            <p>What would your team need to see to trust brainOS with the next one?</p>
            <Relay className="pm-relay" theme="dark" intensity={0.35} label="One job connects several people and records."/>
            <a className="inline" href="/book" data-workflow="Workflow assessment">Book a walkthrough</a>
            <GuideLink className="inline" href="/enterprise">Plan a rollout</GuideLink>
          </Stack>
          <ul>
            {steps.map(([Icon,title,description]) =>
              <li key={title}>
                <h3><Icon aria-hidden="true"/>{title}</h3>
                <p>{description}</p>
              </li>)}
          </ul>
        </Stack>
      </Stack>
    </section>
  );
}

const checks = [
  [Database, "Sources", "A planner looking at a shortage should be able to see the job that reserved the parts."],
  [KeyRound, "Access", "An estimator needs the supplier’s price. The crew may only need the quantity. You decide who can see each."],
  [UserRoundCheck, "Approval", "Two documents can agree and both be wrong. The design lead decides when to close the comment."],
  [ShieldCheck, "Changes", "Decide which actions need confirmation, what the log records and how to pause changes."],
] as const;

export function Enterprise() {
  return (
    <section className="pm-section pm-enterprise" id="trust" aria-labelledby="trust-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="trust-title">Who gets the last word?</h2>
        <p className="pm-intro">Before you let brainOS by Endurance AI Labs change a record, ask it to show you why.</p>
        <Stack className="pm-specs" gap={0}>
          <Stack className="pm-spec-nav" gap={0} hAlign="start">
            <h3>Try one exception</h3>
            <p>Give the system a drawing that came in late or a bid someone has already updated. Check the sources behind its answer.</p>
            <a className="inline" href="/trust">How approvals work</a>
            <a className="inline" href="/brain-os/technical">Technical guide</a>
            <a className="inline" href="/products">Compare products</a>
          </Stack>
          <ul>
            {checks.map(([Icon,title,description]) =>
              <li key={title}>
                <h3><Icon aria-hidden="true"/>{title}</h3>
                <p>{description}</p>
              </li>)}
          </ul>
        </Stack>
      </Stack>
    </section>
  );
}

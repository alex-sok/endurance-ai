import { Stack } from "@astryxdesign/core/Stack";
import { Relay } from "@lucasmarkes/hairline/react";
import {
  CalendarDays, ClipboardList, Database,
  FileSearch, KeyRound, ListChecks, ShieldCheck, UserRoundCheck,
} from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { founders, foundingStory } from "@/lib/founders";
import { EarlyDemo } from "./early-demo";
import { asset } from "@/lib/asset";
import Image from "next/image";

export function Founders() {
  return (
    <section id="belief" className="pm-section" aria-labelledby="mission-title">
      <Stack className="pm-width" gap={0}>
        <h2 className="founding-line" id="mission-title">We build brainOS around the things your team knows by heart and your software leaves out.</h2>
        <Stack className="field-story founder-spread" gap={0}>
          <figure>
            <Image src={asset("/assets/home/drafting-table.webp")} width={1200} height={800}
              alt="An architectural model under a drafting lamp, with the fog lifting over the bay." unoptimized/>
            <figcaption>
              {founders.map(({name,role}) =>
                <Stack key={name} gap={1}><strong>{name}</strong><small>{role}</small></Stack>)}
            </figcaption>
          </figure>
          <Stack gap={4} hAlign="start">
            <h3>{foundingStory.title}</h3>
            <p>{foundingStory.opening}</p>
            <p>Ramzy brought the prototype to Alex. In {foundingStory.year}, they founded Endurance AI Labs with Sid.</p>
            <p><strong>If we have to be there to explain it, we have more work to do.</strong></p>
            <EarlyDemo/>
            <Stack as="nav" aria-label="About Endurance" direction="horizontal" wrap="wrap" gap={5}>
              <a className="inline" href="/about">Meet Endurance</a>
              <a className="inline" href="/values">Our core values</a>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </section>
  );
}

const steps = [
  [CalendarDays, "The first 30 minutes", "Walk Alex or Ramzy through a job you finished. Where did someone have to stop and check?"],
  [FileSearch, "Two weeks on site", "If we work together, we sit with your team and follow the job across screens, emails and conversations. We measure what it takes today."],
  [ClipboardList, "An eight-step roadmap", "We work out what each job costs today, what we think could change and how we’d measure the difference. You see the numbers before deciding what to build."],
  [ListChecks, "The first build", "We take the top task and try it on jobs you’ve finished. Does it still save time once your team has checked the work and made corrections?"],
] as const;

export function Delivery() {
  return (
    <section className="pm-section pm-enterprise" id="work" aria-labelledby="work-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="work-title">Yesterday’s work makes a remarkably good test.</h2>
        <Stack className="pm-intro" gap={3}>
          <p>You know what happened. You know what mattered. You know where a less experienced colleague might have made a mistake.</p>
          <p>That gives us a useful first experiment. Would brainOS have caught it?</p>
          <p>We’ll show you how to find out.</p>
        </Stack>
        <Stack className="pm-specs" gap={0}>
          <Stack className="pm-spec-nav" gap={0} hAlign="start">
            <h3 id="approach">One job from start to finish</h3>
            <Relay className="pm-relay" theme="dark" intensity={0.35} label="One job connects several people and records."/>
            <a className="inline" href="/book?assessment=page.about">Meet Alex or Ramzy</a>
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
        <p className="pm-intro">Can you see which record brainOS would change, why, and how to stop it?</p>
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

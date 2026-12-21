import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { plan } from "../case-studies/freight-load-planning/records";
import { GraceChat } from "../artfield/grace-chat";
import { IndustryHero } from "./industry-hero";
import { LoadReview } from "./load-review";
import { Growth } from "./growth";
import { CityAtWork } from "./city-at-work";
import { Enterprise, IndustryDemos, LastMile } from "./product-modules";

export default function Home() {
  return (
    <Frame current="/">
      <main id="main" className="pm-home">
        <IndustryHero/>
        <IndustryDemos/>
        <LoadReview/>
        <section className="pm-study" id="approach" aria-labelledby="assess">
          <Stack className="pm-width" hAlign="start" gap={4}>
            <h2 id="assess">A practical way to put AI to work.</h2>
            <Stack className="pm-findings" gap={4}>
              <p><strong>The best way to find out what AI can do tomorrow is to give it a job you finished yesterday.</strong></p>
              <p>We’ll show you what it gets right, what it misses and where it can make a measurable difference.</p>
            </Stack>
            <nav aria-label="Plan your first project">
              <a className="inline" href="/book" data-workflow="Workflow assessment">Book 30 minutes with Alex or Ramzy</a>
              <GuideLink className="inline" href="/enterprise">How we work with your team</GuideLink>
            </nav>
          </Stack>
        </section>
        <aside className="pm-study" aria-labelledby="study-title">
          <Stack className="pm-width" hAlign="start" gap={4}>
            <h3 id="study-title">We were two trucks apart</h3>
            <Stack className="pm-findings" gap={4}>
              <p>Given the same packing list, a freight planner called for <strong>{plan.reference} trucks</strong> and brainOS proposed <strong>{plan.initial}</strong>. The planner spotted two incorrect trailer deck heights.</p>
              <p>We corrected the heights, revised the instructions and changed the model. On the same list, brainOS proposed <strong>{plan.repeat}</strong>. The planner still had to check what fit on each truck.</p>
              <p>Separately, one customer reported drafting a truckload plan in <strong>30 seconds</strong> with brainOS, down from about two hours by hand. We don’t have a time for the review.</p>
            </Stack>
            <nav aria-label="Freight case studies">
              <a className="inline" href="/case-studies/freight-load-planning">See the test and its limits</a>
              <a className="inline" href="/brain-os/use-cases">Read the dispatch study</a>
              <a className="inline" href="/research/freight-operations">Check the freight data</a>
            </nav>
          </Stack>
        </aside>
        <LastMile/>
        <Growth/>
        <Enterprise/>
        <CityAtWork/>
        <section id="belief" className="mission wrap" aria-labelledby="mission-title">
          <Stack className="story" gap={0}>
            <h2 id="mission-title">The morning after the demo</h2>
            <p className="lead">An AI model can read a receipt. Your billing team knows which customer will send the invoice back without it. At Endurance, we build that knowledge into the tools you already use so you can run your morning without us in the room.</p>
            <nav className="actions" aria-label="About Endurance">
              <a className="inline" href="/about">Meet Endurance</a>
              <a className="inline" href="/values">Our core values</a>
            </nav>
          </Stack>
        </section>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">What did you have to chase down today?</h2>
          <Stack className="actions" direction="horizontal" vAlign="center">
            <a className="btn" href="/book" data-workflow="Workflow assessment">Book a walkthrough</a>
            <a className="btn ghost" href="/demos">Try a demo</a>
            <GraceChat/>
          </Stack>
        </section>
      </main>
    </Frame>
  );
}

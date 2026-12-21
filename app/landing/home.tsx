import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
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
        <section className="pm-study" aria-labelledby="assess">
          <Stack className="pm-width" hAlign="start" gap={4}>
            <h3 id="assess">Where should you start with AI?</h3>
            <p>We work with industrial groups, logistics operators and architecture firms. In 30 minutes, we’ll walk through one task with you. You’ll see what AI can handle, what needs your judgment and what’s worth testing before you commit.</p>
            <nav aria-label="Plan your first project">
              <a className="inline" href="/book" data-workflow="Workflow assessment">Meet with Alex or Ramzy</a>
              <GuideLink className="inline" href="/tools">Find your industry calculator</GuideLink>
              <GuideLink className="inline" href="/research/workflow-costs">See four cost examples</GuideLink>
              <GuideLink className="inline" href="/enterprise">Plan a rollout</GuideLink>
            </nav>
          </Stack>
        </section>
        <LastMile/>
        <Growth/>
        <Enterprise/>
        <CityAtWork/>
        <aside className="pm-study" aria-label="Customer story">
          <div className="pm-width">
            <h3>Results from freight operations</h3>
            <div className="pm-findings">
              <p>One customer reported that drafting a truckload plan from a packing list took <strong>30 seconds with brainOS</strong>, down from about two hours by hand.</p>
              <p>In a separate audit of 24,299 priced loads, one brokerage used Margins to catch <strong>20 duplicate loads</strong> before payment.</p>
            </div>
            <nav aria-label="Freight evidence">
              <a className="inline" href="/brain-os/use-cases">Read the dispatch study</a>
              <a className="inline" href="/case-studies/freight-load-planning">See the truckload planning test</a>
              <a className="inline" href="/margins/proof">See the Margins audit</a>
              <a className="inline" href="/research/freight-operations">Explore the freight data</a>
            </nav>
          </div>
        </aside>
        <section id="belief" className="mission wrap" aria-labelledby="mission-title">
          <Stack className="story" gap={0}>
            <h2 id="mission-title">Give people time back</h2>
            <p className="lead">An AI model can read a receipt. Your team needs the right charge on the right invoice. We built brainOS to get it there without an afternoon of chasing paperwork.</p>
            <nav className="actions" aria-label="About Endurance">
              <a className="inline" href="/about">Meet Endurance</a>
              <a className="inline" href="/values">Our core values</a>
            </nav>
          </Stack>
        </section>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">What takes your team hours every week?</h2>
          <div className="actions">
            <a className="btn" href="/book" data-workflow="Workflow assessment">Book a 30-minute walkthrough</a>
            <button className="btn ghost" data-signup="">Get early access</button>
            <GraceChat/>
          </div>
        </section>
      </main>
    </Frame>
  );
}

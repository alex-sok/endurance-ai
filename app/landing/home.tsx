import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { GraceChat } from "../artfield/grace-chat";
import { IndustryShowcase } from "./industry-hero";
import { Growth } from "./growth";
import { CityAtWork } from "./city-at-work";
import { Enterprise, LastMile } from "./product-modules";

export default function Home() {
  return (
    <Frame current="/">
      <main id="main" className="pm-home">
        <IndustryShowcase/>
        <section className="pm-study" aria-labelledby="assess">
          <Stack className="pm-width" hAlign="start" gap={4}>
            <h3 id="assess">What would one workflow be worth?</h3>
            <p>Start with one bill, claim or job. Check the amount against the records, then compare the cost of reviewing it today with a pilot. Include the time your team spends correcting mistakes.</p>
            <nav aria-label="Plan a workflow assessment">
              <GuideLink className="inline" href="/tools">Find your industry calculator</GuideLink>
              <GuideLink className="inline" href="/research/workflow-costs">See four worked examples</GuideLink>
              <GuideLink className="inline" href="/enterprise">Plan implementation</GuideLink>
              <a className="inline" href="/book" data-workflow="Workflow assessment">Book an assessment with Alex or Ramzy</a>
            </nav>
          </Stack>
        </section>
        <LastMile/>
        <Growth/>
        <Enterprise/>
        <CityAtWork/>
        <aside className="pm-study" aria-label="Customer story">
          <div className="pm-width">
            <h3>Inside a freight brokerage</h3>
            <div className="pm-findings">
              <p>One customer reported that planning a truckload from a packing list took <strong>30 seconds with brainOS</strong>, down from two hours by hand.</p>
              <p>In a separate review of 24,299 priced loads at one brokerage, Margins caught 20 duplicate loads before payment.</p>
              <p>On <GuideLink href="/guides/unbilled-loads">sample load 608</GuideLink>, matching a $200 unloading receipt raises the draft invoice from $2,400 to $2,600.</p>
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
            <h2 id="mission-title">Give people time back.</h2>
            <p className="lead">An hour spent chasing a receipt is an hour of someone’s life. We sit down with the people doing the work to find where those hours go.</p>
            <nav className="actions" aria-label="About Endurance">
              <a className="inline" href="/about">Meet Endurance</a>
              <a className="inline" href="/values">Our core values</a>
            </nav>
          </Stack>
        </section>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Assess one workflow with Alex or Ramzy.</h2>
          <div className="actions">
            <a className="btn" href="/book" data-workflow="Workflow assessment">Book a 30-minute assessment</a>
            <button className="btn ghost" data-signup="">Get early access</button>
            <GraceChat/>
          </div>
        </section>
      </main>
    </Frame>
  );
}

import { Frame } from "@/app/experience/frame";
import { GraceChat } from "../artfield/grace-chat";
import { Harbor } from "./harbor";
import { LoadReview } from "./load-review";
import { Growth } from "./growth";
import { CityAtWork } from "./city-at-work";
import { Enterprise, IndustryDemos, LastMile } from "./product-modules";

export default function Home() {
  return (
    <Frame current="/">
      <main id="main" className="pm-home">
        <Harbor/>
        <IndustryDemos/>
        <LoadReview/>
        <LastMile/>
        <Growth/>
        <Enterprise/>
        <CityAtWork/>
        <aside className="pm-study" aria-label="Customer story">
          <div className="pm-width">
            <div>
              <p className="eyebrow ribbon-label">Case study</p>
              <h3>Inside a freight brokerage</h3>
            </div>
            <div className="pm-findings">
              <p>One customer reported that planning a truckload from a packing list took 30 seconds with brainOS, down from two hours by hand.</p>
              <p>In a separate review of 24,299 priced loads at one brokerage, Margins caught 20 duplicate loads before payment.</p>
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
          <div className="story">
            <p className="eyebrow">Our mission</p>
            <h2 id="mission-title">Give people time back.</h2>
            <p className="lead">An hour spent chasing a receipt is an hour of someone’s life. We sit with the people doing the work to find those lost hours.</p>
            <div className="actions">
              <a className="inline" href="/about">Meet Endurance</a>
              <a className="inline" href="/values">Our core values</a>
            </div>
          </div>
        </section>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Walk us through one task.</h2>
          <div className="actions">
            <a className="btn" href="/book">Book a walkthrough</a>
            <button className="btn ghost" data-signup="">Get early access</button>
            <GraceChat/>
          </div>
        </section>
      </main>
    </Frame>
  );
}

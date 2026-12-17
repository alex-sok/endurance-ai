/* eslint-disable @next/next/no-img-element */
import { Frame } from "@/app/experience/frame";
import { GraceChat } from "../artfield/grace-chat";

export default function Home() {
  return <Frame current="/">
<main id="main">
  <section className="hero" aria-labelledby="headline">
    <div className="hero-caption wrap">
      <h1 id="headline">Brain OS</h1>
      <p>The AI operating system for the physical world.</p>
    </div>
    <div className="quay">
      <img src="/assets/port.webp" width="1774" height="887" fetchPriority="high" alt="A crane lifts a single orange container from a ship at the quay."/>
      <a className="load" href="#how-it-works" aria-label="Inspect load 608 in a sample billing review">
        <span className="identify">Load 608<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M7 1.5v11M1.5 7h11"/></svg></span>
        <span className="thread" aria-hidden="true"></span>
      </a>
    </div>
  </section>

  <section className="wrap chapter" id="brain" aria-labelledby="brain-title">
    <h2 id="brain-title">Ask a question.<span>See the records behind the answer.</span></h2>
    <div className="examples" id="how-it-works" tabIndex={-1}>
      <div id="product" className="questions" role="group" aria-label="Sample questions">
        <button data-question="billing" aria-controls="sample" aria-pressed="true"><span>Logistics</span>Can we bill load 608?</button>
        <button data-question="cn-wip-close" aria-controls="sample" aria-pressed="false"><span>Construction</span>Are we underbilling this job?</button>
        <button data-question="commissions" aria-controls="sample" aria-pressed="false"><span>Commissions</span>What did the broker earn?</button>
        <button data-question="supplier-match" aria-controls="sample" aria-pressed="false"><span>Manufacturing</span>Did the full order arrive?</button>
      </div>
      <div className="sample-desk">
        <article className="sample" aria-live="polite" aria-atomic="true" id="sample">
          <div className="sample-head"><span data-icon="invoice"></span><strong>Shipper Billing</strong><small>Sample data</small></div>
          <div className="sample-content">
            <h3>Hold the $200 fee.</h3>
            <p>The proof of delivery is signed. Get the unloading receipt before adding the fee to the invoice.</p>
            <dl>
              <div><dt>Delivery record</dt><dd>Load 608</dd></div>
              <div><dt>Proof of delivery</dt><dd>Signed</dd></div>
              <div><dt>Unloading receipt</dt><dd>Missing</dd></div>
            </dl>
            <button className="quiet" data-app="billing">Open Shipper Billing</button>
          </div>
        </article>
      </div>
    </div>
  </section>

  <div id="work"><section id="demos" className="chapter wrap" aria-labelledby="demo-title">
    <h2 id="demo-title">Try Brain OS.<span>Explore a workspace with sample data.</span></h2>
    <div className="sectors">
      <button data-demo="freight" data-page="loads">
        <span className="model truck" aria-hidden="true"></span>
        <strong>Logistics</strong>Track a shipment
      </button>
      <button data-demo="construction" data-page="wip">
        <span className="model excavator" aria-hidden="true"></span>
        <strong>Construction</strong>Review job costs
      </button>
      <button data-demo="realEstate" data-page="pipeline">
        <span className="model block" aria-hidden="true"></span>
        <strong>Real estate</strong>Screen an acquisition
      </button>
      <button data-demo="dealer" data-page="operations">
        <span className="model car" aria-hidden="true"></span>
        <strong>Dealerships</strong>Find funding delays
      </button>
    </div>
    <div id="apps" className="app-invite">
      <p>Search 168 workflows by task, industry, or software.</p>
      <button className="btn ghost" data-catalog="">Browse the App Store</button>
    </div>
    <a className="inline explore-all" href="/use-cases">Explore all nine industries</a>
  </section></div>

  <section className="wrap chapter report" aria-labelledby="case-title">
    <div className="report-number">
      <div className="count">94</div>
      <p>Orders created, 9 later voided <span>September 21–25, 2026</span></p>
    </div>
    <div className="story">
      <h2 id="case-title">Inside a freight brokerage.</h2>
      <p className="lead">In one week, 35 people at a logistics company asked Brain OS questions. Dispatchers used it to find loads, prepare orders, and check paperwork.</p>
      <a className="inline" href="/brain-os/use-cases">Read the case study</a>
    </div>
  </section>

  <section id="trust" className="chapter wrap split" aria-labelledby="trust-title">
    <div className="story">
      <h2 id="trust-title">Your records. Your rules.<span>You choose who can act.</span></h2>
      <a className="inline" href="/brain-os/technical">Technical overview</a>
    </div>
    <div className="faq">
      <details name="trust" open>
        <summary>Who owns our data?</summary>
        <p>Your business keeps ownership of its data. Before connecting a system, we agree on where the data lives, how long to keep it, and which models may use it.</p>
      </details>
      <details name="trust">
        <summary>Who can see our records?</summary>
        <p>Your team sets access for people, software, and automated workflows. You can give someone permission to review an invoice and reserve final approval for a manager.</p>
      </details>
      <details name="trust">
        <summary>Can we check an answer?</summary>
        <p>Brain OS links answers to source records. For a billing question, you can check the delivery record and the signed paperwork behind each charge.</p>
      </details>
      <details name="trust">
        <summary>Which actions need approval?</summary>
        <p>You choose what Brain OS can prepare and when a person needs to review the work. Your team can check a draft invoice or commission calculation before acting on it.</p>
      </details>
    </div>
  </section>
  <section id="belief" className="mission wrap" aria-labelledby="mission-title">
    <div className="story">
      <h2 id="mission-title">Give people time back.</h2>
      <p className="lead">An hour spent chasing a receipt is an hour of someone’s life. We sit with the people doing the work to find those lost hours.</p>
      <div className="actions">
        <button className="quiet film-trigger" data-film=""><svg aria-hidden="true" width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3.6c0-1 .9-1.5 1.8-1l10.1 6.3c.8.5.8 1.7 0 2.2L6.8 17.4c-.9.5-1.8 0-1.8-1Z"/></svg>Watch film</button>
        <a className="inline" href="/about">Meet Endurance</a>
      </div>
    </div>
  </section>
  <section className="wrap contact" id="contact" aria-labelledby="contact-title">
    <h2 id="contact-title">Try Brain OS with your team.</h2>
    <div className="actions">
      <button className="btn" data-signup="">Get early access</button>
      <a className="btn ghost" href="https://calendar.notion.so/meet/alexsok/endurance-intro" target="_blank" rel="noreferrer">Book a meeting</a>
      <GraceChat/>
    </div>
  </section>
</main>
<dialog id="film" aria-label="The Endurance film">
  <button aria-label="Close film" data-dismiss="" className="close"><span data-icon="close"></span></button>
  <video controls playsInline preload="none" aria-label="A desert becomes a working city with homes, factories and solar fields." src="/desert-to-city.mp4"></video>
  <img className="film-night" src="/assets/twilight.webp" loading="lazy" width="1659" height="948" alt="The city lights come on at dusk."/>
  <button type="button" className="btn replay-film">Replay film</button>
</dialog>
  </Frame>;
}

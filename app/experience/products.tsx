import { FileText, Library, MessagesSquare, NotebookText, Play, Plus, ScrollText } from "lucide-react";
import { LedgerArt } from "./commissions";
import { PriceGuide, PricingFAQ, RateTable } from "./price-guide";
import { Frame } from "./frame";
import { ProductStory, StoryClose, StoryIntro } from "./product-story";
import { BRAIN_BANDS } from "@/components/landing/brain-pricing-content";
import { BRAIN, BRAIN_ANSWERS } from "@/components/landing/product-content";
import {
  BANDS,
  BUYS_BLOCK,
  FAQ,
  LINE_BLOCK,
  PRICE_BLOCK,
  PRICING_HERO,
  TRUST_BLOCK,
  YEAR_BLOCK,
} from "@/components/margins/pricing-content";
import { GraceChat } from "../artfield/grace-chat";
import { PricePlan } from "@/components/margins/PricePlan";
import { Citation } from "@/app/evidence/citation";

export { Commissions } from "./commissions";

// One fictional agreement, using the three terms in the existing Brain example.
const clauses = [
  [
    "Notice",
    "4.1",
    "Either party may decline renewal by giving at least 30 days’ written notice before the end of the term.",
  ],
  ["Budget cap", "5.3", "Total fees for the term may not exceed 110% of the approved budget."],
  [
    "Renewal",
    "4.2",
    "The agreement renews automatically on March 1 for a further year unless either party gives notice.",
  ],
];

function ContractReview() {
  return (
    <div className="story-panel contract-review" data-switcher="">
      <div className="story-toolbar">
        <Library size={16} /> Brain <span>/</span> Contracts <small>Fictional example</small>
      </div>
      <div className="story-window">
        <div className="contract-answer">
          <p className="story-kicker">Ask Brain</p>
          <h3>{BRAIN_ANSWERS[2].label}</h3>
          <p>
            The agreement renews on March 1 unless you give 30 days’ notice. Fees are capped at 110% of the
            approved budget.
          </p>
          <div className="story-tabs" role="group" aria-label="View a contract clause">
            {clauses.map(([name], i) => (
              <button key={name} data-switch={i} aria-controls={"source-" + i} aria-pressed={i === 0}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="contract-source" aria-live="polite">
          {clauses.map(([name, number, body], i) => (
            <div data-panel={i} key={name} id={"source-" + i} hidden={i !== 0}>
              <div className="paper-heading">
                <FileText size={17} /> Service agreement.pdf
              </div>
              <div className="paper">
                <div aria-hidden="true" className="paper-lines" />
                <p>
                  § {number} &nbsp; {name}
                </p>
                <blockquote>
                  <mark>{body}</mark>
                </blockquote>
                <div aria-hidden="true" className="paper-lines" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SourceIllustration({ linked }: { linked: boolean }) {
  return (
    <div className={"story-art " + (linked ? "source-network" : "source-folder")} aria-hidden="true">
      {linked ? (
        <>
          <svg viewBox="0 0 480 220" fill="none">
            {[34, 108, 182].map((y) => (
              <path
                key={y}
                d={"M70 " + y + " C210 " + y + " 226 108 368 108"}
                stroke="#8ba5ed"
                strokeOpacity=".65"
                strokeWidth="1.5"
              />
            ))}
            <circle cx="239" cy="108" r="4" fill="#b6cdff" />
          </svg>
          <span>
            <FileText />
            Agreement
          </span>
          <span>
            <MessagesSquare />
            Account notes
          </span>
          <span>
            <ScrollText />
            Addendum
          </span>
          <span>
            <NotebookText />
            Renewal terms
          </span>
        </>
      ) : (
        <>
          <div>
            <FileText />
            Service agreement.pdf<small>Documents</small>
          </div>
          <div>
            <MessagesSquare />
            Customer renewal<small>Messages</small>
          </div>
          <div>
            <NotebookText />
            Sales handoff<small>Meetings</small>
          </div>
        </>
      )}
    </div>
  );
}

export function Knowledge() {
  return (
    <ProductStory
      product="brain"
      title={["Company knowledge.", "Answers you can trace."]}
      description="Ask Brain a question and follow the answer back to the document, meeting, or message behind it."
      actions={
        <>
          <a href="/brain/demo" className="btn" target="_top">
            Try Brain
          </a>
          <a className="story-link" href="/brain/pricing">
            See pricing
          </a>
        </>
      }
    >
      <section className="story-wrap story-section" id="answers">
        <StoryIntro title={BRAIN.proofTitle}>
          <p>
            <strong>Check the terms yourself.</strong> Choose a clause to see the wording behind Brain’s answer.
          </p>
        </StoryIntro>
        <ContractReview />
        <div className="story-callout">
          <p>{BRAIN.proofNote}</p>
          <a className="btn ghost" href="/brain/console">
            Open the console
          </a>
        </div>
      </section>
      <section className="story-wrap story-section" id="knowledge">
        <StoryIntro title="How Brain works">
          <p>{BRAIN.steps[2].body}</p>
          <a className="story-link" href="/brain-os/technical#brain">
            Read the technical guide
          </a>
        </StoryIntro>
        <div className="story-pair">
          {BRAIN.steps.slice(0, 2).map((step, i) => (
            <article key={step.n}>
              <SourceIllustration linked={i === 1} />
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="story-wrap story-specs">
        <div>
          <p className="story-eyebrow">Sample answers</p>
          <h2>Questions teams ask</h2>
          <p>These examples use fictional records.</p>
          <a className="story-link" href="/brain/reel">
            <Play size={14} fill="currentColor" />
            Watch the reel
          </a>
        </div>
        <div>
          {BRAIN_ANSWERS.filter((_, i) => i !== 2).map((item, i) => (
            <details key={item.label} name="answers" open={i === 0}>
              <summary>
                {item.label}
                <Plus />
              </summary>
              <p>{item.sub}</p>
            </details>
          ))}
        </div>
      </section>
      <StoryClose title="Bring a question from your team.">
        <GraceChat />
      </StoryClose>
    </ProductStory>
  );
}

export function CommissionPricing() {
  return (
    <Frame current="/pricing">
      <main id="main">
        <div className="wrap directory-intro">
          <p className="eyebrow">Freight commissions</p>
          <h1>Margins pricing</h1>
          <p className="lead">{PRICING_HERO.lede}</p>
        </div>
        <PriceGuide>
          <RateTable product="Margins" bands={BANDS} title={PRICE_BLOCK.title} />
          <aside className="story-wrap rate-notes">
            <p>{PRICE_BLOCK.note}</p>
            <p className="price-source">{PRICE_BLOCK.colophon}</p>
            <p>At one brokerage, Margins stopped 20 duplicate loads before payment across 20 weekly runs, preventing about $5,491 in duplicate commissions. <a className="inline" href="/margins/proof#counting">See how the brokerage counted them</a>.</p>
          </aside>
          <section className="story-wrap story-section" id="year">
            <StoryIntro title={YEAR_BLOCK.title}>
              <p>{YEAR_BLOCK.note}</p>
              <Citation anchor="year" label="Margins implementation credit"
                text={"Margins implementation · " + YEAR_BLOCK.note + " Check the written quote before combining credits."}/>
            </StoryIntro>
            <PricePlan />
          </section>
          <section className="story-wrap story-section" id="buys">
            <StoryIntro title={BUYS_BLOCK.title}>
              <p>{BUYS_BLOCK.note}</p>
              <a className="story-link" href={PRICING_HERO.fillHref}>
                {PRICING_HERO.fillLabel}
              </a>
            </StoryIntro>
            <div className="story-pair">
              {BUYS_BLOCK.frames.map((f) => (
                <article key={f.kind}>
                  <LedgerArt kind={f.kind === "held" ? "run" : "statement"} />
                  <h3>{f.kind === "held" ? "Review the pay run" : "Trace each statement"}</h3>
                  <p>{f.caption}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="story-wrap story-section price-trust" id="trust">
            <StoryIntro title={TRUST_BLOCK.title}>
              {TRUST_BLOCK.points.map((p) => (
                <article key={p.label} id={p.id}>
                  <h3>{p.label}</h3>
                  <p>{p.body}</p>
                  <Citation anchor={p.id} label={p.label} text={"Margins · " + p.body + (p.id === "credit-terms" ? "" : " Check the written quote for eligibility and how credits interact.")}/>
                </article>
              ))}
              <a className="story-link" href="/margins#pilot">
                How the pilot works
              </a>
              <GraceChat />
            </StoryIntro>
          </section>
          <PricingFAQ name="margins-faq" fit={LINE_BLOCK} items={FAQ.items} />
          <section className="story-wrap story-section">
            <StoryIntro title="Looking for knowledge base pricing?">
              <p><a className="inline" href="/brain/pricing#brain-up-to-25">Brain</a> costs {BRAIN_BANDS[0].monthly} per month for {BRAIN_BANDS[0].range.toLowerCase()} people with no setup fee. The rate depends on headcount at signature for the first twelve months. Margins prices commission processing by weekly payees.</p>
            </StoryIntro>
          </section>
          <StoryClose title="Start with one workflow." />
        </PriceGuide>
      </main>
    </Frame>
  );
}

import { GuideLink } from "@/app/guides/guide-link";
import { EndSection, Frame } from "./frame";
import { BRAIN, BRAIN_ANSWERS } from "@/components/landing/product-content";
import { BAND, BEATS, CHAMPION, HERO, PILOT, REFUSALS } from "@/components/margins/content";
import { BANDS, BUYS_BLOCK, FAQ, LINE_BLOCK, PRICE_BLOCK, PRICING_HERO, TRUST_BLOCK, YEAR_BLOCK } from "@/components/margins/pricing-content";
import { GraceChat } from "../artfield/grace-chat";
import { PricePlan } from "@/components/margins/PricePlan";

export function Knowledge() {
  return <Frame current="/brain">
    <main id="main">
      <section className="wrap guide-intro">
        <div><p className="eyebrow">Brain · AI knowledge base</p>
          <h1>Answers you can trace.</h1><p className="lead">{BRAIN.lede}</p>
          <div className="actions"><a href="/brain/demo" className="btn" target="_top">Try Brain</a>
            <a className="inline" href="/brain/pricing">See pricing</a></div>
        </div>
        <div className="model stack" aria-hidden="true"/>
      </section>
      <nav className="guide-index" aria-label="On this page"><div className="wrap">
        <a href="#answers">Sample answers</a><a href="#knowledge">How it works</a>
        <a href="/brain/console">Console</a><a href="/brain/reel">Watch the reel</a>
      </div></nav>
      <section className="wrap chapter ledger" id="answers"><div><h2>{BRAIN.proofTitle}</h2>
        <p className="lead">{BRAIN.proofNote}</p><p className="source-line">These examples use fictional records.</p>
        <a className="inline" href="/brain/console">Open the console</a></div>
        <div className="faq">{BRAIN_ANSWERS.map((item,i)=><details key={item.label} name="answers" open={i===0}>
          <summary>{item.label}</summary><p>{item.sub}</p>
        </details>)}</div>
      </section>
      <section className="wrap chapter ledger" id="knowledge">
        <div><h2>How Brain works</h2><a className="inline" href="/brain-os/technical#brain">Read the technical guide</a></div>
        <div className="ledger-text">{BRAIN.steps.map(step=><article key={step.n}><h3>{step.title}</h3><p>{step.body}</p></article>)}
          <GraceChat/>
        </div>
      </section>
      <EndSection title="Bring a question from your team."/>
    </main>
  </Frame>;
}

const review = [
  ["Load", "L284171", [["Customer","Tidewater Auto"],["Revenue","$2,905"],["Carrier cost","$2,297"]]],
  ["Split", "$608 margin", [["Revenue","$2,905"],["Less carrier cost","−$2,297"],["Agent share","50%"]]],
  ["Statement", "$304 commission", [["Agent","WRENDAZ"],["Load","L284171"],["Calculation","$608 × 50%"]]]
] as const;

function PayReview() {
  return <div className="mini-result pay-review" data-switcher="">
    <div className="screen-bar">Margins <span>Sample pay run</span></div>
    <div className="pay-steps" role="group" aria-label="Trace a commission">
      {review.map(([label],i)=><button key={label} data-switch={i} aria-controls={"review-"+i} aria-pressed={i===0}>{label}</button>)}
    </div>
    <div className="screen-body" aria-live="polite">
      {review.map(([,title,rows],i)=><div id={"review-"+i} key={title} data-panel={i} hidden={i!==0}>
        <h3>{title}</h3><dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <button data-advance="" className="inline">{["Check the split","View statement","Back to load"][i]}</button>
      </div>)}
    </div>
  </div>;
}

export function Commissions(){
  return <Frame current="/margins"><main id="main">
    <section className="wrap guide-intro">
      <div><p className="eyebrow">Margins · Freight commissions</p>
        <h1>From load to payday.</h1>
        <p className="lead">Margins calculates freight broker commissions from your TMS. Check exceptions before payday and trace each statement back to the load.</p>
        <div className="actions"><a className="btn" href={HERO.fillHref}>Open the live demo</a>
          <a className="inline" href="/margins/pricing">See pricing</a></div>
      </div>
      <PayReview/>
    </section>
    <nav className="guide-index" aria-label="On this page"><div className="wrap">
      {BEATS.map(({slug},i)=><a key={slug} href={"#"+slug}>{["Rules","Pay run","Exceptions","Statements","History"][i]}</a>)}
      <a href="#refusals">Limits</a><a href="#pilot">Pilot</a><a href="#band">Results</a></div>
    </nav>
    {BEATS.map(beat=><section key={beat.slug} id={beat.slug} className="wrap chapter ledger">
      <div><h2>{beat.title}</h2>{beat.demo && <a className="inline" href={beat.demo.href}>{beat.demo.label}</a>}</div>
      <div className="ledger-text">{beat.body.map(para=><p key={para}>{para}</p>)}
        {beat.receipts && <dl>{beat.receipts.map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>}
        {beat.slug==="sheet" && <p className="source-line"><strong>{CHAMPION.title}</strong> {CHAMPION.body}</p>}
      </div>
    </section>)}
    <section className="wrap chapter ledger" id="refusals"><div><h2>{REFUSALS.title}</h2></div>
      <div className="ledger-text">{REFUSALS.items.map(text=><p key={text}>{text}</p>)}</div></section>
    <section className="wrap chapter ledger" id="pilot">
      <div><h2>{PILOT.title}</h2><p className="lead">{PILOT.lede}</p>
        <div className="actions"><a className="btn" href={PILOT.primary.href}>{PILOT.primary.label}</a>
          <a className="inline" href={PILOT.secondary.href}>{PILOT.secondary.label}</a></div>
      </div>
      <div className="ledger-text">{PILOT.outcomes.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.body}</p></article>)}
        <p className="source-line">{PILOT.note}</p><GraceChat/></div>
    </section>
    <section className="wrap chapter ledger" id="band">
      <div><h2>At one brokerage</h2><p className="source-line">{BAND.note}</p>
        <a className="inline" href={BAND.cta.href}>{BAND.cta.label}</a>
        <p><GuideLink className="inline" href="/guides/freight-commission-audit">How to audit a freight commission</GuideLink></p></div>
      <dl>{BAND.figures.map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
    </section>
    <EndSection/>
  </main></Frame>;
}

export function CommissionPricing(){
  return <Frame current="/pricing"><main id="main">
    <div className="wrap directory-intro"><p className="eyebrow">Freight commissions</p><h1>Margins pricing</h1><p className="lead">{PRICING_HERO.lede}</p></div>
    <section className="wrap band-table" id="price">
      <table><caption>{PRICE_BLOCK.title}</caption>
        <thead><tr><th>Payees</th><th>Monthly</th><th>Annually</th></tr></thead>
        <tbody>{BANDS.map(b=><tr key={b.range}><th>{b.range}</th><td>{b.monthly}</td><td>{b.annual}</td></tr>)}</tbody>
      </table><p>{PRICE_BLOCK.note}</p><p className="source-line">{PRICE_BLOCK.colophon}</p>
    </section>
    <section className="wrap chapter ledger" id="year">
      <div><h2>{YEAR_BLOCK.title}</h2></div><div className="ledger-text"><p>{YEAR_BLOCK.note}</p><PricePlan/></div>
    </section>
    <section className="wrap chapter ledger" id="buys"><div><h2>{BUYS_BLOCK.title}</h2>
      <a className="inline" href={PRICING_HERO.fillHref}>{PRICING_HERO.fillLabel}</a></div>
      <div className="ledger-text">{BUYS_BLOCK.frames.map(f=><p key={f.kind}>{f.caption}</p>)}<p>{BUYS_BLOCK.note}</p></div>
    </section>
    <section className="wrap chapter ledger" id="trust">
      <div><h2>{TRUST_BLOCK.title}</h2><a className="inline" href="/margins#pilot">How the pilot works</a></div>
      <div className="ledger-text">{TRUST_BLOCK.points.map(p=><article key={p.label}><h3>{p.label}</h3><p>{p.body}</p></article>)}<GraceChat/></div>
    </section>
    <section id="faq" className="wrap chapter ledger"><div id="line"><h2>{LINE_BLOCK.title}</h2><p className="lead">{LINE_BLOCK.body}</p></div>
      <div className="faq">{FAQ.items.map(q=><details key={q.q} name="margins-faq"><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
    </section>
    <EndSection/>
  </main></Frame>;
}

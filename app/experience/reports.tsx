import { PriceGuide, PricingFAQ, RateTable } from "./price-guide";
import { StoryIntro, StoryClose } from "./product-story";
import { GuideLink } from "@/app/guides/guide-link";
import { ArticleByline } from "@/app/structured-data";
import { Frame, EndSection } from "./frame";
import { CHAPTERS, LEDGER, PROOF_CLOSE } from "@/components/margins/proof-content";
import { BRAIN_BANDS, BRAIN_FAQ, BRAIN_LEDGER, BRAIN_LINE_BLOCK, BRAIN_PRICING_HERO, BRAIN_PRICE_BLOCK } from "@/components/landing/brain-pricing-content";

function Ledger({data}:{data:typeof LEDGER}){
  return <section className="wrap chapter ledger" id="ledger">
    <div><h2>{data.title}</h2><p className="lead">{data.lede}</p><p className="source-line">{data.colophon}</p></div>
    <dl>{data.rows.map(row=><div key={row.label}><dt>{row.label}<small>{row.qualifier}</small></dt><dd>{row.figure}</dd></div>)}</dl>
  </section>;
}
export function MarginsReport({ headline }: { headline: string }){
  return <Frame current="/case-studies">
    <main id="main">
      <section className="wrap guide-intro">
        <div><nav className="eyebrow" aria-label="Breadcrumb"><GuideLink href="/case-studies">Case studies</GuideLink> / <span aria-current="page">Commissions</span></nav><h1>{headline}</h1><p className="lead">One brokerage used Margins to price 24,299 loads across 20 closed weekly pay runs. It stopped 20 duplicate loads before payment, preventing about $5,491 in duplicate payouts.</p>
          <p className="source-line">March 29 through August 16, 2026. <a className="inline" href="#counting">How we counted</a></p>
          <ArticleByline path="/margins/proof"/>
          <div className="actions"><a href="#ledger" className="btn">See the ledger</a><button className="inline" data-app="commissions">Try a sample</button></div></div>
        <div className="model depot" aria-hidden="true"/>
      </section>
      <nav className="guide-index" aria-label="On this page"><div className="wrap"><a href="#ledger">The ledger</a>{CHAPTERS.map((ch,i)=><a key={ch.slug} href={'#'+ch.slug}>{['Deal terms','Exceptions','Statements'][i]}</a>)}</div></nav>
      <Ledger data={LEDGER}/>
      <section className="wrap chapter ledger" id="counting">
        <div><h2>How did we count duplicate loads?</h2>
          <a className="inline" href="#catches">Review the exceptions</a></div>
        <div className="ledger-text">
          <p>We reviewed one brokerage’s closed pay runs on August 24, 2026. A load can pay more than one broker. Counting each load once per earner produced 38,015 audit lines for 24,299 loads.</p>
          <p>Margins checked each load against earlier files. The $5,491 covers only amounts that would have gone out twice. A revised bill with a different amount goes to a person for review. The 605 exceptions include other issues, such as an agent code with no matching broker.</p>
          <p>To repeat the check, match the load, earner and rule in each statement to the last closed run that included that load. Keep the original payment and the correction on separate lines. <GuideLink className="inline" href="/workflows/commission-reconciliation">Recalculate a corrected carrier bill</GuideLink></p>
          <p><a className="inline" href="/research/freight-operations#payroll">Review the duplicate rate and download the figures</a></p>
          <a className="inline" href={LEDGER.demo.href}>{LEDGER.demo.label}</a>
        </div>
      </section>
      {CHAPTERS.map(ch=><section key={ch.slug} id={ch.slug} className="wrap chapter ledger">
        <div><h2>{ch.title}</h2><p className="lead">{ch.statement}</p>
          {ch.demo && <a className="inline" href={ch.demo.href}>{ch.demo.label}</a>}
        </div>
        <div className="ledger-text">{ch.body.map(para=><p key={para}>{para}</p>)}
          {ch.exhibit && <figure><figcaption>{ch.exhibit.caption}</figcaption><h3>{ch.exhibit.head}</h3><p>{ch.exhibit.meta}</p>
            <dl>{ch.exhibit.rows.map(r=><div key={r.label}><dt>{r.label}<small>{r.sub}</small></dt><dd>{r.value}</dd></div>)}
            {ch.exhibit.foot && <div><dt>{ch.exhibit.foot.label}</dt><dd>{ch.exhibit.foot.value}</dd></div>}</dl>
          </figure>}
          <dl>{ch.receipts.map(r=><div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
          {ch.note && <p className="source-line"><strong>{ch.note.title}</strong> {ch.note.body}</p>}
        </div>
      </section>)}
      <p className="wrap report-closer"><GuideLink className="inline" href="/guides/freight-commission-audit">Audit a broker’s split and check for duplicate loads</GuideLink></p>
      <EndSection title={PROOF_CLOSE.title}/>
    </main></Frame>;
}

export function KnowledgePricing(){
  return <Frame current="/pricing"><main id="main">
    <div className="directory-intro wrap"><p className="eyebrow">Knowledge base</p><h1>Endurance Brain pricing</h1>
      <p className="lead">{`The monthly charge for Brain is ${BRAIN_BANDS[0].monthly} for ${BRAIN_BANDS[0].range.toLowerCase()} people. A 26-person team starts in the next tier at ${BRAIN_BANDS[1].monthly} per month.`} {BRAIN_PRICING_HERO.lede}</p>
    </div>
    <PriceGuide>
      <RateTable product="Brain" bands={BRAIN_BANDS} title={BRAIN_PRICE_BLOCK.title}/>
      <div className="story-wrap sales-row">
        <p>{BRAIN_PRICE_BLOCK.title}</p>
        <a className="story-link" href="/brain-os/use-cases#calculator">Estimate the value of time saved in operations</a>
      </div>
      <section className="story-wrap story-section deployment" id="ledger">
        <StoryIntro title={BRAIN_LEDGER.title}>
          <p>{BRAIN_LEDGER.lede}</p>
          <a className="story-link" href="/brain/console">{BRAIN_PRICING_HERO.fillLabel}</a>
        </StoryIntro>
        <dl className="deployment-metrics">{BRAIN_LEDGER.rows.map(row=><div key={row.label}>
          <dt>{row.label}{row.qualifier && <small>{row.qualifier}</small>}</dt><dd>{row.figure}</dd>
        </div>)}</dl>
        <p className="price-source">{BRAIN_LEDGER.colophon}</p>
      </section>
      <PricingFAQ name="brain-faq" fit={BRAIN_LINE_BLOCK} items={BRAIN_FAQ.items}/>
      <StoryClose title="Start with one workflow."/>
    </PriceGuide>
  </main></Frame>;
}

import { GuideLink } from "@/app/guides/guide-link";
import { Frame, EndSection } from "./frame";
import { CHAPTERS, LEDGER, PROOF_CLOSE } from "@/components/margins/proof-content";
import { BRAIN_BANDS, BRAIN_FAQ, BRAIN_LEDGER, BRAIN_LINE_BLOCK, BRAIN_PRICING_HERO, BRAIN_PRICE_BLOCK } from "@/components/landing/brain-pricing-content";

function Ledger({data}:{data:typeof LEDGER | typeof BRAIN_LEDGER}){
  return <section className="wrap chapter ledger" id="ledger">
    <div><h2>{data.title}</h2><p className="lead">{data.lede}</p><p className="source-line">{data.colophon}</p></div>
    <dl>{data.rows.map(row=><div key={row.label}><dt>{row.label}<small>{row.qualifier}</small></dt><dd>{row.figure}</dd></div>)}</dl>
  </section>;
}
export function MarginsReport(){
  return <Frame current="/case-studies">
    <main id="main">
      <section className="wrap guide-intro">
        <div><p className="eyebrow">Case study · Commissions</p><h1>Margins in production</h1><p className="lead">Follow 20 closed weekly pay runs at one brokerage, from individual deal terms to the final statement.</p>
          <div className="actions"><a href="#ledger" className="btn">See the ledger</a><button className="inline" data-app="commissions">Try a sample</button></div></div>
        <div className="model depot" aria-hidden="true"/>
      </section>
      <nav className="guide-index" aria-label="On this page"><div className="wrap"><a href="#ledger">The ledger</a>{CHAPTERS.map((ch,i)=><a key={ch.slug} href={'#'+ch.slug}>{['Deal terms','Exceptions','Statements'][i]}</a>)}</div></nav>
      <Ledger data={LEDGER}/>
      <p className="wrap report-closer">{LEDGER.closer} <a className="inline" href={LEDGER.demo.href}>{LEDGER.demo.label}</a></p>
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
    <div className="directory-intro wrap"><p className="eyebrow">Knowledge base</p><h1>Brain pricing</h1><p className="lead">{BRAIN_PRICING_HERO.lede}</p></div>
    <div className="wrap band-table">
      <table><caption>{BRAIN_PRICE_BLOCK.title}</caption><thead><tr><th>People</th><th>Monthly</th><th>Annually</th></tr></thead>
        <tbody>{BRAIN_BANDS.map(b=><tr key={b.range}><th>{b.range}</th><td>{b.monthly}</td><td>{b.annual}</td></tr>)}</tbody>
      </table>
      <a className="inline" href="/brain-os/use-cases#calculator">Estimate the value of time saved</a>
    </div>
    <Ledger data={BRAIN_LEDGER}/>
    <section className="wrap split chapter"><div><h2>{BRAIN_LINE_BLOCK.title}</h2><p className="lead">{BRAIN_LINE_BLOCK.body}</p></div>
      <div className="faq">{BRAIN_FAQ.items.map(q=><details key={q.q} name="brain-faq"><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
    </section>
    <EndSection/>
  </main></Frame>;
}

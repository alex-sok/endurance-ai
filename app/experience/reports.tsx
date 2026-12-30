import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { GuideLink } from "@/app/guides/guide-link";
import { ArticleByline } from "@/app/structured-data";
import { Frame, EndSection } from "./frame";
import { CHAPTERS, LEDGER, PROOF_CLOSE } from "@/components/margins/proof-content";

function Ledger({data}:{data:typeof LEDGER}){
  return <section className="wrap chapter ledger" id="ledger">
    <div><h2>{data.title}</h2><p className="lead">{data.lede}</p><p className="source-line">{data.colophon}</p></div>
    <dl>{data.rows.map(row=><div key={row.label}><dt>{row.label}<small>{row.qualifier}</small></dt><dd>{row.figure}</dd></div>)}</dl>
  </section>;
}
export function MarginsReport({ headline }: { headline: string }){
  const focus = commercialMeeting("/margins/proof");
  return <Frame current="/case-studies" focus={focus}>
    <main id="main">
      <section className="wrap guide-intro">
        <div><nav className="eyebrow" aria-label="Breadcrumb"><GuideLink href="/case-studies">Case studies</GuideLink> / <span aria-current="page">Commissions</span></nav><h1>{headline}</h1><p className="lead">A freight brokerage used Margins by Endurance AI Labs to price 24,299 loads across 20 closed weekly pay runs. The team stopped 20 duplicate loads before payment, with about $5,491 in potential duplicate payments.</p>
          <p className="source-line">March 29 through August 16, 2026. <a className="inline" href="#counting">How we counted</a></p>
          <ArticleByline path="/margins/proof"/>
          <div className="actions"><a href="#ledger" className="btn">See the ledger</a><button className="inline" data-app="commissions">Try a sample</button></div></div>
        <div className="model depot" aria-hidden="true"/>
      </section>
      <nav className="guide-index" aria-label="On this page"><div className="wrap"><a href="#ledger">The ledger</a>{CHAPTERS.map((ch,i)=><a key={ch.slug} href={'#'+ch.slug}>{['Deal terms','Exceptions','Statements'][i]}</a>)}</div></nav>
      <Ledger data={LEDGER}/>
      <section className="wrap chapter ledger" id="counting">
        <div><h2>How common were duplicate freight broker commissions?</h2>
          <Stack gap={3} hAlign="start">
            <Link hasUnderline className="inline" href="#catches">Review the exceptions</Link>
            <Link hasUnderline className="inline" href="/margins/pricing#weekly-payees">Price a hypothetical 60-payee run</Link>
            <Link hasUnderline className="inline" href={focus.href}>Review a closed pay run</Link>
          </Stack></div>
        <div className="ledger-text">
          <p>At this brokerage, the rate was 8.23 duplicate loads per 10,000 priced loads (20 ÷ 24,299 × 10,000). This measures repeated broker commissions. Carrier invoices fall outside the count. Other brokerages may see different rates.</p>
          <p>We reviewed one brokerage’s closed pay runs on August 24, 2026. A load can pay more than one broker. Counting each load once per earner produced 38,015 audit lines for 24,299 loads.</p>
          <p>Reviewers approved 311 configuration requests in the freight commission audit. They rejected 29. Of 343 filed changes, that leaves three without a reported outcome. Count those separately when checking the approval rate.</p>
          <p>Margins checked each load against earlier files. The estimated $5,491 measures exposure at the time of review. The study did not measure cash recovered or net savings. A revised bill with a different amount goes to a person for review. The 605 exceptions include other issues, such as an agent code with no matching broker.</p>
          <h3>How does Margins handle legitimate splits across weekly pay runs?</h3>
          <p>Margins calculates each broker’s share under the deal that applied to the load. It blocks an exact repeat from an earlier pay run. Two brokers with separate agreements can both earn a commission on the same load. Payroll approves the final payment.</p>
          <p>To repeat the check, match the load, earner and rule across all closed weeks. Include prior adjustments when totaling what each broker received. <GuideLink className="inline" href="/workflows/commission-reconciliation">Recalculate a corrected carrier bill</GuideLink></p>
          <p><a className="inline" href="/research/freight-operations#payroll">Review the duplicate rate and download the figures</a></p>
          <p><GuideLink className="inline" href="/guides/freight-commission-audit#prior-runs">Check two closed weeks against a new statement</GuideLink></p>
          <Link hasUnderline className="inline" href="/compare/margins-vs-tms#closed-week">Test a shared agent code and a rebill across two weeks</Link>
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
      <EndSection title={PROOF_CLOSE.title} booking={focus.href}/>
    </main></Frame>;
}

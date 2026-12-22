import { Finding } from "@/app/research/freight-operations/finding";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DecisionCheck } from "@/app/buyer-resources/decision-check";
import { GuideLink } from "@/app/guides/guide-link";
import { path as planningPath, planningSummary } from "@/app/case-studies/freight-load-planning/records";
import { pageMetadata } from "@/lib/seo";
import { ArticleData } from "@/app/structured-data";
import { Frame } from "@/app/experience/frame";
import { BrainPageHero } from '../page-hero';
import { ContextImage, ProductImage } from '../product-image';
import { BarList, ChartCard, ColumnChart, PairedColumnChart, RatioBar, StepsStrip, TimelineChart } from '../charts';
import { Heading } from '../heading';
import { ImpactCalculator } from './calculator';
import { RoleTabs } from './roles';
import {
  ACTIONS, ADOPTION, BEFORE_AFTER, CALC, CLOSE, FIT, HEADLINE, HERO, REVENUE, ROLES, ROLLOUT, TOPICS,
} from './content';

export const metadata = pageMetadata("/brain-os/use-cases");
const headline = "Freight dispatch with brainOS";

export default function UseCasesPage() {
  const weekdayRows = ADOPTION.weekdays.labels.map((d, i) => [d, ADOPTION.weekdays.lastWeek[i], ADOPTION.weekdays.thisWeek[i]]);
  return (
    <Frame current="/brain-os/use-cases" focus={commercialMeeting("/brain-os/use-cases")}>
      <ArticleData path="/brain-os/use-cases" headline={headline} product="/" sources={[planningPath, "/workflows/proof-of-delivery"]}/>
      <main id="main">
        <BrainPageHero hero={HERO} kind="use-cases" headline={headline}
          sections={[{ href: '#product', label: 'Product view' }, { href: '#before-after', label: 'Workflows' }, { href: '#dispatch-check', label: 'Verify an order' }, { href: '#adoption', label: 'Adoption' }, { href: '#roles', label: 'By role' }, { href: '#calculator', label: 'Impact calculator' }, { href: '#rollout', label: 'Rollout' }]}
        />

        <section className="bp-section" aria-label="The headline figures">
          <div className="wrap">
            <div className="bp-tiles">
              {HEADLINE.map(t => (
                <div className="bp-tile" key={t.label}>
                  <p className={`bp-tile-value${t.blue ? ' is-accent' : ''}`}>
                    {t.before ? <><span className="bp-was">{t.before}</span><span className="sr-only">to</span><span className="bp-arrow" aria-hidden="true">→</span></> : null}
                    {t.value}{t.unit ? <small>{t.unit}</small> : null}
                  </p>
                  <p className="bp-tile-label">{t.label}</p>
                  <p className="bp-tile-source">{t.source}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="product" className="bp-section" aria-labelledby="product-title">
          <div className="wrap bp-product-story">
            <div className="bp-product-copy">
              <Heading kicker="A LOOK INSIDE brainOS" title={['From dispatch to billing.', 'One load at a time.']} lede="Loads, invoices, and exceptions in one working view. Explore how brainOS could bring the pieces of a logistics business together." id="product-title" />
              <ol className="bp-image-notes">
                <li><span>01</span><div><h3>See the day at a glance.</h3><p>An operating picture of the work in flight, from loads to billing.</p></div></li>
                <li><span>02</span><div><h3>Keep the details in reach.</h3><p>Each load carries its lane, carrier, costs, and current status.</p></div></li>
                <li><span>03</span><div><h3>Know what needs a look.</h3><p>Exceptions stay visible alongside the records that explain them.</p></div></li>
              </ol>
              <a className="bp-quiet-link" href="/demos">Explore demos</a>
            </div>
            <ProductImage/>
          </div>
        </section>

        <section id="before-after" className="bp-section" aria-labelledby="ba-title">
          <div className="wrap">
            <Heading kicker={BEFORE_AFTER.kicker} title={BEFORE_AFTER.title} lede={BEFORE_AFTER.lede} id="ba-title" />
            <ul className="bp-ba">
              {BEFORE_AFTER.rows.map(row => (
                <li key={row.ask}>
                  <div className="bp-ba-ask">
                    <h3>{row.ask}</h3>
                    <p>{row.who}</p>
                    {row.ratio ? <RatioBar beforeLabel={row.ratio.before} afterLabel={row.ratio.after} ratio={row.ratio.value} /> : null}
                    <p className="bp-ba-receipt"><b>{row.receipt.figure}</b> {row.receipt.label}</p>
                  </div>
                  <div className="bp-before">
                    <p className="bp-ba-tag">THE USUAL</p>
                    <p>{row.before}</p>
                    <StepsStrip steps={row.beforeSteps} unit="steps" />
                    <p className="bp-ba-meta">{row.beforeMeta.map(m => <span key={m}>{m}</span>)}</p>
                  </div>
                  <div className="bp-after">
                    <p className="bp-ba-tag">WITH brainOS</p>
                    <p>{row.after}</p>
                    <StepsStrip steps={row.afterSteps} unit="asks" />
                    <p className="bp-ba-meta">{row.afterMeta.map(m => <span key={m}>{m}</span>)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="bp-source">
              <GuideLink href={planningPath}>Open-deck load planning from a packing list</GuideLink>
              {" · "}{planningSummary} Matching the count leaves each piece assignment for the planner to verify.
            </p>
          </div>
        </section>

        <p className="wrap bp-source">
          <GuideLink href="/guides/unbilled-loads">Build the morning list of unbilled loads</GuideLink>
          {" · "}<GuideLink href="/guides/mcleod-order-entry">Verify a McLeod order after a timeout</GuideLink>
        </p>
        <DecisionCheck name="dispatch"/>
        <Finding topic="dispatch"/>
        <section id="adoption" className="bp-section" aria-labelledby="adoption-title">
          <div className="wrap">
            <Heading kicker={ADOPTION.kicker} title={ADOPTION.title} lede={ADOPTION.lede} id="adoption-title" />
            <div className="bp-charts">
              <ChartCard
                title={ADOPTION.people.title}
                note={ADOPTION.people.note}
                source={ADOPTION.people.source}
                columns={['Week to', 'People']}
                rows={ADOPTION.people.points.map(p => [p.label, p.value])}
              >
                <ColumnChart points={ADOPTION.people.points} unit="people" label="People who asked brainOS something each week, rising from 12 to 35 over six weeks" />
              </ChartCard>
              <ChartCard
                title={ADOPTION.weekdays.title}
                note={ADOPTION.weekdays.note}
                source={ADOPTION.weekdays.source}
                columns={['Day', 'Week of 14 Sep', 'Week of 21 Sep']}
                rows={weekdayRows}
              >
                <PairedColumnChart
                  labels={ADOPTION.weekdays.labels}
                  series={[
                    { name: 'Week of 14 September', color: 'var(--bp-accent-light)', values: ADOPTION.weekdays.lastWeek },
                    { name: 'Week of 21 September', color: 'var(--bp-accent)', values: ADOPTION.weekdays.thisWeek, partialLast: true },
                  ]}
                  label="Questions per weekday for two consecutive weeks; Monday through Thursday are higher in the second week, peaking at 335 on Thursday. The second Friday is partial."
                />
              </ChartCard>
              <ChartCard
                wide
                title={ADOPTION.ranked.title}
                note={ADOPTION.ranked.note}
                source={ADOPTION.ranked.source}
                columns={['Person, by rank', 'Questions']}
                rows={ADOPTION.ranked.points.map(p => [p.label, p.value])}
              >
                <ColumnChart points={ADOPTION.ranked.points} unit="questions" label="Questions per person in one week, ranked from 254 down to 10 across nineteen people" />
              </ChartCard>
            </div>
            <div className="bp-tiles is-proof">
              {ADOPTION.proof.map(p => (
                <div className="bp-tile" key={p.label}>
                  <p className="bp-tile-value is-small">{p.value}</p>
                  <p className="bp-tile-text">{p.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="topics" className="bp-section" aria-labelledby="topics-title">
          <div className="wrap">
            <Heading kicker={TOPICS.kicker} title={TOPICS.title} lede={TOPICS.lede} id="topics-title" />
            <div className="bp-charts">
              <ChartCard
                wide
                title={TOPICS.chart.title}
                note={TOPICS.chart.note}
                source={TOPICS.chart.source}
                columns={['Topic', 'Share']}
                rows={TOPICS.chart.rows.map(r => [r.label, `${r.value}%`])}
              >
                <BarList rows={TOPICS.chart.rows} max={30} suffix="%" />
              </ChartCard>
            </div>
            <div className="bp-callout">
              <span className="small-label">A CAPABILITY SHAPED BY DAILY USE</span>
              <p>{TOPICS.callout}</p>
            </div>
          </div>
        </section>

        <section id="actions" className="bp-section" aria-labelledby="actions-title">
          <div className="wrap">
            <Heading kicker={ACTIONS.kicker} title={ACTIONS.title} lede={ACTIONS.lede} id="actions-title" />
            <div className="bp-charts">
              <ChartCard
                wide
                title={ACTIONS.chart.title}
                note={ACTIONS.chart.note}
                source={ACTIONS.chart.source}
                columns={['Group', 'Action', 'Count']}
                rows={ACTIONS.chart.rows.map(r => [r.group ?? '', `${r.label}${r.sub ? ` (${r.sub})` : ''}`, r.value])}
              >
                <BarList rows={ACTIONS.chart.rows} />
              </ChartCard>
            </div>
            <div className="bp-callout" id="order-counts">
              <h3 className="small-label">Why does the chart show 13 voids?</h3>
              <p>The team voided 13 orders during the reporting window, regardless of when they were created. Of the 94 new orders, the team later voided nine through brainOS. The records shown here don’t establish the reasons for those voids or an error rate.</p>
              <p><a href="/research/freight-operations#dispatch" className="bp-quiet-link">Check the order counts and download the figures</a></p>
              <a href="/brain-os/technical#limits" className="bp-quiet-link">Read the documented limits of order entry</a>
            </div>
            <div className="bp-tiles is-proof is-two">
              {ACTIONS.proof.map(p => (
                <div className="bp-tile" key={p.label}>
                  <p className="bp-tile-value">{p.value}</p>
                  <p className="bp-tile-text">{p.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="bp-section" aria-labelledby="roles-title">
          <div className="wrap">
            <Heading kicker={ROLES.kicker} title={ROLES.title} lede={ROLES.lede} id="roles-title" />
            <div id="role-tool"><RoleTabs /></div>
            <p className="bp-source" id="missing-pod">
              Before invoicing, the back office uses a morning report from brainOS to find loads delivered more than three days ago with no proof of delivery (POD). The report names the carrier for each load. When asked, brainOS drafts a request, waits for approval before sending it and files the reply against the load. Staff still need to check whether the returned copy is signed.
            </p>
            <GuideLink className="bp-quiet-link" href="/workflows/proof-of-delivery">
              Back office exercise · Check four delivered loads for missing proof of delivery
            </GuideLink>
          </div>
        </section>

        <section id="calculator" className="bp-section" aria-labelledby="calc-title">
          <div className="wrap">
            <Heading kicker={CALC.kicker} title={CALC.title} lede={CALC.lede} id="calc-title" />
            <div id="impact-tool"><ImpactCalculator booking={commercialMeeting("/brain-os/use-cases").href} /></div>
            <p className="bp-calc-foot">{CALC.foot} <a className="bp-quiet-link" href="/pricing">Compare brainOS plans</a></p>
          </div>
        </section>

        <section id="revenue" className="bp-section" aria-labelledby="revenue-title">
          <div className="wrap">
            <Heading kicker={REVENUE.kicker} title={REVENUE.title} lede={REVENUE.lede} id="revenue-title" />
            <ol className="bp-path is-six" aria-label="Where revenue enters, from quote to cash">
              {REVENUE.flow.map(step => (
                <li key={step.n}>
                  <p className="bp-step-n">{step.n}</p>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <p className="bp-ask">{step.ask}</p>
                </li>
              ))}
            </ol>
            <div className="bp-aside">
              <div>
                <p className="eyebrow ribbon-label">{REVENUE.aside.kicker}</p>
                <h3>{REVENUE.aside.title}</h3>
                <p className="bp-prose">{REVENUE.aside.body}</p>
                <a className="bp-quiet-link" href={REVENUE.aside.link.href}>{REVENUE.aside.link.label} </a>
              </div>
              <div>
                <ul className="bp-ledger">
                  {REVENUE.aside.rows.map(r => (
                    <li key={r.label}><p>{r.label}<small>{r.sub}</small></p><b>{r.figure}</b></li>
                  ))}
                </ul>
                <p className="bp-source">{REVENUE.aside.source} <a className="inline" href="/research/freight-operations#payroll">Check the exposure calculation</a></p>
              </div>
            </div>
          </div>
        </section>

        <section id="fit" className="bp-section" aria-labelledby="fit-title">
          <div className="wrap">
            <div className="bp-context-heading">
              <Heading kicker={FIT.kicker} title={FIT.title} lede={FIT.lede} id="fit-title" />
              <ContextImage src="depot" />
            </div>
            <table className="bp-spec">
              <thead><tr><th scope="col">Industry</th><th scope="col">Where the answers live</th><th scope="col">brainOS</th></tr></thead>
              <tbody>
                {FIT.systems.rows.map(r => (
                  <tr key={r.industry}><th scope="row">{r.industry}</th><td>{r.systems}</td><td>{r.status}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="bp-source">{FIT.systems.note}</p>
            <div className="bp-cols bp-split-gap">
              <div>
                <h3>WHO BUYS IT</h3>
                <dl>{FIT.buyers.map(b => <div key={b.who}><dt>{b.who}</dt><dd>{b.why}</dd></div>)}</dl>
              </div>
              <div>
                <h3>WHAT USUALLY STARTS THE CONVERSATION</h3>
                <ul>{FIT.triggers.map(t => <li key={t}>{t}</li>)}</ul>
              </div>
              <div>
                <h3>WHEN NOT TO BUY</h3>
                <ul>{FIT.notFor.map(t => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section id="rollout" className="bp-section" aria-labelledby="rollout-title">
          <div className="wrap">
            <Heading kicker={ROLLOUT.kicker} title={ROLLOUT.title} lede={ROLLOUT.lede} id="rollout-title" />
            <figure className="bp-chart is-wide bp-only-wide">
              <figcaption className="bp-chart-head"><div><p className="bp-chart-title">From first version to company wide, 2026</p><p className="bp-chart-note">Twelve milestones on one axis. Read only first, then one capability at a time.</p></div></figcaption>
              <TimelineChart events={ROLLOUT.timeline} start={ROLLOUT.span.start} end={ROLLOUT.span.end} months={ROLLOUT.months} label="Twelve milestones from 9 June to 21 September 2026 on one timeline" />
            </figure>
            <ol className="bp-timeline bp-only-narrow">
              {ROLLOUT.timeline.map(t => <li key={t.iso}><time dateTime={t.dateTime ?? t.iso}>{t.date}</time><span>{t.what}</span></li>)}
            </ol>
            <ol className="bp-steps">
              {ROLLOUT.steps.map(s => <li key={s.title}><h3>{s.title}</h3><p>{s.body}</p></li>)}
            </ol>
          </div>
        </section>

        <section id="contact" className="bp-close" aria-labelledby="close-title">
          <div className="wrap">
            <p className="eyebrow">{CLOSE.kicker}</p>
            <h2 id="close-title">{CLOSE.title[0]}<br />{CLOSE.title[1]}<br /><span className="text-accent">{CLOSE.title[2]}</span></h2>
            <p>{CLOSE.body}</p>
            <a className="primary-button" href={commercialMeeting("/brain-os/use-cases").href} target="_blank" rel="noreferrer"><span>{CLOSE.primary.label}</span></a>
            <div className="bp-close-links">
              {CLOSE.links.map(l => <a key={l.href} href={l.href}>{l.label} </a>)}
            </div>
            <p className="bp-colophon">{CLOSE.colophon}</p>
          </div>
        </section>
      </main>
      </Frame>
  );
}

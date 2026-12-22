import { commercialMeeting } from "@/app/book/commercial-meetings";
import { GuideLink } from "@/app/guides/guide-link";
import { pageMetadata } from "@/lib/seo";
import { ArticleData } from "@/app/structured-data";
import { RequestTrace } from "./trace";
import { Frame } from "@/app/experience/frame";
import { ChartColumn, Clock, Eye, FileText, Inbox, Receipt } from 'lucide-react';
import { BrainPageHero } from '../page-hero';
import { ContextImage } from '../product-image';
import { RateVarianceMockup } from '@/app/landing/rate-variance-mockup';
import { BarList, CadenceChart, ChartCard, IntegrationMap } from '../charts';
import { Heading } from '../heading';
import { Architecture, DeployDiagram, PageAnatomy, TierMatrix, WritePath } from './diagrams';
import { BRAIN, CLOSE, DESKS, GUARD, HERO, JOBS, NOT, RUNS, SHAPE, TOOLS, TRAVELS } from './content';

export const metadata = pageMetadata("/brain-os/technical");
const headline = "brainOS architecture";

const jobIcons = { eye: Eye, clock: Clock, file: FileText, inbox: Inbox, receipt: Receipt, chart: ChartColumn } as const;

export default function TechnicalPage() {
  return (
    <Frame current="/brain-os/technical" focus={commercialMeeting("/brain-os/technical")}>
      <ArticleData path="/brain-os/technical" headline={headline} product="/" />
      <main id="main">
        <BrainPageHero hero={HERO} kind="technical" headline={headline}
          sections={[{ href: '#shape', label: 'Architecture' }, { href: '#brain', label: 'Knowledge' }, { href: '#tools', label: 'Integrations' }, { href: '#product-review', label: 'Product view' }, { href: '#guard', label: 'Controls' }, { href: '#runs', label: 'Deployment' }, { href: '#limits', label: 'Limits' }]}
        />

        <RequestTrace />
        <section id="shape" className="bp-section" aria-labelledby="shape-title">
          <div className="wrap">
            <Heading kicker={SHAPE.kicker} title={SHAPE.title} lede={SHAPE.lede} id="shape-title" />
            <Architecture />
            <p className="bp-diagram-cap">{SHAPE.caption}</p>
          </div>
        </section>

        <section id="brain" className="bp-section" aria-labelledby="brain-title">
          <div className="wrap">
            <Heading kicker={BRAIN.kicker} title={BRAIN.title} lede={BRAIN.lede} id="brain-title" />
            <div className="bp-layers">
              {BRAIN.layers.map(l => (
                <div className="bp-layer" key={l.code}>
                  <div><code>{l.code}</code><span className="bp-arch-label">{l.owner}</span></div>
                  <div><h3>{l.title}</h3><p>{l.body}</p></div>
                  <ul>{l.points.map(p => <li key={p}>{p}</li>)}</ul>
                </div>
              ))}
            </div>
            <div className="bp-split">
              <div>
                <PageAnatomy />
                <p className="bp-code-cap">{BRAIN.pageCaption}</p>
              </div>
              <div className="bp-charts is-stack">
                <ChartCard
                  title={BRAIN.pages.title}
                  note={BRAIN.pages.note}
                  source={BRAIN.pages.source}
                  columns={['Kind', 'Pages']}
                  rows={BRAIN.pages.rows.map(r => [r.label, r.value])}
                >
                  <BarList rows={BRAIN.pages.rows} />
                </ChartCard>
                <ChartCard
                  title={BRAIN.taught.title}
                  note={BRAIN.taught.note}
                  source={BRAIN.taught.source}
                  columns={['Window', 'Rules']}
                  rows={BRAIN.taught.rows.map(r => [r.label, r.value])}
                >
                  <BarList rows={BRAIN.taught.rows} />
                </ChartCard>
              </div>
            </div>
            <figure className="bp-chart is-wide bp-split-gap">
              <figcaption className="bp-chart-head"><div><p className="bp-chart-title">{BRAIN.cadence.title}</p><p className="bp-chart-note">{BRAIN.cadence.note}</p></div></figcaption>
              <CadenceChart rows={BRAIN.cadence.rows} label="One week of writers to the knowledge base: mail every two minutes, ids hourly, rollups daily and weekly, and rules taught in chat as they happen" />
              <p className="bp-source">{BRAIN.cadence.source}</p>
            </figure>
          </div>
        </section>

        <section id="tools" className="bp-section" aria-labelledby="tools-title">
          <div className="wrap">
            <Heading kicker={TOOLS.kicker} title={TOOLS.title} lede={TOOLS.lede} id="tools-title" />
            {TOOLS.body.map(p => <p className="bp-prose" key={p}>{p}</p>)}
            <figure className="bp-chart is-wide bp-split-gap">
              <figcaption className="bp-chart-head"><div><p className="bp-chart-title">Every system brainOS touches, and which way the data moves</p><p className="bp-chart-note">Tools read live records and preview changes before a confirmation call. Email uses a draft-first instruction; its limits are described below.</p></div></figcaption>
              <IntegrationMap spokes={TOOLS.spokes} label="brainOS at the centre with nine systems on spokes: the TMS, Teams, mail and Twilio read and write; Truckstop writes; Highway, the federal carrier register and OpenStreetMap read; Entra signs in" />
            </figure>
            <table className="bp-spec">
              <thead><tr><th scope="col">System</th><th scope="col">What brainOS does with it</th><th scope="col">Access</th></tr></thead>
              <tbody>
                {TOOLS.integrations.map(i => (
                  <tr key={i.system}><th scope="row">{i.system}</th><td>{i.what}</td><td>{i.access}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="bp-source">{TOOLS.notConnected}</p>
            <p><GuideLink className="inline" href="/integrations#freight">Explore freight integrations and their access limits</GuideLink></p>
            <div className="bp-callout" id="teams-mcleod">
              <h3 className="small-label">How does Microsoft Teams connect to McLeod?</h3>
              <p>In the September 2026 deployment, <GuideLink className="bp-quiet-link" href="/integrations/microsoft-teams">Teams</GuideLink> carries the request and the reply. brainOS checks the sender’s role, then its <GuideLink className="bp-quiet-link" href="/integrations/mcleod">McLeod connector</GuideLink> retrieves the live order. A change starts with a preview. The connector writes only after a separate confirmation request.</p>
              <GuideLink className="bp-quiet-link" href="/guides/mcleod-order-entry">Check a dispatcher’s access and approval steps</GuideLink>
            </div>
            <div id="product-review" className="bp-product-detail">
              <div>
                <p className="eyebrow">FROM RECORDS TO REVIEW</p>
                <h3>The evidence,<br />beside the decision.</h3>
                <p className="bp-prose">This sample carrier audit screen puts the invoice, agreed rate, supporting records, and proposed amount side by side.</p>
                <p className="bp-source">An illustrative product view. The integration table above describes what is connected at the reference deployment.</p>
              </div>
              <RateVarianceMockup />
            </div>
          </div>
        </section>

        <section id="guard" className="bp-section" aria-labelledby="guard-title">
          <div className="wrap">
            <Heading kicker={GUARD.kicker} title={GUARD.title} lede={GUARD.lede} id="guard-title" />
            <WritePath steps={GUARD.path} brake={GUARD.brake} />
            <p className="eyebrow is-gap">REFUSALS BUILT INTO THE TOOLS</p>
            <ul className="bp-refusals">
              {GUARD.refusals.map(r => <li key={r.ask}><span>{r.ask}</span><span>{r.rule}</span></li>)}
            </ul>
            <p className="eyebrow is-gap">ACCESS TIERS</p>
            <p className="bp-prose">{GUARD.tiers.lede}</p>
            <TierMatrix columns={GUARD.tiers.columns} rows={GUARD.tiers.rows} note={GUARD.tiers.note} />
            <p className="eyebrow is-gap">ALSO IN THE LAYER</p>
            <ul className="bp-refusals">
              {GUARD.also.map(a => <li key={a.what}><span>{a.what}</span><span>{a.how}</span></li>)}
            </ul>
          </div>
        </section>

        <section id="desks" className="bp-section" aria-labelledby="desks-title">
          <div className="wrap">
            <Heading kicker={DESKS.kicker} title={DESKS.title} lede={DESKS.lede} id="desks-title" />
            <ol className="bp-ladder">
              {DESKS.ladder.map(l => (
                <li key={l.n} className={l.now ? 'is-now' : undefined}>
                  <p className="bp-step-n">{l.n}</p>
                  <h3>{l.title}</h3>
                  <p>{l.body}</p>
                  <p className="bp-status"><i aria-hidden="true" />{l.status}</p>
                </li>
              ))}
            </ol>
            <div className="bp-split">
              <div>
                <p className="eyebrow">{DESKS.testing.title.toUpperCase()}</p>
                {DESKS.testing.body.map(p => <p className="bp-prose" key={p}>{p}</p>)}
              </div>
            </div>
          </div>
        </section>

        <section id="jobs" className="bp-section" aria-labelledby="jobs-title">
          <div className="wrap">
            <Heading kicker={JOBS.kicker} title={JOBS.title} lede={JOBS.lede} id="jobs-title" />
            <ul className="bp-jobs">
              {JOBS.groups.map(g => {
                const Icon = jobIcons[g.icon as keyof typeof jobIcons];
                return <li key={g.title}><h3><Icon size={18} aria-hidden="true" />{g.title}</h3><p>{g.body}</p></li>;
              })}
            </ul>
          </div>
        </section>

        <section id="runs" className="bp-section" aria-labelledby="runs-title">
          <div className="wrap">
            <Heading kicker={RUNS.kicker} title={RUNS.title} lede={RUNS.lede} id="runs-title" />
            <DeployDiagram columns={RUNS.deploy} />
            <p className="bp-diagram-cap">Credentials are kept on the server, outside the knowledge base. brainOS does not train models on customer data; provider handling and retention are part of the architecture review.</p>
            <table className="bp-spec">
              <thead><tr><th scope="col">Part</th><th scope="col">What it is</th><th scope="col">Note</th></tr></thead>
              <tbody>
                {RUNS.spec.map(s => <tr key={s.part}><th scope="row">{s.part}</th><td>{s.what}</td><td>{s.note}</td></tr>)}
              </tbody>
            </table>
            <p><GuideLink className="bp-quiet-link" href="/compare/brain-os-vs-in-house">Compare building freight AI in-house with brainOS</GuideLink></p>
            <div className="bp-split is-gap">
              <div>
                <p className="eyebrow">{RUNS.conversation.title.toUpperCase()}</p>
                <p className="bp-prose">{RUNS.conversation.lede}</p>
                <dl className="security-review is-plain">
                  {RUNS.conversation.rows.map(r => <div key={r.title}><dt>{r.title}</dt><dd>{r.body}</dd></div>)}
                </dl>
              </div>
              <div className="bp-callout">
                <span className="small-label">A CONTROL SHAPED BY USE</span>
                <p>{RUNS.conversation.story}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="travels" className="bp-section" aria-labelledby="travels-title">
          <div className="wrap">
            <div className="bp-context-heading">
              <Heading kicker={TRAVELS.kicker} title={TRAVELS.title} lede={TRAVELS.lede} id="travels-title" />
              <ContextImage src="construction" />
            </div>
            <ul className="bp-deploys">
              {TRAVELS.deployments.map(d => (
                <li key={d.name}>
                  <h3>{d.name}</h3>
                  <p className="bp-status"><i aria-hidden="true" />{d.status}</p>
                  <p>{d.body}</p>
                  <dl>{d.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="limits" className="bp-section" aria-labelledby="limits-title">
          <div className="wrap">
            <Heading kicker={NOT.kicker} title={NOT.title} lede={NOT.lede} id="limits-title" />
            <ul className="bp-limits">
              {NOT.rows.map(r => <li key={r.assume}><span>{r.assume}</span><span>{r.truth}</span></li>)}
            </ul>
          </div>
        </section>

        <section id="contact" className="bp-close" aria-labelledby="close-title">
          <div className="wrap">
            <p className="eyebrow">{CLOSE.kicker}</p>
            <h2 id="close-title">{CLOSE.title[0]}<br /><span className="text-accent">{CLOSE.title[1]}</span></h2>
            <p>{CLOSE.body}</p>
            <a className="primary-button" href={commercialMeeting("/brain-os/technical").href} target="_blank" rel="noreferrer"><span>{CLOSE.primary.label}</span></a>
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

import { UnbilledReport } from "@/app/freight-review/unbilled-report";
import { FieldForm } from "@/app/freight-review/field-forms";
import { FreightTest } from "@/app/freight-review/section";
import { topicFor, studySourcesFor } from "@/app/freight-review/briefs";
import { Link } from "@astryxdesign/core/Link";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { GuideLink } from "@/app/guides/guide-link";
import { notFound } from "next/navigation";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { referenceFor } from "@/app/evidence/references";
import { Context } from "@/app/evidence/context";
import { pageMetadata } from "@/lib/seo";
import { guides } from "../guides";
import { CommissionCheck } from "../commission-check";
import { FreightReplay } from "../freight-replay";
import { ExcelReview } from "../excel-review";
import { Practice } from "../practice";
import styles from "../guides.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ path }) => ({ slug: path.slice("/guides/".length) }));
}

async function getGuide({ params }: Props) {
  const { slug } = await params;
  return guides.find(({ path }) => path === "/guides/" + slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return pageMetadata((await getGuide(props)).path);
}

export default async function GuidePage(props: Props) {
  const guide = await getGuide(props);
  const { path, product, desk, headline, answer, sample, sources } = guide;
  const test = topicFor(path);
  const reference = referenceFor(path);
  const focus = commercialMeeting(path);
  const pricing = product === "/margins" ? "/margins/pricing" : "/pricing";
  return (
    <Frame current={path} focus={focus}>
      <ArticleData path={path} product={product} headline={headline}
        sources={[reference.url, ...sources.map(([, href]) => href), ...studySourcesFor(path)]} />
      <main id="main">
        <article className={styles.guide}>
          <header className="wrap guide-intro">
            <div>
              <nav className="eyebrow" aria-label="Breadcrumb">
                <GuideLink href="/guides">Freight guides</GuideLink> / <span aria-current="page">{desk}</span>
              </nav>
              <h1>{headline}</h1>
              <p className="lead">{answer}</p>
              <ArticleByline path={path} />
              {path === "/guides/unbilled-loads" && <p><Link className="inline" hasUnderline href="#unbilled-report">Run the unbilled loads report</Link></p>}
              {path === "/guides/mcleod-order-entry" && <p><Link className="inline" hasUnderline href="#order-verification">Get the duplicate order checklist</Link></p>}
              {path === "/guides/mcleod-order-entry"
                ? <Link className="inline" hasUnderline href="#permissions">Check permissions by role</Link>
                : <Link className="inline" hasUnderline href="#worksheet">Preview and download the Excel worksheet</Link>}
              {path === "/guides/freight-commission-audit" && <p><Link className="inline" hasUnderline href="#prior-runs">Compare closed pay runs online</Link></p>}
              {test && <p><Link className="inline" hasUnderline href="#freight-test">Test eight broker, 3PL and 4PL decisions</Link></p>}
            </div>
            <figure className={styles.record}>
              <figcaption>
                <div className={`model ${guide.illustration}`} aria-hidden="true" />
                <div><span>Sample · {desk}</span><strong>{sample.title}</strong></div>
              </figcaption>
              <dl>
                {sample.rows.map(([field, value]) => (
                  <div key={field}><dt>{field}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <a href="#review"><ArrowDownRight size={18} aria-hidden="true" />{sample.result}</a>
            </figure>
          </header>
          <section className="wrap chapter ledger" id="review">
            <div><h2>{guide.task}</h2></div>
            <ol className={styles.steps}>
              {guide.steps.map(([step, detail, link]) => (
                <li key={step}>
                  <h3>{step}</h3><p>{detail}</p>
                  {link && <GuideLink className="inline" href={link.href}>{link.label}</GuideLink>}
                </li>
              ))}
            </ol>
          </section>
          {path === "/guides/unbilled-loads" && <UnbilledReport booking={focus.href}/>}
          {path === "/guides/mcleod-order-entry" && <FieldForm name="order-verification"/>}
          {path !== "/guides/mcleod-order-entry" && <ExcelReview billing={path === "/guides/unbilled-loads"}/>}
          {test && <FreightTest topic={test} booking={focus.href}/>}
          <Practice path={path} />
          {path === "/guides/freight-commission-audit" && <CommissionCheck booking={focus.href}/>}
          <FreightReplay check={path === "/guides/mcleod-order-entry" ? "dispatch" : path === "/guides/unbilled-loads" ? "billing" : "commissions"}/>
          <section className="wrap chapter ledger" id="evidence">
            <div><h2>{guide.question}</h2></div>
            <div className="ledger-text">
              <p>{guide.explanation}</p>
              <p>{guide.evidence}</p>
              <Context source={reference}/>
              {path === "/guides/mcleod-order-entry" && <a className="inline" href="/brain-os/use-cases#dispatch-check">What if the saved order cannot be found?</a>}
              <a className="inline" href="/research/freight-operations#component-checks">See the 29 controlled freight checks and their limits</a>
              <ul className={styles.sources}>
                {path === "/guides/unbilled-loads" && <li><GuideLink href="/tools/accessorial-revenue">Accessorial revenue leakage calculator<ArrowUpRight size={16}/></GuideLink></li>}
                {path === "/guides/unbilled-loads" && <li><GuideLink href="/pilots/freight-brokerage#quote">Price a check for missed and repeated charges<ArrowUpRight size={16}/></GuideLink></li>}
                {path === "/guides/freight-commission-audit" && <li><GuideLink href="/workflows/commission-reconciliation#commission-calculator">Calculate a single load and check each broker’s split<ArrowUpRight size={16}/></GuideLink></li>}
                {path === "/guides/freight-commission-audit" && <li><GuideLink href="/compare/margins-vs-spreadsheets">When does a weekly spreadsheet need a second check?<ArrowUpRight size={16}/></GuideLink></li>}
                {path === "/guides/mcleod-order-entry" && <li><GuideLink href="/compare/brain-os-vs-ai-assistants">Compare a draft with a verified order<ArrowUpRight size={16}/></GuideLink></li>}
                {sources.map(([label, href]) => (
                  <li key={href}><a href={href}>{label}<ArrowUpRight size={16} aria-hidden="true"/></a></li>
                ))}
              </ul>
            </div>
          </section>
          <section className="wrap contact" id="contact">
            <div><h2>{guide.pilot}</h2><p className="lead">{guide.invitation}</p></div>
            <div className="actions">
              <a className="btn" href={focus.href}>{path === "/guides/freight-commission-audit" ? "Review a pay run" : path === "/guides/unbilled-loads" ? "Review a freight bill" : "Check an order together"}</a>
              <a className="btn ghost" href={pricing}>See pricing</a>
            </div>
          </section>
        </article>
      </main>
    </Frame>
  );
}

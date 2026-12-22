import { Finding } from "@/app/research/freight-operations/finding";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, Plus } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { GuideLink } from "@/app/guides/guide-link";
import { FinanceReading } from "@/app/industry-resources/reading";
import { Context } from "@/app/evidence/context";
import { references } from "@/app/evidence/references";
import { financeGuides, financeIndex, financePath } from "@/lib/finance-guides";
import { pageMetadata } from "@/lib/seo";
import { checks } from "../checks";
import styles from "../../buyer-resources/resources.module.css";
import ui from "../../industry-resources/industry.module.css";
import guide from "../guides.module.css";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return financeGuides.map(slug => ({ slug })); }
async function find({ params }: Props) {
  const { slug } = await params;
  return financeGuides.find(name => name === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return pageMetadata(financePath(await find(props)));
}

export default async function FinanceReview(props: Props) {
  const slug = await find(props);
  const path = financePath(slug), entry = financeIndex[slug], check = checks[slug];
  const reference = references[check.reference];
  return <Frame current="/financial-ops" focus={commercialMeeting(path)}>
    <ArticleData path={path} product="/financial-ops" headline={entry.title}
      sources={["/financial-ops", reference.url, "/trust"]}/>
    <main id="main">
      <article className={styles.resources}>
        <header className={`wrap guide-intro ${styles.hero}`}>
          <div>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/financial-ops"><ArrowLeft size={16}/>Financial Ops</GuideLink> / {entry.label}
            </nav>
            <h1>{entry.title}</h1>
            <p className="lead">{check.answer}</p>
            <ArticleByline path={path}/>
            <div className="actions"><a href="#review" className="btn">Follow the review</a>
              <GuideLink className="inline" href="/products">Compare products</GuideLink>
            </div>
          </div>
          <div className={`${styles.exercise} ${ui.sample}`}>
            <header><div><FileText size={18}/>Fictional example</div></header>
            <h2 className={guide.record}>{check.record}</h2>
            <dl className={guide.figures}>{check.amounts.map(([label,value]) =>
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <p>{check.conclusion}</p>
            <details data-scenario="">
              <summary><span>Separate scenario<strong>{check.change}</strong></span><Plus size={18}/></summary>
              <p>{check.revised}</p>
            </details>
          </div>
        </header>
        <section className="wrap chapter ledger" id="review">
          <div><p className="eyebrow">Review owner · {check.reviewer}</p><h2>Trace the decision</h2></div>
          <ol className={styles.steps}>{check.steps.map(([title,body],i) => <li key={title}>
            <span aria-hidden="true">0{i+1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
        </section>
        {slug === "duplicate-invoices" && <Finding topic="duplicate"/>}
        <section className="wrap chapter ledger" id="scope">
          <div><p className="eyebrow">Scope and sources</p><h2>Before you connect the ledger</h2></div>
          <div className="ledger-text">
            {slug === "accounts-payable" && <>
              <h3>Supplier invoice matching</h3>
              <p>Match the purchase order line to all posted receipts in the same unit. Ask receiving to resolve the quantity difference before accounts payable clears the invoice.</p>
              <GuideLink className="inline" href="/use-cases/manufacturing/workflows/supplier-invoice-matching#scenario">Check a partial receipt for castings</GuideLink>
            </>}
            <p>Test one closed example with read-only records. Agree on the cutoff, access and approval steps with your finance lead. Confirm connectors and any posting or messaging permissions in writing.</p>
            <Context source={reference}/>
            <p>The reference describes a method. The examples here illustrate a proposed review. Confirm your own software edition and connection with Endurance.</p>
            <ul className={styles.links}>
              <FinanceReading guide={slug}/>
              <li><GuideLink href={financePath(check.next)}>{financeIndex[check.next].title}<ArrowUpRight size={17}/></GuideLink></li>
              <li><GuideLink href="/trust">Check permissions and approvals<ArrowUpRight size={17}/></GuideLink></li>
              <li><GuideLink href="/pricing">Review pricing and onboarding<ArrowUpRight size={17}/></GuideLink></li>
            </ul>
          </div>
        </section>
      </article>
      <section className="wrap contact"><h2>Review one closed example.</h2>
        <a className="btn" href={commercialMeeting(path).href} data-workflow={entry.label}>Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

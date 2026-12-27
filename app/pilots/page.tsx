import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { ArrowUpRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { brainOSRef, breadcrumbs, StructuredData, webPage } from "@/app/structured-data";
import { guideIndustries } from "@/lib/industry-pages";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { pilotPath } from "@/lib/pilots";
import { planFor } from "./plan";
import styles from "../buyer-resources/resources.module.css";
import ui from "../evidence/pages.module.css";

export const metadata = pageMetadata("/pilots");

export default function Pilots() {
  const title = "AI workflow pilot kits by industry";
  const plans = guideIndustries.map(({ slug }) => planFor(slug));
  const focus = commercialMeeting("/pilots");
  return <Frame focus={focus} current="/pilots">
    <StructuredData graph={[webPage("/pilots", {
      "@type": "CollectionPage", name: title, about: brainOSRef,
      mainEntity: { "@type": "ItemList", itemListElement: plans.map((plan, i) => ({
        "@type": "ListItem", position: i + 1, name: plan.title, url: SITE_URL + pilotPath(plan.slug),
      })) },
    }), breadcrumbs([[SITE_NAME, "/"], ["Industry pilot kits", "/pilots"]])]}/>
    <main id="main" className={ui.page}>
      <DirectoryIntro path="/pilots">
        <h1>{title}</h1>
        <p className="lead">Pick one workflow. Run four fictional records through your current process and compare the results with the answer key. Each kit includes a CSV and six checks before you connect real data. Download a quote brief for the same workflow to compare fees and review time.</p>
        <nav className={ui.links} aria-label="Plan a workflow pilot">
          <a href="#baseline">Check production readiness</a>
          <a href="/compatibility">Check software compatibility</a>
        </nav>
      </DirectoryIntro>
      <nav className={`wrap ${styles.directory}`} aria-label="Industry pilot kits">
        {plans.map(plan => <a key={plan.slug} href={pilotPath(plan.slug)}>
          <span>{plan.industry}</span><div><h2>{plan.title}</h2><p>{plan.goal}</p></div>
          <ArrowUpRight size={20} aria-hidden="true"/>
        </a>)}
      </nav>
      <section className="wrap chapter ledger" id="baseline">
        <h2>How do you know an AI pilot is ready for production?</h2>
        <div className="ledger-text">
          <p>An AI workflow is ready for a limited rollout when it meets your cost and accuracy targets and the team can catch, stop and correct a failed action. Decide who approves each change and what would halt the pilot before testing.</p>
          <p>Use the kit to rehearse. Then run both methods on the same approved set of closed cases. Compare completion rates, incorrect actions, staff minutes and cost per verified task. For invoice matching, ask the reviewer to trace each charge to a receipt or explain the hold.</p>
          <p>Keep production writes disabled if a restricted user can change a record, a failed save goes unnoticed or a retry creates a duplicate.</p>
          <nav className={ui.links} aria-label="Evaluate a pilot">
            <GuideLink href="/tools/ai-agent-roi">Calculate AI agent ROI</GuideLink>
            <a href="/resources/research-review.zip" download>Download all 12 exercise sets and answer keys (ZIP)</a>
            <a href="/enterprise#rfp">Score vendors against your requirements</a>
            <GuideLink href="/compare">Compare tools by workflow</GuideLink>
            <a href="/trust#recovery">Test failure recovery</a>
          </nav>
        </div>
      </section>
      <section className="wrap contact"><h2>Choose a test with your team.</h2>
        <a className="btn" href={focus.href} data-workflow="Industry pilot kits">{focus.plan.title}</a>
      </section>
    </main>
  </Frame>;
}

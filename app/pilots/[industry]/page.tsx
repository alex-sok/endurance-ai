import { ControllerPlan } from "@/app/freight-review/controller-plan";
import { AuditExample } from "@/app/freight-review/audit-example";
import { GuideLink } from "@/app/guides/guide-link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download, Plus } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { calculatorFor, industries, reading } from "@/lib/industry-reading";
import { kitPath, pilotPath } from "@/lib/pilots";
import { toolPath } from "@/lib/operations-tools";
import { Stack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { buying } from "../buying";
import { DecisionDate } from "../../enterprise/decision-date";
import { Checklist } from "../checklist";
import { pilotMeeting, purchaseFile, schedule, scopes } from "../purchasing";
import { planFor } from "../plan";
import ui from "../pilots.module.css";
import styles from "../../evidence/pages.module.css";

export const dynamicParams = false;
type Props = {params: Promise<{industry: string}>};
export function generateStaticParams() { return industries.map(industry => ({industry})); }
async function find({params}: Props) {
  const {industry} = await params;
  return industries.find(key => key === industry) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return pageMetadata(pilotPath(await find(props)));
}

export default async function Pilot(props: Props) {
  const slug = await find(props);
  const plan = planFor(slug);
  const page = pilotPath(slug);
  const freight = slug === "freight-brokerage";
  const headline = freight ? "Freight revenue leakage audit for brokers and 3PLs" : plan.title;
  const brief = buying[slug];
  const calculator = calculatorFor(slug);
  const { tool } = reading[slug];
  const focus = pilotMeeting("pilot." + slug)!;
  return <Frame current="/pilots" focus={focus}>
    <StructuredData graph={[productPage(page, "/"), {
      "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Industry pilot kits", item: SITE_URL + "/pilots" },
        { "@type": "ListItem", position: 2, name: headline, item: SITE_URL + page },
      ],
    }]}/>
    <main id="main" className={`${styles.page} ${ui.pilot}`}>
      <header className="wrap directory-intro">
        <GuideLink className="eyebrow" href="/pilots"><ArrowLeft size={16}/> Industry pilot kits · {plan.industry}</GuideLink>
        <h1>{headline}</h1>
        <p className="lead">{freight
          ? "Freight revenue leakage occurs when an agreed charge never reaches the shipper’s invoice. Compare load records and supporting documents with posted lines, open drafts, waivers and credits. A billed load can still be missing a fee."
          : plan.goal}</p>
        <Text as="p" display="block" size="lg">{freight
          ? "Start with one shipper and a closed week. Check detention, layover, unloading and truck ordered but not used (TONU) charges. The sample report shows which amounts to review, who needs proof and what was collected."
          : brief.summary}</Text>
        <div className="actions">
          {freight ? <>
            <Link className="btn" href="#charge-review">Try the audit</Link>
            <Link hasUnderline href="#controller-plan">Build a controller review</Link>
            <Link hasUnderline href={focus.href}>Review a month of freight billing</Link>
          </> : <>
          <a className="btn" href={kitPath(slug)} data-pilot-kit="" download><Download size={17}/>Download pilot kit</a>
          <a className="inline" href="#checklist">Run the six checks</a>
          <Link hasUnderline href="#quote">Compare vendor quotes</Link>
          <Link hasUnderline href="#approval">Plan the approval</Link>
          <Link hasUnderline href="#decision-date">Set a signature date</Link>
          </>}
        </div>
        {!freight && <p className="source-line">ZIP · Four fictional records, a separate CSV answer key and an implementation checklist</p>}
      </header>
      {freight && <AuditExample/>}
      <section className="wrap chapter ledger" id="test-records">
        <div>
          <p className="eyebrow">01 · Read-only exercise</p>
          <h2>{freight ? plan.title : "Review each record"}</h2>
          {freight && <Stack gap={3} hAlign="start">
            <Text as="p">{plan.goal}</Text>
            <Link className="btn" href={kitPath(slug)} data-pilot-kit="" download>Download pilot kit</Link>
            <Text as="p" type="supporting">ZIP · Four separate fictional records, a CSV answer key and an implementation checklist</Text>
            <Link hasUnderline href="#checklist">Run the six checks</Link>
            <Link hasUnderline href="#quote">Compare vendor quotes</Link>
            <Link hasUnderline href="#approval">Plan the approval</Link>
            <Link hasUnderline href="#decision-date">Set a signature date</Link>
          </Stack>}
          <p className={ui.intro}>Start with 01-records.csv. Compare your result with the answer key below. A blank means a record is missing.</p>
        </div>
        <div className="ledger-text">
          {freight && <Text as="p">{brief.summary}</Text>}
          <h3>Review owner</h3><p>{plan.owner}</p>
          <h3>Source records</h3><p>{plan.inputs}.</p>
          <h3>Calculation</h3><p>{plan.method}</p>
          <a className="inline" href={toolPath(tool)}>{calculator.title}<ArrowUpRight size={16}/></a>
        </div>
      </section>
      <section className={`wrap chapter ${ui.records}`} aria-label="Fictional records and answers">
        {plan.cases.map(({id, values, decision, action}) => <article key={id}>
          <h3>{id}</h3>
          <dl>{plan.fields.map((name, i) => <div key={name}><dt>{name}</dt>
            <dd>{values[i]?.toLocaleString("en-US", {maximumFractionDigits: 2}) ?? "Missing"}</dd></div>)}</dl>
          <details><summary>Check answer <Plus size={17} aria-hidden="true"/></summary>
            <strong>{decision}</strong><p>{action}</p>
          </details>
        </article>)}
      </section>
      <section className="wrap chapter ledger" id="checklist">
        <div><p className="eyebrow">02 · Implementation checklist</p><h2>Is the pilot ready for review?</h2></div>
        <Checklist checks={plan.checks} rule={plan.rule}/>
      </section>
      <section className="wrap chapter ledger">
        <div><p className="eyebrow">03 · Scope</p><h2>Before a live trial</h2></div>
        <div className="ledger-text">
          <p>These are fictional cases. Confirm connector availability, access, approvals, fees and a stop procedure in writing before using company data. Time the current process and the pilot on the same cases, including review and corrections.</p>
          <ul className={styles.reading}>
            <li><a href={calculator.guide}>{calculator.label}<ArrowUpRight size={17}/></a></li>
            <li><a href={"/use-cases/" + slug}>Explore {plan.industry.toLowerCase()} workflows<ArrowUpRight size={17}/></a></li>
            <li><a href="/trust">Review access and approval controls<ArrowUpRight size={17}/></a></li>
            <li><a href="/compatibility">Check software compatibility<ArrowUpRight size={17}/></a></li>
            <li><GuideLink href="/tools/ai-agent-roi">Compare cost per verified task<ArrowUpRight size={17}/></GuideLink></li>
          </ul>
        </div>
      </section>
      {freight && <ControllerPlan entry="billing" booking={focus.href}/>}
      <section id="quote" className="wrap chapter ledger">
        <Stack gap={3} hAlign="start">
          <Heading level={2}>{brief.question}</Heading>
          <Text as="p" size="lg">Compare the cost of {brief.unit}. {brief.compare}</Text>
          <a className="btn" href={"/resources/quote-briefs/" + slug + "-quote-brief.txt"} data-quote-brief={tool} download><Download aria-hidden="true"/>Download quote brief (TXT)</a>
        </Stack>
        <Stack gap={3} className="ledger-text">
          <Heading level={3}>Who signs off on the pilot?</Heading>
          <Text as="p">Ask the {plan.owner.toLowerCase()} to review any differences. Bring the monthly count, the busiest week and time spent on corrections. Agree on a maximum cost per check before requesting a quote.</Text>
          <Heading level={3}>How do we calculate cost per check?</Heading>
          <Text as="p">Add setup, twelve months of fees, usage and staff time, including corrections. Divide by the number of completed checks in that year. Count each result once, even if it took two attempts.</Text>
          <Heading level={3}>{brief.scenario}</Heading>
          <Text as="p">{brief.test}</Text>
          <Text as="p"><strong>Pause the test if this happens.</strong> {brief.stop}</Text>
          <Link hasUnderline href="/enterprise#rfp">Download the vendor scorecard and compare bids</Link>
          <Link hasUnderline href="/tools/ai-agent-roi#review-rate">Calculate the cost of review and corrections</Link>
        </Stack>
      </section>
      <section id="approval" className="wrap chapter ledger" aria-labelledby="approval-title">
        <Stack gap={3} hAlign="start">
          <Text as="p" className="eyebrow">Executive decision</Text>
          <Heading level={2} id="approval-title">Who should approve this pilot?</Heading>
          <Text as="p" size="lg">Ask the {scopes[slug].sponsor.toLowerCase()} to review the budget with the {plan.owner.toLowerCase()}. Confirm who can sign before requesting a final quote.</Text>
          <Text as="p">Use these 15 business days as a planning example after access approval. Agree on actual dates and fees in writing.</Text>
          <Link hasUnderline href={purchaseFile(slug)} download>Download the {plan.industry.toLowerCase()} approval brief (TXT)</Link>
          <Link hasUnderline href="/tools/ai-agent-roi#rollout">Model the downside and download a CFO business case</Link>
          <Link hasUnderline href="/enterprise#purchasing">Review purchasing steps across locations</Link>
        </Stack>
        <Stack gap={5} className="ledger-text">
          {schedule(slug).map(([label, text]) => <Stack gap={2} key={label}>
            <Heading level={3}>{label}</Heading>
            <Text as="p">{text}</Text>
          </Stack>)}
          <Text as="p">Keep the existing process in place until all six checks pass. If a check fails, document the exception and repeat it after correction. Agree separately on any rollout.</Text>
        </Stack>
      </section>
      <DecisionDate standalone context={{
        title: plan.industry, reviewer: plan.owner, sponsor: scopes[slug].sponsor,
        test: scopes[slug].proof, meeting: focus.href,
      }}/>
      <section className="wrap contact"><h2>Compare your findings.</h2>
        <a className="btn" href={focus.href} data-workflow={focus.workflow}>Review the pilot and quote</a>
      </section>
    </main>
  </Frame>;
}

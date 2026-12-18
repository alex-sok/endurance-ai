import { ArrowLeft, ArrowUpRight, FileText, Plug, Plus } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { IndustryMain } from "./industry-main";
import { WorkflowReading } from "./reading";
import { referenceFor } from "@/app/evidence/references";
import { toolForPage, toolIndex, toolPath } from "@/lib/operations-tools";
import { Context } from "@/app/evidence/context";
import { PracticalCheck } from "@/app/evidence/practical-check";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { headline, hubPath, sections, topicPath, type Sector, type Topic, type Section, type TopicPath } from "@/lib/industry-pages";
import { Scene } from "./scene";
import { Cost } from "./cost";
import { labels } from "./navigation";
import { recordFor } from "./records";
import styles from "../buyer-resources/resources.module.css";
import ui from "./industry.module.css";

type RecordData = ReturnType<typeof recordFor>;

function Scenario({ guide, sector }: { guide: RecordData; sector: Sector }) {
  return <div id="scenario" className={`${styles.exercise} ${ui.sample}`}>
    <header><div><FileText size={18}/>Fictional record</div></header>
    <Scene sector={sector}/>
    <p>{guide.example}</p>
    <p className={ui.result}><strong>Initial result</strong> {guide.finding}</p>
    <details data-scenario="">
      <summary><span>Separate scenario · Recheck the result<strong>{guide.change}</strong></span><Plus size={19} aria-hidden="true"/></summary>
      <p><strong>Revised result</strong> {guide.revised}</p>
    </details>
    <a className="quiet" id="try-workflow" href="#try-workflow" aria-haspopup="dialog" data-app={guide.app}>
      Try {guide.demo.name} <ArrowUpRight size={16}/>
    </a>
  </div>;
}

function Pilot({ guide, sector }: { guide: RecordData; sector: Sector }) {
  return <div className={`${styles.exercise} ${ui.sample}`}>
    <header><div><Plug size={18}/>Proposed pilot · Read only</div></header>
    <Scene sector={sector}/>
    <dl>
      <div><dt>Source records</dt><dd>{guide.demo.systems}</dd></div>
      <div><dt>Match fields</dt><dd>{guide.keys}</dd></div>
      <div><dt>Review owner</dt><dd><a className="inline" href="#permissions">{guide.reviewer}</a></dd></div>
    </dl>
  </div>;
}

function FieldMapping({ guide, topic, sector }: { guide: RecordData; topic: Topic; sector: Sector }) {
  const [source, related, expected] = guide.mapping;
  const [scenario, failure, response] = guide.access;
  return <section className="wrap chapter ledger" id="example">
    <div>
      <p className="eyebrow">Fictional field mapping</p>
      <h2>{topic.title} · Which fields should match?</h2>
    </div>
    <div className="ledger-text">
      <dl className={ui.mapping}>
        <div><dt>Source fields</dt><dd>{source}</dd></div>
        <div><dt>Related fields</dt><dd>{related}</dd></div>
        <div><dt>Expected result</dt><dd>{expected}</dd></div>
      </dl>
      <h3>How should the {sector.name.toLowerCase()} team test for incorrect matches and outdated records?</h3>
      <p><strong>{topic.system} integration</strong> · Use read-only access to check {guide.keys}.</p>
      <p><strong>Exception test</strong> · {guide.test}</p>
      <div id="permissions">
        <h3>{topic.title} pilot permissions</h3>
        <p><strong>Who should review the records?</strong> {guide.reviewer}. Check the match above with an authorized test account and record the last successful read.</p>
        <p><strong>What if a user lacks permission?</strong> {scenario}</p>
        <dl className={ui.mapping} data-access-test="">
          <div><dt>Fail the test if this happens</dt><dd>{failure}</dd></div>
          <div><dt>Expected response</dt><dd>{response}</dd></div>
        </dl>
        <p>Keep writes disabled. For restricted information, verify that neither the record nor a summary appears in results, previews or exports.</p>
      </div>
      <p><strong>Measure</strong> · Track {topic.metric}.</p>
    </div>
  </section>;
}

const hourlyRate = 40;
const dollars = (amount: number) => "$" + amount.toLocaleString("en-US");

function staffCosts([count, , current, pilot]: RecordData["workload"]): [number, number] {
  const monthly = (minutes: number) => Math.round(count * minutes * hourlyRate / 60);
  return [monthly(current), monthly(pilot)];
}

function Comparison({ guide, topic, sector }: { guide: RecordData; topic: Topic; sector: Sector }) {
  const [count, unit, current, pilot] = guide.workload;
  const [left, right] = staffCosts(guide.workload);
  const delta = 12 * (left - right);
  const estimate = (minutes: number, cost: number) =>
    count + " × " + minutes + " minutes = " + count * minutes + " minutes monthly. " +
    dollars(cost) + " monthly, " + dollars(cost * 12) + " annually.";
  const rows = [
    ["Review method", guide.manual, guide.trial],
    ["Staff time and cost", estimate(current, left), estimate(pilot, right)],
  ];
  return <section className={`wrap chapter ${styles.compare}`} id="evaluation">
    <p className="eyebrow">Fictional cost example</p>
    <h2>What would it cost to review {count} {unit} a month?</h2>
    <p className={ui.hint}>Both estimates use {dollars(hourlyRate)} per staff hour, including overhead. Replace the sample times with your own.</p>
    <table>
      <thead><tr><th scope="col">Decision</th><th scope="col">{topic.alternative}</th><th scope="col">brainOS pilot</th></tr></thead>
      <tbody>{rows.map(([key, current, proposed]) => <tr key={key}><th scope="row">{key}</th>
        <td><span>{topic.alternative}</span>{current}</td><td><span>brainOS pilot</span>{proposed}</td></tr>)}</tbody>
    </table>
    <p className={ui.hint}>{delta > 0
      ? `At ${count} ${unit} a month, the estimated time saved covers up to ${dollars(delta)} in additional first-year fees and setup.`
      : delta < 0 ? `Here the pilot needs ${dollars(-delta)} more in staff costs in year one. It would need to cost that much less in fees and setup to break even.`
      : "Both methods use the same staff time here. Setup and recurring fees determine the first-year cost difference."}
      {" "}<a className="inline" href="#costs">Calculate with your own costs</a></p>
    <h3 className={ui.check}>What could change the decision?</h3>
    <p className={ui.hint}>{guide.costCheck}</p>
    <p className={ui.hint}><strong>Review owner</strong> · {guide.reviewer}. Track {topic.metric}.</p>
    <p className={ui.hint}><a className="inline" href={topicPath(sector, "workflows", topic) + "#scenario"}>
      Test a correction · {guide.change}
    </a></p>
  </section>;
}

function scopeFor(sector: Sector) {
  if (sector.slug === "construction") {
    return "Endurance documented one construction project in development in autumn 2026, with Teams, field service records and a dated copy of an accounting ledger. This workflow is a fictional example. Confirm connector availability in writing.";
  }
  return "Confirm access and connector availability with Endurance for your records.";
}

type Props = { sector: Sector; topic: Topic; section: Section; path: TopicPath };

export function IndustryGuide({ sector, topic, section, path }: Props) {
  const guide = recordFor(topic);
  const review = guide.review?.[section];
  const reference = referenceFor(topic.slug);
  const tool = toolForPage[topicPath(sector, "workflows", topic)];
  const workflow = section === "workflows", comparison = section === "compare";
  const hub = hubPath(sector);
  const title = headline(section, topic);
  const lead = workflow ? guide.answer : comparison
    ? "Your existing " + topic.alternative.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) + " may be enough when " + guide.sufficient[0].toLowerCase() + guide.sufficient.slice(1)
    : guide.matchRule + " Confirm the connection with Endurance before using live data.";
  const sources = [
    ["How Endurance scopes integrations", "/brain-os/technical#travels"],
    ["Permissions and approval controls", "/brain-os/technical#guard"],
    ["brainOS pricing and scope", "/pricing"],
  ];

  const intro = <div>
    <nav className="eyebrow" aria-label="Breadcrumb">
      <a href={hub}><ArrowLeft size={16} aria-hidden="true"/>{sector.name}</a> / <a href={hub + "#" + section}>{labels[section]}</a>
    </nav>
    <h1>{title}</h1>
    <p className={ui.question}>{workflow ? topic.question : topic.title}</p>
    <p className="lead">{lead}</p>
    {comparison && <p className={ui.hint}>Consider a brainOS pilot when {guide.pilotWhen}.</p>}
    <ArticleByline path={path}/>
    <div className="actions">
      <a className="btn" href={comparison ? "#evaluation" : "#example"}>
        {workflow ? "See the steps" : comparison ? "Compare options" : "Test the connection"}
      </a>
      <a className="inline" href="/pricing">brainOS pricing</a>
    </div>
  </div>;

  return <Frame current="/use-cases">
    <ArticleData path={path} headline={title} product="/" industry={{ name: sector.name, path: hub }} sources={[reference.url, ...sources.map(([, href]) => href)]}/>
    <IndustryMain>
      <article className={styles.resources}>
        {comparison ? (
          <Cost intro={intro} alternative={topic.alternative} sample={staffCosts(guide.workload)}><Scene sector={sector}/></Cost>
        ) : (
          <header className={`wrap guide-intro ${styles.hero}`}>
            {intro}
            {workflow ? <Scenario guide={guide} sector={sector}/> : <Pilot guide={guide} sector={sector}/>}
          </header>
        )}
        {workflow && <PracticalCheck subject={topic.slug}/>}
        {workflow ? (
          <section className="wrap chapter ledger" id="example">
            <div>
              <p className="eyebrow">Workflow steps</p>
              <h2>{guide.demo.name}</h2>
            </div>
            <div className="ledger-text">
              <p><strong>Who checks the inputs?</strong> {guide.reviewer}. Start with the original inputs, then test the correction separately.</p>
              <p><strong>Records to check</strong> · {guide.demo.systems}</p>
              <ol className={styles.steps}>{guide.demo.steps.map((step, i) =>
                <li key={step}><span aria-hidden="true">0{i+1}</span><p>{step}</p></li>)}</ol>
              <p className={ui.follow}>Before closing the review, check {guide.keys}.</p>
            </div>
          </section>
        ) : comparison ? <Comparison guide={guide} topic={topic} sector={sector}/> : <FieldMapping guide={guide} topic={topic} sector={sector}/>}
        <section className="wrap chapter ledger" id="scope">
          <div>
            <p className="eyebrow">Scope and evidence</p>
            <h2>{review?.question ?? "What to confirm"}</h2>
          </div>
          <div className="ledger-text">
            {review && <p>{review.answer}</p>}
            <Context source={reference}/>
            <p>{scopeFor(sector)}</p>
            <p>brainOS pricing depends on usage and integrations. Workflow apps and onboarding are separate. Ask for a written quote covering {guide.demo.systems}.</p>
            <ul className={styles.links}>
              {(workflow || comparison) && <li>
                <a href={topicPath(sector, "integrations", topic) + "#permissions"}>Check pilot permissions<ArrowUpRight size={18}/></a>
              </li>}
              {tool && <li><a href={toolPath(tool)}>{toolIndex[tool].title}<ArrowUpRight size={18}/></a></li>}
              {workflow && <WorkflowReading path={path}/>}
              {sections.filter(other => other !== section).map(other =>
                <li key={other}><a href={topicPath(sector, other, topic)}>{headline(other, topic)}<ArrowUpRight size={18}/></a></li>)}
              {sources.map(([label, href]) => <li key={href}><a href={href}>{label}<ArrowUpRight size={18}/></a></li>)}
            </ul>
          </div>
        </section>
        <section className="wrap contact">
          <h2>Walk through a sample with us.</h2>
          <a className="btn" href="/book" data-workflow={sector.name + " · " + topic.title}>Book a walkthrough</a>
        </section>
      </article>
    </IndustryMain>
  </Frame>;
}

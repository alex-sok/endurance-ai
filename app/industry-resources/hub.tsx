import { EvaluationCase } from "@/app/enterprise/evaluation";
import { evaluationMeeting } from "@/app/enterprise/evaluations";
import { DecisionCheck } from "@/app/buyer-resources/decision-check";
import { industryMeeting } from "@/app/book/industry-meetings";
import {
  ArrowDown, ArrowUpRight, Banknote, Building2, CalendarDays, Camera, ClipboardCheck, Clock,
  Coins, FileCheck2, FileText, Flag, FolderOpen, HardHat, Inbox, MapPin, PackageCheck,
  Paperclip, PenLine, ReceiptText, RefreshCw, Ruler, ScrollText, UserRound, Wrench, type LucideIcon,
} from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { IndustryMain } from "./industry-main";
import { IndustryReading } from "./reading";
import { GuideLink } from "@/app/guides/guide-link";
import { StructuredData } from "@/app/structured-data";
import { SampleRecord } from "@/app/use-cases/sample-record";
import { IndustryModel, modelPin } from "./artwork";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { headline, hubPath, sections, topicPath, type Sector } from "@/lib/industry-pages";
import { labels } from "./navigation";
import { recordFor } from "./records";
import { Scene } from "./scene";
import { showcases } from "./showcases";
import styles from "../use-cases/showcase.module.css";
import ui from "./industry.module.css";

const icons = {
  construction: [ReceiptText, HardHat, PenLine],
  manufacturing: [FileText, PackageCheck, Paperclip],
  "real-estate": [Building2, FolderOpen, Paperclip],
  "auto-dealerships": [Banknote, Wrench, Paperclip],
  "architecture-firms": [FileText, Ruler, FileCheck2],
  energy: [ClipboardCheck, Camera, Paperclip],
  facilities: [Inbox, MapPin, Building2],
  "golf-courses": [Flag, UserRound, PenLine],
  "wealth-management": [CalendarDays, Clock, RefreshCw],
  hospitality: [Banknote, ReceiptText, Paperclip],
  "legal-services": [Coins, ScrollText, PenLine],
} satisfies Record<Sector["slug"], [LucideIcon, LucideIcon, LucideIcon]>;
const links = { workflows: "Workflows", integrations: "Integrations", compare: "Compare" };
const instructions = {
  workflows: "Try a sample record. Change one detail and check what the reviewer should do next.",
  integrations: "Plan a read-only test with your own systems. Confirm connector availability with Endurance before starting a pilot.",
  compare: "Compare your current costs with a proposed brainOS pilot. Fictional example only. Prices require a written quote. Savings are not guaranteed.",
};

export function IndustryHub({ sector }: { sector: Sector }) {
  const path = hubPath(sector);
  const feature = showcases[sector.slug];
  const [FixedIcon, FieldIcon, ActionIcon] = icons[sector.slug];
  const items = sections.flatMap(section => sector.topics.map(topic => ({
    section, topic, guide: recordFor(topic), name: headline(section, topic), href: topicPath(sector, section, topic),
  })));
  const featured = items.find(item => item.section === "workflows" && item.topic.slug === feature.topic);
  if (!featured) throw new Error("Missing featured workflow for " + sector.slug);

  const collection = {
    "@type": "CollectionPage", name: feature.heading, url: SITE_URL + path, description: sector.intro,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
    mainEntity: { "@type": "ItemList", itemListElement: items.map(({ name, href }, index) => ({
      "@type": "ListItem", position: index + 1, name, url: SITE_URL + href,
    })) },
  };
  const focus = industryMeeting(sector, "workflows", featured.topic);
  return <Frame current="/use-cases" focus={focus} choices={sector.slug === "architecture-firms" ? [evaluationMeeting("rfq-review")] : undefined}>
    <StructuredData graph={[collection]}/>
    <IndustryMain>
      <header className="wrap guide-intro">
        <div>
          <nav className="eyebrow" aria-label="Breadcrumb">
            <GuideLink href="/use-cases#industries">Use cases</GuideLink> / <span aria-current="page">{sector.name}</span>
          </nav>
          <h1>{feature.heading}</h1>
          <p className="lead">{feature.lead}</p>
          <div className="actions">
            <a className="btn" id="try-workflow" href="#try-workflow" aria-haspopup="dialog" data-app={featured.guide.app}>
              {feature.demo}
            </a>
            <a className="inline" href={focus.href} data-workflow={focus.workflow}>Book a walkthrough</a>
          </div>
        </div>
        <a className={styles.illustration} href="#example"
          style={modelPin(sector.slug)}>
          <IndustryModel slug={sector.slug} priority/>
          <span className={styles.tag}>{feature.marker}<ArrowDown size={15} aria-hidden="true"/></span>
        </a>
      </header>

      <section className={`wrap chapter ${styles.split}`} aria-labelledby="example-question">
        <div className="ledger-text">
          <h2 id="example-question">{feature.question}</h2>
          <p>{feature.setup}</p>
          <p>{feature.change}</p>
          <a className="inline" href={featured.href}>{featured.topic.title} workflow</a>
          <a className="inline" href={topicPath(sector, "integrations", featured.topic)}>{featured.topic.system} integration plan</a>
        </div>
        <SampleRecord id="example" sample={feature.sample} context={feature.context}
          icons={{
            fixed: <FixedIcon aria-hidden="true"/>,
            field: <FieldIcon aria-hidden="true"/>,
            action: <ActionIcon size={16} aria-hidden="true"/>,
          }}>
          <Scene sector={sector} inRecord/>
        </SampleRecord>
      </section>

      <nav className={`wrap ${ui.contents}`} aria-label="On this page">
        {sections.map(key => <a key={key} href={"#" + key}>{links[key]} <ArrowDown size={15} aria-hidden="true"/></a>)}
      </nav>
      {sections.map(section => <section key={section} className="wrap chapter ledger" id={section}>
        <div><h2>{labels[section]}</h2><p className={ui.hint}>{instructions[section]}</p></div>
        <nav className={ui.list} aria-label={labels[section]}>
          {items.filter(item => item.section === section).map(({ guide, name, href, topic }) =>
            <a key={href} href={href}>
              <div><h3>{name}</h3>
                <p>{section === "workflows" ? topic.example : section === "integrations" ? topic.matchQuestion : topic.compareQuestion}</p>
                {section === "workflows" && ["warranty-claim-follow-up", "work-order-triage", "delivery-payout-checks", "tee-time-cancellations", "billing-lockup-review"].includes(topic.slug) &&
                  <p>{guide.answer}</p>}</div>
              <ArrowUpRight size={20} aria-hidden="true"/>
            </a>)}
        </nav>
      </section>)}
      {sector.slug === "construction" && <DecisionCheck name="construction"/>}
      {sector.slug === "architecture-firms" && <EvaluationCase name="rfq-review"/>}
      <IndustryReading industry={sector.slug}/>
      <section className="wrap contact" id="contact">
        <div><h2>{feature.close}</h2><p className="lead">{feature.prompt}</p></div>
        <div className="actions">
          <a className="btn" href={focus.href} data-workflow={focus.workflow}>{focus.plan.title}</a>
          <a className="btn ghost" href="/pricing#compare">Compare products</a>
        </div>
      </section>
    </IndustryMain>
  </Frame>;
}

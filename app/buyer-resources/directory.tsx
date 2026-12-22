import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { GuideLink } from "@/app/guides/guide-link";
import type { ReactNode } from "react";
import { industryGroups, IndustryLinks } from "@/app/industry-resources/navigation";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { Directory, Detail } from "@/lib/buyer-pages";
import { workflows } from "./workflows";
import { comparisons } from "./comparisons";
import { BANDS } from "@/components/margins/pricing-content";
import { integrations } from "./integrations";
import type { Entry } from "./types";
import styles from "./resources.module.css";

export const resources: Record<Detail, Entry> = { ...workflows, ...integrations, ...comparisons };
export const directories = {
  "/workflows": {
    label: "Workflows",
    title: "Workflows by industry",
    intro: "Choose a task and try it with sample records. Change a quantity, date or charge to see what your team should review next.",
    note: "Bring a case from your own desk",
    action: "Choose a recent order, invoice or claim that needed a correction. Remove identifying details and compare your team’s decision with the steps in the example.",
    closing: "Review a workflow with us.", workflow: "Industry workflows",
  },
  "/integrations": {
    label: "Integrations",
    title: "brainOS integrations",
    intro: "Find the software your team uses and check what brainOS can read or update.",
    note: "Which accounting software was connected?",
    action: "The broker had no QuickBooks connection in September 2026. You can see DAT, Samsara and QuickBooks in the demo. None was connected to the brokerage on September 22, 2026. DAT was in development.",
    closing: "Check your software with us.", workflow: "Software integrations",
  },
  "/compare": {
    label: "Compare options",
    title: "Compare options by industry",
    intro: "Choose a tool your team uses today. See how it compares with brainOS or Margins on cost, review time and handling exceptions.",
    note: "What belongs in a fair trial?",
    action: "Include one routine case, one missing document and one correction. Track review time, incorrect decisions and any work that falls back to a person. Include implementation and support in the cost for each option.",
    closing: "Compare your options with us.", workflow: "Software comparison",
  },
};

export function pathsFor(group: Directory) {
  return (Object.keys(resources) as Detail[]).filter(path => path.startsWith(group + "/"));
}

function guideList(guides: { path: string; label: string }[]) {
  return guides.map(({ path, label }, i) => ({
    "@type": "ListItem", position: i + 1, name: label, url: SITE_URL + path,
  }));
}

export function ResourceDirectory({ group, children }: { group: Directory; children?: ReactNode }) {
  const info = directories[group];
  const freight = pathsFor(group).map(path => ({
    path, label: group === "/integrations" ? resources[path].headline : resources[path].label,
    description: resources[path].headline,
  }));
  const groups = group === "/integrations" ? null
    : industryGroups(group === "/compare" ? "compare" : "workflows", freight);
  const collection = {
    "@type": "CollectionPage", name: info.title, url: SITE_URL + group,
    description: publicPages[group].description,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: groups ? groups.map(({ name, href, guides }, i) => ({
        "@type": "ListItem", position: i + 1, name, url: SITE_URL + href,
        item: { "@type": "ItemList", name, itemListElement: guideList(guides) },
      })) : guideList(freight),
    },
  };
  const focus = group.startsWith("/workflows") ? undefined : commercialMeeting(group);
  return <Frame focus={focus} current={group}>
    <StructuredData graph={[collection]}/>
    <main id="main" className={styles.resources}>
      <DirectoryIntro path={group}>
        <h1>{info.title}</h1>
        <p className="lead">{info.intro}</p>
      </DirectoryIntro>
      {children}
      {groups ? <IndustryLinks title={info.title} groups={groups}/> :
        <nav className={`wrap ${styles.directory}`} aria-label={info.label}>
          {Object.entries(integrations).map(([path, item]) =>
            <a href={path} key={path}>
              <span>{item.access}</span>
              <div><h3>{item.label}</h3><p>{item.headline}</p></div><ArrowUpRight aria-hidden="true"/>
            </a>)}
        </nav>}
      <section className="wrap chapter ledger" id="scope">
        <h2>{info.note}</h2>
        <div className="ledger-text">
          <p>{info.action}</p>
          {group === "/compare" && <>
            <h3>What does a brainOS quote cover?</h3>
            <p>brainOS answers questions with sources. TMS writes require a separately scoped workflow. Ask for a custom quote covering access, workflow apps and onboarding. <a className="inline" href="/products">Check plan coverage</a></p>
            <h3>Can your team maintain a dispatch integration?</h3>
            <p>Budget twelve months of engineering, monitoring and incident response. Name an owner for each connector and test a failed write before you <GuideLink className="inline" href="/compare/brain-os-vs-in-house">decide to build in-house</GuideLink>.</p>
            <h3>Is a spreadsheet still enough for payroll?</h3>
            <p>Ask a second reviewer to reproduce a commission split without searching earlier files. If the history is missing, <GuideLink className="inline" href="/compare/margins-vs-spreadsheets">compare the same run in Margins</GuideLink>. For {BANDS[0].range} weekly payees the subscription costs {BANDS[0].monthly} a month, before implementation and credits.</p>
          </>}
          <ul className={styles.links}>
            {group === "/integrations" ? <li><a href="/brain-os/technical#tools">All nine documented connections<ArrowRight size={18}/></a></li> : <>
              <li><GuideLink href="/pilots">Try an industry pilot kit<ArrowRight size={18}/></GuideLink></li>
              <li><GuideLink href="/integrations">Check software integrations<ArrowRight size={18}/></GuideLink></li>
            </>}
            <li><GuideLink href="/guides">Freight guides and worksheets<ArrowRight size={18}/></GuideLink></li>
            {group === "/workflows" && <li><GuideLink href="/compare">Compare options by industry<ArrowRight size={18}/></GuideLink></li>}
            {group === "/compare" && <li><GuideLink href="/workflows">Try a sample workflow<ArrowRight size={18}/></GuideLink></li>}
            {group === "/compare" && <li><GuideLink href="/enterprise">Compare a build with a partner and score vendors<ArrowRight size={18}/></GuideLink></li>}
            <li><a href="/case-studies">Read freight case studies<ArrowRight size={18}/></a></li>
            <li><a href="/pricing#compare">Compare products and pricing<ArrowRight size={18}/></a></li>
          </ul>
        </div>
      </section>
      <section className="wrap contact">
        <h2>{info.closing}</h2>
        <a href={focus?.href ?? "/book"} className="btn" data-workflow={info.workflow}>{focus?.plan.title ?? "Book a walkthrough"}</a>
      </section>
    </main>
  </Frame>;
}

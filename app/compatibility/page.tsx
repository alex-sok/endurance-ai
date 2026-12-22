import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { TOOLS } from "@/app/brain-os/technical/content";
import { integrations } from "@/app/buyer-resources/integrations";
import { StructuredData } from "@/app/structured-data";
import { guideIndustries, headline, topicPath } from "@/lib/industry-pages";
import { pageMetadata, publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { Finder, type Group } from "./finder";
import ui from "@/app/evidence/pages.module.css";

export const metadata = pageMetadata("/compatibility");

const industries: Group[] = guideIndustries.map(({ slug, name, sector }) => {
  if (slug === "freight-brokerage") {
    return {
      id: "freight", title: name,
      scope: "Access documented at one freight brokerage on September 22, 2026",
      rows: TOOLS.integrations.map(({ system, access, what }) => {
        const guide = Object.entries(integrations).find(([, entry]) => entry.system === system);
        return { name: guide?.[1].label ?? system, access, detail: what, href: guide?.[0] ?? "/brain-os/technical#tools" };
      }),
    };
  }
  return {
    id: slug, title: name, scope: "Proposed read-only tests · Confirm availability before a pilot",
    rows: sector.topics.map(topic => ({
      name: topic.title, access: topic.system, detail: topic.matchQuestion, task: topic.question,
      href: topicPath(sector, "integrations", topic),
      comparison: { label: headline("compare", topic), href: topicPath(sector, "compare", topic) },
    })),
  };
});

const examples: Group = {
  id: "scope", title: "Other deployments and examples",
  scope: "Each entry describes a different environment. Check your software edition and the actions you need.",
  rows: [
    { name: "DAT", access: "In development", detail: "As of September 22, DAT was still in development for the reference brokerage. Truckstop handled its live load board posts.", href: "/brain-os/technical#tools" },
    { name: "Samsara", access: "Demo only at that brokerage", detail: "The freight demo illustrates fleet data. The brokerage had no Samsara connection on September 22.", href: "/integrations#scope" },
    { name: "QuickBooks", access: "Illustrative", detail: "The freight broker had no QuickBooks connection on September 22, 2026. Confirm ledger access separately.", href: "/integrations#scope" },
    { name: "Microsoft Teams and a construction ledger", access: "In development", detail: "In autumn 2026 a construction project paired Teams with field service records and a synced copy of an on-premises ledger. Check the copy’s age before relying on a balance.", href: "/brain-os/technical#travels" },
    { name: "Slack, GitHub, Linear, Notion and Google Docs", access: "Internal use", detail: "Endurance’s engineering team works in Slack and uses project records to plan and review work. Ask which permissions a customer setup would require.", href: "/brain-os/technical#travels" },
    { name: "Stripe, Mercury, Gusto, Outlook and Slack", access: "Finance illustrations", detail: "These names illustrate a Financial Ops setup. Confirm each connection in writing. The freight mailbox and internal Slack use above have different scopes.", href: "/financial-ops#fo-connections" },
  ],
};

export default function Compatibility() {
  const title = "Can AI agents connect to my existing software?";
  return <Frame current="/compatibility" focus={commercialMeeting("/compatibility")}>
    <StructuredData graph={[{
      "@type": "CollectionPage", url: SITE_URL + "/compatibility", name: title,
      description: publicPages["/compatibility"].description,
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: industries.map((group, i) => ({
          "@type": "ListItem", position: i + 1, name: group.title, url: SITE_URL + "/compatibility#" + group.id,
          item: {
            "@type": "ItemList", description: group.scope,
            itemListElement: group.rows.map((row, j) => ({
              "@type": "ListItem", position: j + 1, url: SITE_URL + row.href, name: row.name + " · " + row.access,
            })),
          },
        })),
      },
    }]}/>
    <main id="main" className={ui.page}>
      <DirectoryIntro path="/compatibility">
        <h1>{title}</h1>
        <p className="lead">See how to test brainOS without replacing your ERP or TMS. Find your task or software, check which records need to match and compare costs with your current method.</p>
        <nav className={ui.links} aria-label="Plan an integration">
          <a href="#requirements">How do I check a legacy system?</a>
          <GuideLink href="/pilots">Download a read-only pilot exercise</GuideLink>
        </nav>
      </DirectoryIntro>
      <Finder industries={industries} examples={examples}/>
      <section className="wrap chapter ledger" id="requirements">
        <h2>Can an AI agent work with a legacy ERP or TMS?</h2>
        <div className="ledger-text">
          <p>One brokerage kept McLeod as its transportation management system (TMS) and used brainOS from Microsoft Teams. If your enterprise resource planning (ERP) system lacks a live connector, start with an approved read-only export. Check its date against the live record. An export alone cannot save a change.</p>
          <p>Bring the product name, edition, hosting setup and one anonymized record. Identify the owner of each field and how recent the data must be. Ask which records come from a live lookup and which use a dated export.</p>
          <p>Before connecting an agent to an existing ERP, IT should confirm supported actions for the installed edition. List read, draft, send and write permissions separately. Test with a restricted account. Agree on the approver and check the result in the original system. A McLeod confirmation call alone cannot prove a person approved the change. Email relies on draft-first instructions.</p>
          <p>Get the supported actions, setup fees, recurring charges and acceptance tests in the written quote. <a className="inline" href="/trust">Review access controls</a> or <a className="inline" href="/brain-os/technical#tools">read the deployment notes</a>.</p>
        </div>
      </section>
      <section className="wrap contact"><h2>Check your setup.</h2>
        <a href={commercialMeeting("/compatibility").href} className="btn" data-workflow="Software compatibility">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

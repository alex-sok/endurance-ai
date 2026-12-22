import { commercialMeeting } from "@/app/book/commercial-meetings";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { GuideLink } from "@/app/guides/guide-link";
import { ArrowUpRight } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { pageMetadata, SITE_URL, SITE_NAME, publicPages } from "@/lib/seo";
import { guides } from "./guides";
import styles from "./guides.module.css";

export const metadata = pageMetadata("/guides");
const collection = {
  "@type": "CollectionPage",
  name: "Freight brokerage guides",
  url: SITE_URL + "/guides",
  description: publicPages["/guides"].description,
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: guides.map(({ path, headline }, index) => ({
      "@type": "ListItem", position: index + 1, name: headline, url: SITE_URL + path,
    })),
  },
};

const guideMeetings = ["unbilled-loads", "freight-commission-audit", "mcleod-order-entry"].map(slug => commercialMeeting("/guides/" + slug));

export default function Guides() {
  return (
    <Frame current="/guides" choices={guideMeetings}>
      <StructuredData graph={[collection]} />
      <main id="main">
        <DirectoryIntro path="/guides">
          <h1>Freight brokerage guides</h1>
          <p className="lead">Follow an order through dispatch, billing and payday. For delivered loads with no bill date, check the invoice register before preparing a new bill. Use the worksheets to trace missing proof and commission adjustments.</p>
          <a className={`inline ${styles.download}`} href="/resources/freight-review.xlsx" download>Download both worksheets (Excel)</a>
          <p><Link className="inline" hasUnderline href="/use-cases/freight-brokerage#provider-workflows">Choose a broker, 3PL or 4PL review</Link></p>
        </DirectoryIntro>
        <nav className={`wrap ${styles.directory}`} aria-label="Freight brokerage guides">
          {guides.map(guide => (
            <a key={guide.path} href={guide.path}>
              <div className={`model ${guide.illustration}`} aria-hidden="true" />
              <div>
                <p className="eyebrow">{guide.desk}</p>
                <h2>{guide.headline}</h2>
                <p>{publicPages[guide.path].description}</p>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </nav>
        <section className="wrap chapter ledger">
          <div>
            <h2>Which product fits the job?</h2>
            <a href="/case-studies" className="inline">Read both case studies</a>
            <p><a className="inline" href="/pricing#compare">Compare products and pricing</a></p>
          </div>
          <div className="ledger-text">
            <article>
              <h3>Find a rule</h3>
              <p><a className="inline" href="/brain-os#answers">brainOS</a> looks up the customer’s written instructions and links to the source so the team can check the wording. <GuideLink className="inline" href="/compare/brain-os-vs-ai-assistants">When is an assistant enough?</GuideLink></p>
            </article>
            <article>
              <h3>Work with a live order</h3>
              <p><GuideLink className="inline" href="/use-cases/freight-brokerage">brainOS by Endurance AI Labs</GuideLink> connects those instructions with the brokerage’s TMS. Dispatch can review an order and billing can find missing documents. <GuideLink className="inline" href="/pilots/freight-brokerage">Try four billing exceptions</GuideLink>.</p>
            </article>
            <article>
              <h3>Calculate a payout</h3>
              <p><a className="inline" href="/margins">Margins</a> applies commission rules to load records, checks for duplicates and shows how a broker’s statement adds up. <GuideLink className="inline" href="/compare/margins-vs-tms">Check what your TMS already covers</GuideLink>.</p>
            </article>
          </div>
        </section>
        <section className="wrap contact">
          <h2>Which record should we check together?</h2>
          <Stack gap={3} hAlign="start">
            {guideMeetings.map(focus => {
              return <Link className="inline" key={focus.href} href={focus.href} hasUnderline>{focus.plan.title}</Link>;
            })}
          </Stack>
        </section>
      </main>
    </Frame>
  );
}

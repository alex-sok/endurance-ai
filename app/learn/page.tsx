import { commercialMeeting } from "@/app/book/commercial-meetings";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { Frame } from "@/app/experience/frame";
import { StructuredData } from "@/app/structured-data";
import { LEARN_ARTICLES, LEARN_INDEX_LINE } from "@/lib/learn-articles";
import { pageMetadata, publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import styles from "./learn.module.css";

export const metadata = pageMetadata("/learn");

const collection = {
  "@type": "CollectionPage",
  name: "Learn",
  url: SITE_URL + "/learn",
  description: publicPages["/learn"].description,
  publisher: { "@type": "Organization", "@id": SITE_URL + "/#organization", name: SITE_NAME, url: SITE_URL + "/" },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: LEARN_ARTICLES.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: article.hed,
      url: SITE_URL + "/learn/" + article.slug,
    })),
  },
};

export default function LearnIndex() {
  const focus = commercialMeeting("/learn");
  return (
    <Frame current="/learn" focus={focus}>
      <StructuredData graph={[collection]} />
      <main id="main">
        <DirectoryIntro path="/learn">
          <p className="eyebrow">Field guide</p>
          <h1>Learn</h1>
          <p className="lead">{LEARN_INDEX_LINE}</p>
        </DirectoryIntro>
        <nav className={`wrap ${styles.directory}`} aria-label="Learn essays">
          {LEARN_ARTICLES.map((article) => (
            <a key={article.slug} href={`/learn/${article.slug}`}>
              <p className="eyebrow">{article.kicker}</p>
              <div>
                <h2>{article.hed}</h2>
                <p>{article.dek}</p>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </nav>
        <section className="wrap contact">
          <h2>Where does AI sit in the week?</h2>
          <div className="actions">
            <a className="btn" href={focus.href}>Book a walkthrough</a>
          </div>
        </section>
      </main>
    </Frame>
  );
}

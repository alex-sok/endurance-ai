import { ArrowRight, ArrowUpRight } from "lucide-react";
import { workflows } from "@/app/buyer-resources/workflows";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { StructuredData } from "@/app/structured-data";
import { featuredIndustries, topicPath } from "@/lib/industry-pages";
import { pageMetadata, publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "@/app/buyer-resources/resources.module.css";
import ui from "./workflows.module.css";

export const metadata = pageMetadata("/workflows");

const title = "Workflows by industry";
const industries = featuredIndustries.map(({ slug, name, href, sector }) => ({
  slug, name, href: href + "#workflows",
  tasks: slug === "freight-brokerage"
    ? Object.entries(workflows).map(([path, entry]) => ({ path, label: entry.label, question: entry.headline }))
    : sector.topics.map(topic => ({
        path: topicPath(sector, "workflows", topic), label: topic.title, question: topic.question,
      })),
}));

const collection = {
  "@type": "CollectionPage", name: title, url: SITE_URL + "/workflows",
  description: publicPages["/workflows"].description,
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: industries.map(({ name, href, tasks }, i) => ({
      "@type": "ListItem", position: i + 1, name, url: SITE_URL + href,
      item: {
        "@type": "ItemList", name,
        itemListElement: tasks.map(({ path, label }, j) => ({
          "@type": "ListItem", position: j + 1, name: label, url: SITE_URL + path,
        })),
      },
    })),
  },
};

export default function Page() {
  return <Frame current="/workflows">
    <StructuredData graph={[collection]}/>
    <main id="main" className={styles.resources}>
      <header className={`wrap directory-intro ${styles.industryIntro}`}>
        <h1>{title}</h1>
        <p className="lead">Choose a task and try it with sample records. Change a quantity, date or charge to see what your team should review next.</p>
      </header>
      <nav id="industries" aria-label="Workflows by industry" className={`wrap ${ui.industries}`}>
        {industries.map(({ slug, name, href, tasks }) =>
          <section key={slug} id={slug}>
            <h2><a href={href}>{name}<ArrowUpRight size={18} aria-hidden="true"/></a></h2>
            <ul>
              {tasks.map(({ path, label, question }) =>
                <li key={path}><a href={path} title={question}>{label}</a></li>)}
            </ul>
          </section>)}
      </nav>
      <section className="wrap chapter ledger" id="scope">
        <h2>Bring a case from your own desk</h2>
        <div className="ledger-text">
          <p>Choose a recent order, invoice or claim that needed a correction. Remove identifying details and compare your team’s decision with the steps in the example.</p>
          <ul className={styles.links}>
            <li><GuideLink href="/pilots">Try an industry pilot kit<ArrowRight size={18}/></GuideLink></li>
            <li><GuideLink href="/integrations">Check software integrations<ArrowRight size={18}/></GuideLink></li>
            <li><GuideLink href="/guides">Freight guides and worksheets<ArrowRight size={18}/></GuideLink></li>
            <li><GuideLink href="/compare">Compare freight software<ArrowRight size={18}/></GuideLink></li>
            <li><a href="/case-studies">Read the two deployment studies<ArrowRight size={18}/></a></li>
            <li><a href="/pricing#compare">Compare products and pricing<ArrowRight size={18}/></a></li>
          </ul>
        </div>
      </section>
      <section className="wrap contact">
        <h2>Review a workflow with us.</h2>
        <a href="/book" className="btn" data-workflow="Industry workflows">Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}

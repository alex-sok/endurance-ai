import { ArrowDown, ArrowUpRight, CirclePlay, Layers, ReceiptText, Truck } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { IndustryMain } from "@/app/industry-resources/industry-main";
import { recordFor } from "@/app/industry-resources/records";
import { DirectoryArtwork } from "./directory-artwork";
import { showcases } from "@/app/industry-resources/showcases";
import { StructuredData } from "@/app/structured-data";
import { sectors, hubPath, topicPath, type Sector } from "@/lib/industry-pages";
import { pageMetadata, publicPages, SITE_URL } from "@/lib/seo";
import { IndustryDirectory } from "./industry-directory";
import { IndustryMap } from "./industry-map";
import styles from "./directory.module.css";

const path = "/use-cases";
export const metadata = pageMetadata(path);

const examples = {
  "freight-brokerage": "Match a $200 unloading receipt to a delivered load and see what’s ready to bill.",
  manufacturing: "Check a supplier’s invoice for 500 castings against two receiving slips.",
  "golf-courses": "Find the next group on the waitlist when a foursome cancels its Saturday tee time.",
  construction: "Compare progress on a $150,000 job with what the contractor has billed.",
  "architecture-firms": "Fit three civic projects and two résumés into a library proposal after the page limit changes.",
  "real-estate": "Sort 14 broker emails into distinct deals and flag the property missing a rent roll.",
  "auto-dealerships": "Check which warranty claim needs technician notes and which came back $80 short.",
  energy: "Check the photos and signatures still needed to close an inspection at Site 17.",
  "wealth-management": "Spot an outdated account statement before a household review meeting.",
  facilities: "Sort three reports of a lobby leak into work orders for the right buildings.",
  hospitality: "Trace a $60 shortfall in a restaurant’s delivery payout back to the orders and refunds.",
  "legal-services": "Check a matter’s recorded fees against the original budget and a signed amendment.",
} satisfies Record<Sector["slug"] | "freight-brokerage", string>;

function industry(slug: keyof typeof examples) {
  if (slug === "freight-brokerage") return {
    slug, id: "logistics", name: "Freight brokerage", href: "/use-cases/freight-brokerage",
    app: "billing", workflow: "Shipper Billing", fallback: "/use-cases/freight-brokerage#load-608",
  };

  const sector = sectors.find(item => item.slug === slug);
  const topic = sector?.topics.find(item => item.slug === showcases[slug].topic);
  if (!sector || !topic) throw new Error("Missing featured workflow for " + slug);
  const { app, demo } = recordFor(topic);
  return {
    slug, id: slug, name: sector.name, href: hubPath(sector),
    app, workflow: demo.name, fallback: topicPath(sector, "workflows", topic) + "#try-workflow",
  };
}

const industries = (Object.keys(examples) as (keyof typeof examples)[]).map(industry);
const collection = {
  "@type": "CollectionPage", name: "Brain OS use cases", url: SITE_URL + path,
  description: publicPages[path].description,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: industries.map(({ name, href }, index) => ({
      "@type": "ListItem", position: index + 1, name, url: SITE_URL + href,
    })),
  },
};

export default function UseCases() {
  return <Frame current={path}>
    <StructuredData graph={[collection]}/>
    <IndustryMain>
      <header className={`wrap ${styles.hero}`}>
        <div>
          <h1>Brain OS use cases</h1>
          <p className="lead">Check a freight invoice, review a warranty claim or fill an open tee time.
            Try Brain OS with sample records from your industry.</p>
          <div className="actions">
            <a className="btn" href="#industries">Explore 12 industries <ArrowDown size={16} aria-hidden="true"/></a>
            <a className="inline" href="/book" data-workflow="Brain OS use cases">Book a walkthrough</a>
          </div>
        </div>
        <IndustryMap/>
      </header>

      <IndustryDirectory>
        {industries.map(({ slug, id, name, href, app, workflow, fallback }, index) => (
          <li key={slug} id={id} className={styles.entry}>
            <a href={href} className={styles.guide} aria-label={name + " use cases"}>
              <div className={styles.landscape}><DirectoryArtwork slug={slug} view="grid" priority={index === 0}/></div>
              <div className={styles.model}><DirectoryArtwork slug={slug} view="list"/></div>
              <div className={styles.copy}>
                <h3>{name} <ArrowUpRight size={20} aria-hidden="true"/></h3>
                <p>{examples[slug]}</p>
              </div>
            </a>
            <div className={styles.actions}>
              <a href={fallback} data-app={app} aria-haspopup="dialog" aria-label={"Try demo for " + name}>
                <CirclePlay size={18} aria-hidden="true"/>Try demo
              </a>
              <a href="/book" data-workflow={workflow} aria-label={"Book a walkthrough for " + name}>Book a walkthrough</a>
            </div>
          </li>
        ))}
      </IndustryDirectory>

      <section className={`wrap chapter ledger ${styles.related}`} aria-labelledby="related-title">
        <div><h2 id="related-title">More from Endurance</h2></div>
        <div>
          <button type="button" data-catalog="" aria-haspopup="dialog">
            <Layers aria-hidden="true"/>Browse the App Store<ArrowUpRight aria-hidden="true"/>
          </button>
          <GuideLink href="/financial-ops"><ReceiptText aria-hidden="true"/>Invoice matching in Financial Ops<ArrowUpRight aria-hidden="true"/></GuideLink>
          <a href="/logistics/new/"><Truck aria-hidden="true"/>Freight marketplace for shippers and carriers<ArrowUpRight aria-hidden="true"/></a>
        </div>
      </section>
      <section className="wrap contact" id="contact">
        <div>
          <h2>See Brain OS with your workflow</h2>
          <p className="lead">Bring the tools you use and one task that slows your team down.</p>
        </div>
        <div className="actions">
          <a className="btn" href="/book" data-workflow="Brain OS use cases">Book a Brain OS demo</a>
          <a className="btn ghost" href="/demos">Explore demos</a>
        </div>
      </section>
    </IndustryMain>
  </Frame>;
}

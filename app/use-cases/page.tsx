import { Stack } from "@astryxdesign/core/Stack";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { industryMeeting } from "@/app/book/industry-meetings";
import { ArrowDown, ArrowRight, ArrowUpRight, CirclePlay, Layers, ReceiptText, Truck } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { Frame } from "@/app/experience/frame";
import { IndustryMain } from "@/app/industry-resources/industry-main";
import { recordFor } from "@/app/industry-resources/records";
import { showcases } from "@/app/industry-resources/showcases";
import { StructuredData } from "@/app/structured-data";
import { guideIndustries, topicPath } from "@/lib/industry-pages";
import { pageMetadata, publicPages, SITE_URL } from "@/lib/seo";
import { District } from "./district";
import { DirectoryArtwork } from "./directory-artwork";
import { IndustryDirectory } from "./industry-directory";
import styles from "./directory.module.css";

const path = "/use-cases";
export const metadata = pageMetadata(path);

type Industry = (typeof guideIndustries)[number];

const examples = {
  "freight-brokerage": "Match a $200 unloading receipt to a delivered load and see what’s ready to bill.",
  manufacturing: "Check a supplier’s invoice for 500 castings against two receiving slips.",
  construction: "Compare progress on a $150,000 job with what the contractor has billed.",
  energy: "Check the photos and signatures still needed to close an inspection at Site 17.",
  "architecture-firms": "Fit three civic projects and two résumés into a library proposal after the page limit changes.",
  "real-estate": "Sort 14 broker emails into distinct deals and flag the property missing a rent roll.",
  "golf-courses": "Find the next group on the waitlist when a foursome cancels its Saturday tee time.",
  "auto-dealerships": "Check which warranty claim needs technician notes and which came back $80 short.",
  facilities: "Sort three lobby leak reports into work orders when one report comes from a different tower.",
  "wealth-management": "Find a 42-day-old balance in a meeting file and check the date on its replacement.",
  hospitality: "Trace a $60 delivery payout gap to a $25 refund and the $35 that still needs explaining.",
  "legal-services": "See how a signed budget amendment changes the share of a matter’s fee cap already used.",
} satisfies Record<Industry["slug"], string>;

function industry(guide: Industry) {
  const { slug } = guide;
  if (slug === "freight-brokerage") return {
    ...guide, id: "logistics",
    app: "billing", focus: undefined, workflow: "Shipper Billing", fallback: guide.href + "#load-608",
  };

  const { sector } = guide;
  const topic = sector.topics.find(item => item.slug === showcases[slug].topic);
  if (!topic) throw new Error("Missing featured workflow for " + slug);
  const { app, demo } = recordFor(topic);
  return {
    ...guide, id: slug,
    app, focus: industryMeeting(sector, "workflows", topic), workflow: demo.name, fallback: topicPath(sector, "workflows", topic) + "#try-workflow",
  };
}

const industries = guideIndustries.map(industry);
const collection = {
  "@type": "CollectionPage", name: "brainOS use cases", url: SITE_URL + path,
  description: publicPages[path].description,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: industries.map(({ name, href }, index) => ({
      "@type": "ListItem", position: index + 1, name, url: SITE_URL + href,
    })),
  },
};

export default function UseCases() {
  return <Frame current={path} focus={commercialMeeting(path)} choices={industries.flatMap(item => item.focus ? [item.focus] : [])}>
    <StructuredData graph={[collection]}/>
    <IndustryMain>
      <header className={styles.hero}>
        <District className={styles.visual} />
        <Stack gap={0} hAlign="start" className={`wrap ${styles.intro}`}>
          <p className="eyebrow ribbon-label">Use cases</p>
          <h1>brainOS at work.</h1>
          <p className="lead">Industrial groups use brainOS to find answers in company records, draft orders and catch billing errors.</p>
          <Stack direction="horizontal" vAlign="center" wrap="wrap" className="actions">
            <a className="btn" href="#industries">
              Explore {industries.length} industries <ArrowDown size={17} aria-hidden="true"/>
            </a>
            <GuideLink className="inline" href="/demos">
              Try brainOS <ArrowRight size={16} aria-hidden="true"/>
            </GuideLink>
          </Stack>
        </Stack>
      </header>

      <IndustryDirectory>
        {industries.map(({ slug, id, name, href, app, workflow, focus, fallback }) => (
          <li key={slug} id={id} className={styles.entry}>
            <a href={href} className={styles.guide} aria-label={name + " use cases"}>
              <DirectoryArtwork slug={slug}/>
              <Stack gap={0} className={styles.copy}>
                <h3>{name} <ArrowUpRight size={20} aria-hidden="true"/></h3>
                <p>{examples[slug]}</p>
              </Stack>
            </a>
            <Stack direction="horizontal" vAlign="center" wrap="wrap" className={styles.actions}>
              <a href={fallback} data-app={app} aria-haspopup="dialog" aria-label={"Try demo for " + name}>
                <CirclePlay size={18} aria-hidden="true"/>Try demo
              </a>
              <a href={focus?.href ?? "/book?assessment=freight"} data-workflow={focus?.workflow ?? workflow} aria-label={"Book a walkthrough for " + name}>Book a walkthrough</a>
            </Stack>
          </li>
        ))}
      </IndustryDirectory>

      <section className={`wrap chapter ledger ${styles.related}`} aria-labelledby="related-title">
        <Stack gap={0}><h2 id="related-title">More from Endurance</h2></Stack>
        <Stack gap={0}>
          <button type="button" data-catalog="" aria-haspopup="dialog">
            <Layers aria-hidden="true"/>Browse the App Store<ArrowUpRight aria-hidden="true"/>
          </button>
          <GuideLink href="/financial-ops"><ReceiptText aria-hidden="true"/>Invoice matching in Financial Ops<ArrowUpRight aria-hidden="true"/></GuideLink>
          <a href="/logistics/new/"><Truck aria-hidden="true"/>Freight marketplace for shippers and carriers<ArrowUpRight aria-hidden="true"/></a>
        </Stack>
      </section>
      <section className="wrap contact" id="contact">
        <Stack gap={0}>
          <h2>See brainOS with your workflow</h2>
          <p className="lead">Bring the tools you use and one task that slows your team down.</p>
        </Stack>
        <Stack direction="horizontal" vAlign="center" wrap="wrap" className="actions">
          <a className="btn" href={commercialMeeting(path).href} data-workflow="brainOS use cases">Book a brainOS demo</a>
          <a className="btn ghost" href="/demos">Explore demos</a>
        </Stack>
      </section>
    </IndustryMain>
  </Frame>;
}

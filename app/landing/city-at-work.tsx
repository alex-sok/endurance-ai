import { Plus } from "lucide-react";
import { asset } from "@/lib/asset";
import type { TopicPath } from "@/lib/industry-pages";
import styles from "./city-at-work.module.css";

// Each link doubles as a route to the example while the App Store is loading.
const locations = [
  {
    name: "Energy", style: styles.solar, app: "inspection",
    task: "Check an inspection file for missing photos",
    href: "/use-cases/energy/workflows/inspection-closeout",
  },
  {
    name: "Real estate", style: styles.tower, app: "re-diligence",
    task: "Find missing documents in a property deal",
    href: "/use-cases/real-estate/workflows/property-diligence",
  },
  {
    name: "Construction", style: styles.crane, app: "cn-change-orders",
    task: "Find a signed change order missing from a bill",
    href: "/use-cases/construction/workflows/change-order-billing",
  },
  {
    name: "Architecture", style: styles.studio, app: "drawing-review",
    task: "Spot a conflict between plans and specifications",
    href: "/use-cases/architecture-firms/workflows/drawing-revision-review",
  },
  {
    name: "Dealerships", style: styles.showroom, app: "ad-parts",
    task: "See who needs a service appointment after parts arrive",
    href: "/use-cases/auto-dealerships/workflows/special-parts-arrivals",
  },
  {
    name: "Manufacturing", style: styles.factory, app: "shortages",
    task: "Check parts availability for a production run",
    href: "/use-cases/manufacturing/workflows/production-shortages",
  },
] satisfies { name: string; style: string; app: string; task: string; href: TopicPath }[];

export function CityAtWork() {
  return (
    <section className={styles.city} id="city" aria-labelledby="city-title">
      <header className={styles.heading}>
        <h2 id="city-title">A city at work.</h2>
        <p>Choose a location to try a Brain OS workflow.</p>
      </header>
      <div className={styles.scene}>
        {/* Keep the full frame at every width so the markers stay on their buildings. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/modern-city-twilight.webp")} width="1659" height="948" loading="lazy"
          decoding="async" className={styles.skyline} alt="" />
        <ul className={styles.locations}>
          {locations.map(({ name, style, app, task, href }) =>
            <li key={app} className={style}>
              <a className={styles.place} data-app={app} href={`${href}#try-workflow`}
                aria-haspopup="dialog" aria-label={`${name}. ${task}`}>
                {name}<Plus size={14} strokeWidth={1.5} aria-hidden="true"/>
                <span className={styles.pointer} aria-hidden="true"/>
              </a>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

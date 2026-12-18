import { ArrowUpRight } from "lucide-react";
import { IndustryModel, industryStyle, modelPin } from "@/app/industry-resources/artwork";
import { sectors, hubPath, type Sector } from "@/lib/industry-pages";
import styles from "./directory.module.css";

const sites = [
  ["construction", styles.crane],
  ["energy", styles.turbines],
  ["hospitality", styles.restaurant],
  ["manufacturing", styles.factory],
] satisfies [Sector["slug"], string][];

// The two diagonals run between the four models. Keep the roads and their
// markings in one coordinate system as the whole illustration scales.
const roads = "M -32 81 L 692 443 M -32 443 L 692 81";
const perimeter = "M -70 255 L 330 55 L 730 255 L 330 455 Z";

export function IndustryMap() {
  return (
    <nav className={styles.map} aria-label="Featured industries">
      <svg className={styles.roads} viewBox="0 0 660 480" aria-hidden="true">
        <defs>
          <pattern id="street-grid" x="30" y="12" width="100" height="50" patternUnits="userSpaceOnUse">
            <path d="M0 0L100 50M0 50L100 0" fill="none" stroke="#cfd9f0" strokeOpacity=".13" strokeWidth=".7" />
            <circle cx="50" cy="25" r="1.1" fill="#bacce4" fillOpacity=".38"/>
          </pattern>
        </defs>
        <rect width="660" height="480" fill="url(#street-grid)"/>
        <g fill="none" strokeLinejoin="round">
          <path d={perimeter} stroke="#989eac" strokeOpacity=".36" strokeWidth="9"/>
          <path d={perimeter} stroke="#191d22" strokeWidth="8"/>
          <path d={roads} stroke="#8892a1" strokeOpacity=".5" strokeWidth="16"/>
          <path d={roads} stroke="#1c2025" strokeWidth="14"/>
          <path d={roads} stroke="#d0d9e4" strokeOpacity=".5" strokeDasharray="7 6" strokeWidth="1"/>
          <path className={styles.traffic} d={roads} strokeLinecap="round" strokeDasharray="6 245" strokeWidth="2"/>
        </g>
      </svg>
      {sites.map(([slug, place]) => {
        const sector = sectors.find(item => item.slug === slug)!;
        return <a key={slug} className={`${styles.place} ${place}`} href={hubPath(sector)}
          style={{ ...industryStyle(slug), ...modelPin(slug) }} aria-label={sector.name}>
          <IndustryModel slug={slug} priority/>
          <span aria-hidden="true">{sector.name}<ArrowUpRight size={14}/></span>
        </a>;
      })}
    </nav>
  );
}

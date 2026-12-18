import { ArrowUpRight } from "lucide-react";
import type { Directory } from "@/lib/buyer-pages";
import { hubPath, sectors, type Section } from "@/lib/industry-pages";
import ui from "./industry.module.css";

export const labels: Record<Section, string> = {
  workflows: "Sample workflows", integrations: "Integration plans", compare: "Buyer comparisons",
};

export function IndustryLinks({ group }: { group: Directory }) {
  const section = group.slice(1) as Section;
  return <section id="industries" className="wrap chapter ledger">
    <div>
      <p className="eyebrow">{labels[section]}</p>
      <h2>Explore other industries</h2>
    </div>
    <nav className={ui.industries} aria-label="Industry guides">
      {sectors.map(sector =>
        <a key={sector.slug} href={hubPath(sector) + "#" + section}>
          {sector.name}<ArrowUpRight size={18} aria-hidden="true"/>
        </a>)}
    </nav>
  </section>;
}

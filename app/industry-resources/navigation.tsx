import { ArrowUpRight } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import type { Directory } from "@/lib/buyer-pages";
import { hubPath, sectors, type Section } from "@/lib/industry-pages";
import ui from "./industry.module.css";

export const labels: Record<Section, string> = {
  workflows: "Sample workflows", integrations: "Integration plans", compare: "Buyer comparisons",
};

export function IndustryLinks({ group }: { group?: Directory }) {
  const section = group?.slice(1) as Section | undefined;
  return <section id="industries" className="wrap chapter ledger">
    <div>
      <p className="eyebrow">{section ? labels[section] : "Industry guides"}</p>
      <h2>{group ? "Explore other industries" : "Find your industry"}</h2>
    </div>
    <nav className={ui.industries} aria-label="Industry guides">
      {!group && <GuideLink href="/use-cases/freight-brokerage">Freight brokerage<ArrowUpRight size={18}/></GuideLink>}
      {sectors.map(sector =>
        <a key={sector.slug} href={hubPath(sector) + (section ? "#" + section : "")}>
          {sector.name}<ArrowUpRight size={18} aria-hidden="true"/>
        </a>)}
    </nav>
  </section>;
}

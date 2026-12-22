import { ArrowUpRight } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { financeIndex, financePath, type FinanceGuide } from "@/lib/finance-guides";
import { calculatorFor, reading, industries, walkthroughFor, type Industry } from "@/lib/industry-reading";
import { toolPath } from "@/lib/operations-tools";
import { pilotPath, pilotTitle } from "@/lib/pilots";
import { walkthroughs, walkthroughPath } from "@/lib/walkthroughs";
import ui from "../evidence/pages.module.css";

// Keep related guides reachable without expanding the featured industry directories.
const relatedGuides: Partial<Record<Industry, { industry: Industry; topic: string }>> = {
  construction: { industry: "facilities", topic: "Work orders and vendor visits" },
  "real-estate": { industry: "wealth-management", topic: "Capital calls and portfolio allocations" },
  "architecture-firms": { industry: "legal-services", topic: "How law firms track unbilled time and fees" },
  "golf-courses": { industry: "hospitality", topic: "Restaurant food costs and menu margins" },
};

export function IndustryReading({ industry }: { industry: Industry }) {
  const { tool, finance, walkthrough } = reading[industry];
  const related = relatedGuides[industry];
  return <section className="wrap chapter ledger" id="related-tools">
    <div><p className="eyebrow">Tools and guides</p><h2>Check the numbers</h2></div>
    <nav aria-label="Tools and guides">
      <ul className={ui.reading}>
        <li><a href={pilotPath(industry) + "#approval"}>Pilot approval steps for {calculatorFor(industry).industry.toLowerCase()}<ArrowUpRight size={18}/></a></li>
        <li><GuideLink href={toolPath(tool)}>{calculatorFor(industry).title}<ArrowUpRight size={18}/></GuideLink></li>
        <li><GuideLink href={pilotPath(industry)}>{pilotTitle(industry)}<ArrowUpRight size={18}/></GuideLink></li>
        <li><GuideLink href={financePath(finance)}>{financeIndex[finance].title}<ArrowUpRight size={18}/></GuideLink></li>
        {walkthrough && <li><GuideLink href={walkthroughPath(walkthrough)}>Walkthrough · {walkthroughs[walkthrough].title}<ArrowUpRight size={18}/></GuideLink></li>}
        {related && <li><a href={`/use-cases/${related.industry}#workflows`}>{related.topic}<ArrowUpRight size={18}/></a></li>}
      </ul>
    </nav>
  </section>;
}

export function WorkflowReading({ path }: { path: string }) {
  const walkthrough = walkthroughFor(path);
  const industry = industries.find(key => calculatorFor(key).guide === path);
  const finance = industry && reading[industry].finance;
  return <>
    {walkthrough && <li><GuideLink href={walkthroughPath(walkthrough)}>Walkthrough · {walkthroughs[walkthrough].title}<ArrowUpRight size={18}/></GuideLink></li>}
    {finance && <li><GuideLink href={financePath(finance)}>{financeIndex[finance].title}<ArrowUpRight size={18}/></GuideLink></li>}
  </>;
}

export function FinanceReading({ guide }: { guide: FinanceGuide }) {
  return industries.filter(key => reading[key].finance === guide).map(key => {
    const tool = calculatorFor(key);
    return <li key={key}><GuideLink href={toolPath(reading[key].tool)}>{tool.title}<ArrowUpRight size={18}/></GuideLink></li>;
  });
}

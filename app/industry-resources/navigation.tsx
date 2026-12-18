import { ArrowUpRight } from "lucide-react";
import { featuredIndustries, headline, topicPath, type Section } from "@/lib/industry-pages";
import ui from "./directory.module.css";

export const labels: Record<Section, string> = {
  workflows: "Sample workflows", integrations: "Integration plans", compare: "Buyer comparisons",
};

type Guide = { path: string; label: string; description: string };

export function industryGroups(section: "workflows" | "compare", freight: Guide[]) {
  return featuredIndustries.map(({ slug, name, href, sector }) => ({
    slug, name, href: href + "#" + section,
    guides: slug === "freight-brokerage" ? freight : sector.topics.map(topic => ({
      path: topicPath(sector, section, topic),
      label: section === "compare" ? topic.alternative : topic.title,
      description: section === "compare" ? headline(section, topic) + " · " + topic.title : topic.question,
    })),
  }));
}

export function IndustryLinks({ title, groups }: { title: string; groups: ReturnType<typeof industryGroups> }) {
  return <nav id="industries" aria-label={title} className={`wrap ${ui.industries}`}>
    {groups.map(({ slug, name, href, guides }) =>
      <section key={slug} id={slug}>
        <h2><a href={href}>{name}<ArrowUpRight size={18} aria-hidden="true"/></a></h2>
        <ul>
          {guides.map(({ path, label, description }) =>
            <li key={path}><a href={path} title={description}>{label}</a></li>)}
        </ul>
      </section>)}
  </nav>;
}

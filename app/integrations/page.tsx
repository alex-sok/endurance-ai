import { ResourceDirectory } from "@/app/buyer-resources/directory";
import { ArrowUpRight } from "lucide-react";
import { featuredIndustries } from "@/lib/industry-pages";
import { pageMetadata } from "@/lib/seo";
import { SoftwareDirectory } from "./software-directory";
import ui from "./integrations.module.css";

export const metadata = pageMetadata("/integrations");

export default function Page() {
  return <ResourceDirectory group="/integrations">
    <section className={`wrap ${ui.industries}`} id="industries">
      <h2 className={ui.heading}>Browse by industry</h2>
      <nav aria-label="Integrations by industry">
        {featuredIndustries.map(({ slug, name, href }) =>
          <a key={slug} href={href + "#integrations"}>{name}<ArrowUpRight size={17} aria-hidden="true"/></a>)}
      </nav>
    </section>
    <SoftwareDirectory/>
    <header id="freight" className={`wrap ${ui.freight}`}>
      <p className="eyebrow">Documented deployment · September 2026</p>
      <h2>Inside a freight brokerage</h2>
      <p>Dispatchers worked in Teams, checked orders in McLeod and posted loads to Truckstop. These five guides show what brainOS could read or change at that brokerage.</p>
    </header>
  </ResourceDirectory>;
}

import { ArticleByline } from "@/app/structured-data";
import { GuideLink } from "@/app/guides/guide-link";

type Link = { label: string; href: string };
type Hero = { primary: Link; secondary: Link };

export function BrainPageHero({ hero, headline, sections, kind }: {
  hero: Hero; headline: string; sections: Link[]; kind:"technical" | "use-cases";
}) {
  const technical = kind === "technical";
  return <>
    <link rel="preload" as="image" href="/assets/guides-compact.webp" media="(max-width: 720px)" fetchPriority="high" />
    <link rel="preload" as="image" href="/assets/guides.webp" media="(width > 720px)" fetchPriority="high" />
    <section className="wrap guide-intro">
      <div>
        <nav className="eyebrow" aria-label="Breadcrumb">
          <GuideLink href={technical ? "/brain-os" : "/case-studies"}>{technical ? "Brain OS" : "Case studies"}</GuideLink>
          {" / "}<span aria-current="page">{technical ? "Technical guide" : "Freight dispatch"}</span>
        </nav>
        <h1>{headline}</h1>
        <p className="lead">{technical
          ? "At one freight brokerage, Brain OS by Endurance AI Labs lets dispatch review a McLeod order draft in Microsoft Teams. The write tool requires a separate confirmation call. Human approval also depends on instructions to the assistant."
          : "At one brokerage, five people created 94 orders with Brain OS by Endurance AI Labs from September 21 through 11:09 a.m. Eastern on September 25, 2026. The team later voided nine."}</p>
        <ArticleByline path={technical ? "/brain-os/technical" : "/brain-os/use-cases"}/>
        <div className="actions">
          <a className="btn" href={technical ? "#trace" : "#before-after"}>{technical ? "Trace a request" : "See the workflows"}</a>
          <a className="inline" href={technical ? hero.secondary.href : "#calculator"}>{technical ? "Read the study" : "Estimate time saved"}</a>
        </div>
      </div>
      <div className={`model ${technical ? 'core' : 'depot'}`} role="img"
        aria-label={technical ? "Exploded model of a four-layer processor" : "Freight terminal with a truck at the loading dock"}/>
    </section>
    <nav className="guide-index" aria-label="On this page">
      <div className="wrap">
        {[...(technical ? [{href:"#trace",label:"Request trace"}] : []), ...sections].map(item =>
          <a href={item.href} key={item.href}>{item.label}</a>
        )}
      </div>
    </nav>
  </>;
}

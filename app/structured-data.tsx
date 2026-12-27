import { publicPages, shareImage, SITE_NAME, SITE_URL } from "@/lib/seo";
import { releaseDates } from "@/lib/release-history";
import {
  organizationRef,
  productAbout,
  siteGraph,
  type Product,
} from "@/lib/site-schema";

export {
  brainOS,
  brainOSRef,
  breadcrumbs,
  companyLinkedIn,
  organization,
  organizationRef,
  productPage,
  siteGraph,
  webPage,
  website,
} from "@/lib/site-schema";

type PublicPath = keyof typeof publicPages;
type ArticlePath = {
  [P in PublicPath]: (typeof publicPages)[P] extends { type: "article" } ? P : never
}[PublicPath];

export function ArticleByline({ path }: { path: ArticlePath }) {
  const dates = releaseDates(path);
  const stamp = (date: string) => <time dateTime={date}>{new Date(date).toLocaleDateString("en-US",
    { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}</time>;
  return <p className="source-line" data-byline="">
    By <a href="/about">{SITE_NAME}</a>
    {dates && <>, published {stamp(dates.published)}</>}
    {dates && dates.modified !== dates.published && <>, updated {stamp(dates.modified)}</>}
  </p>;
}

export function ArticleData({ path, headline, product, sources, industry, alsoAbout }: {
  path: ArticlePath;
  headline: string;
  product: Product;
  alsoAbout?: Product;
  sources?: string[];
  industry?: { name: string; path: PublicPath };
}) {
  const url = SITE_URL + path;
  const study = path === "/margins/proof" || path === "/brain-os/use-cases" || path.startsWith("/research/");
  const section = study ? "case-studies" : path.startsWith("/walkthroughs/") ? "demos" : path.split("/")[1];
  const labels: Record<string, string> = {
    demos: "Demos",
    guides: "Freight guides", workflows: "Workflows", integrations: "Integrations", compare: "Comparisons",
    tools: "Calculators", "case-studies": "Case studies", "brain-os": "brainOS", "financial-ops": "Financial Ops",
  };
  const dates = releaseDates(path);
  const article = {
    "@type": "Article", "@id": url + "#article", url, headline,
    description: publicPages[path].description,
    author: organizationRef,
    publisher: organizationRef,
    datePublished: dates?.published, dateModified: dates?.modified,
    mainEntityOfPage: url, about: alsoAbout ? [productAbout(product), productAbout(alsoAbout)] : productAbout(product),
    image: SITE_URL + shareImage(path).url,
    citation: sources?.map(source => source.startsWith("https://") ? source : SITE_URL + source),
  };
  const graph: object[] = [article];
  if (industry || labels[section]) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: industry ? "Use cases" : labels[section], item: SITE_URL + "/" + section },
        ...(industry ? [{ "@type": "ListItem", position: 2, name: industry.name, item: SITE_URL + industry.path }] : []),
        { "@type": "ListItem", position: industry ? 3 : 2, name: headline, item: url },
      ],
    });
  }
  return <StructuredData graph={graph} />;
}

export function StructuredData({ graph, site = true }: { graph: object[]; site?: boolean }) {
  const nodes = site ? siteGraph(...graph) : graph;
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}

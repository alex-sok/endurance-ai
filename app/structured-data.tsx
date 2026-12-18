import { CONTACT_EMAIL } from "@/lib/conversation-flows";
import { publicPages, shareImage, SITE_NAME, SITE_URL } from "@/lib/seo";
import { releaseDates } from "@/lib/release-history";

export const companyLinkedIn = "https://www.linkedin.com/company/endurance-ai-labs";
export const alexLinkedIn = "https://www.linkedin.com/in/alexsok";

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
    {dates && <> · Published {stamp(dates.published)}</>}
    {dates && dates.modified !== dates.published && <> · Updated {stamp(dates.modified)}</>}
  </p>;
}

// Use the same identifier for the product on its pages, guides and studies.
// There is no public rating or universal offer for these products.
function brand(name: string, path: PublicPath) {
  return {
    "@type": "Brand", "@id": SITE_URL + path + "#brand",
    name, url: SITE_URL + path, description: publicPages[path].description,
  };
}

const brands = {
  "/": brand("brainOS", "/"),
  "/margins": brand("Margins", "/margins"),
  "/financial-ops": brand("Financial Ops", "/financial-ops"),
  "/crm": brand("Endurance CRM", "/crm"),
  "/looking-glass": brand("Looking Glass", "/looking-glass"),
};

type Product = keyof typeof brands;

export const organization = {
  "@type": "Organization",
  "@id": SITE_URL + "/#organization",
  name: SITE_NAME,
  alternateName: "Endurance",
  url: SITE_URL + "/",
  logo: SITE_URL + "/favicon/icon-512.png",
  description: "Endurance AI Labs builds brainOS, an AI operating system for industrial groups. Its AI agents check invoices and prepare orders in the software operations teams already use.",
  foundingDate: "2025",
  founder: [
    { "@type": "Person", name: "Alex Sok", jobTitle: "Co-founder & CEO", sameAs: alexLinkedIn },
    { "@type": "Person", name: "Ramzy Azar", jobTitle: "Co-founder & COO" },
  ],
  email: CONTACT_EMAIL,
  address: {
    "@type": "PostalAddress",
    addressLocality: "San Francisco",
    addressRegion: "CA",
    addressCountry: "US",
  },
  sameAs: [companyLinkedIn],
  brand: Object.values(brands),
};

const publisher = {
  "@type": "Organization", "@id": organization["@id"], name: SITE_NAME, url: organization.url,
};

export function productPage(path: PublicPath, product: Product) {
  const url = SITE_URL + path;
  return {
    "@type": "WebPage", "@id": url + "#page", url, publisher,
    name: publicPages[path].title, description: publicPages[path].description,
    about: brands[product], isPartOf: { "@id": SITE_URL + "/#website" },
  };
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
    description: publicPages[path].description, author: { ...publisher, url: SITE_URL + "/about" }, publisher,
    datePublished: dates?.published, dateModified: dates?.modified,
    mainEntityOfPage: url, about: alsoAbout ? [brands[product], brands[alsoAbout]] : brands[product],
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

export function StructuredData({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}

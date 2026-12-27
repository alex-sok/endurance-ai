import { CONTACT_EMAIL } from "./conversation-flows.ts";
import { founders, foundingStory } from "./founders.ts";
import { publicPages, SITE_NAME, SITE_URL } from "./seo.ts";

export const ORGANIZATION_ID = SITE_URL + "/#organization";
export const WEBSITE_ID = SITE_URL + "/#website";
export const BRAIN_OS_ID = SITE_URL + "/brain-os#software";
export const companyLinkedIn = "https://www.linkedin.com/company/endurance-ai-labs";

type PublicPath = keyof typeof publicPages;

export const organizationRef = { "@id": ORGANIZATION_ID };
export const brainOSRef = { "@id": BRAIN_OS_ID, name: "brainOS" };

function brand(name: string, path: PublicPath) {
  return {
    "@type": "Brand", "@id": SITE_URL + path + "#brand",
    name, url: SITE_URL + path, description: publicPages[path].description,
  };
}

const brands = {
  "/margins": brand("Margins", "/margins"),
  "/financial-ops": brand("Financial Ops", "/financial-ops"),
  "/crm": brand("Endurance CRM", "/crm"),
  "/looking-glass": brand("Looking Glass", "/looking-glass"),
};

export type Product = "/" | keyof typeof brands;

export function productAbout(product: Product) {
  return product === "/" ? brainOSRef : brands[product];
}

// Descriptions are the live homepage and /brain-os meta descriptions in lib/seo.ts.
export const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: "Endurance",
  url: SITE_URL + "/",
  logo: SITE_URL + "/favicon/icon-512.png",
  description: publicPages["/"].description,
  foundingDate: foundingStory.year,
  founder: founders.map(({ name, role, linkedIn }) => ({
    "@type": "Person", name, jobTitle: role, ...(linkedIn ? { sameAs: linkedIn } : {}),
  })),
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

export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  alternateName: "Endurance",
  url: SITE_URL + "/",
  publisher: organizationRef,
};

export const brainOS = {
  "@type": "SoftwareApplication",
  "@id": BRAIN_OS_ID,
  name: "brainOS",
  description: publicPages["/brain-os"].description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_URL + "/brain-os",
  publisher: organizationRef,
};

export function webPage(path: PublicPath, extra: Record<string, unknown> = {}) {
  const {
    "@type": type = "WebPage",
    name = publicPages[path].title,
    description = publicPages[path].description,
    ...rest
  } = extra;
  return {
    "@type": type,
    "@id": SITE_URL + path + "#page",
    url: SITE_URL + path,
    name,
    description,
    publisher: organizationRef,
    isPartOf: { "@id": WEBSITE_ID },
    ...rest,
  };
}

export function productPage(path: PublicPath, product: Product) {
  return webPage(path, { about: productAbout(product) });
}

export function breadcrumbs(items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], position) => ({
      "@type": "ListItem",
      position: position + 1,
      name,
      item: path.startsWith("https://") ? path : SITE_URL + path,
    })),
  };
}

export function siteGraph(...nodes: object[]) {
  return [organization, ...nodes.filter(node => {
    const item = node as { "@id"?: string; "@type"?: string };
    return !(item["@id"] === ORGANIZATION_ID && item["@type"] === "Organization");
  })];
}

export function typedNodes(graph: object[], type: string) {
  const found: object[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (!value || typeof value !== "object") return;
    const node = value as Record<string, unknown>;
    const declared = node["@type"];
    if (declared === type || (Array.isArray(declared) && declared.includes(type))) found.push(node);
    Object.values(node).forEach(walk);
  };
  walk(graph);
  return found;
}

export function assertCanonicalOrganization(graph: object[]) {
  const orgs = typedNodes(graph, "Organization");
  if (!orgs.some(node => (node as { "@id"?: string })["@id"] === ORGANIZATION_ID)) {
    throw new Error("missing shared Organization @id");
  }
  if (orgs.length !== 1) {
    throw new Error("duplicate Organization");
  }
}

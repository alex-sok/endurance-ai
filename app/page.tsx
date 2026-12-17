import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import Home from "./landing/home";
import { organization, productPage, StructuredData } from "./structured-data";

// Optional public HTML tag values for URL-prefix ownership verification.
const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bing = process.env.BING_SITE_VERIFICATION?.trim();
export const metadata = {
  ...pageMetadata("/"),
  verification: {
    google: google || undefined,
    other: bing ? { "msvalidate.01": bing } : undefined,
  },
};

const website = {
  "@type": "WebSite",
  "@id": SITE_URL + "/#website",
  name: SITE_NAME,
  alternateName: "Endurance",
  url: SITE_URL + "/",
  publisher: { "@id": organization["@id"] },
};

export default function Page() {
  return (
    <>
      <StructuredData graph={[organization, website, productPage("/", "/")]} />
      <Home />
    </>
  );
}

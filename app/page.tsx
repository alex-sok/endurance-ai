import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import Home from "./landing/home";
import { organization, StructuredData } from "./structured-data";

export const metadata = pageMetadata("/");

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
      <StructuredData graph={[organization, website]} />
      <Home />
    </>
  );
}

import { pageMetadata } from "@/lib/seo";
import Home from "./landing/home";
import { productPage, StructuredData, website } from "./structured-data";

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

export default function Page() {
  return (
    <>
      <StructuredData graph={[website, productPage("/", "/")]} />
      <Home />
    </>
  );
}

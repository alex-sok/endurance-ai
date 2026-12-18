import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Public pages are allowed by default. A leading allow-all can mask
      // these exclusions for clients that stop at the first matching rule.
      disallow: ["/admin", "/mission/"],
    },
    sitemap: SITE_URL + "/sitemap.xml",
  };
}

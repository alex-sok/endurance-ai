import type { MetadataRoute } from "next";
import { publicPages, SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // The separately hosted marketplace uses relative assets under a trailing slash.
  const paths = [...Object.keys(publicPages), "/logistics/new/"];
  return paths.map((path) => ({ url: SITE_URL + path }));
}

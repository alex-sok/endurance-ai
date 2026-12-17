import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only public destinations. Login redirects and the internal design library
  // are excluded. The marketplace requires a slash for its relative assets.
  const paths = [
    "/",
    "/brain-os",
    "/brain-os/technical",
    "/brain-os/use-cases",
    "/brain",
    "/brain/pricing",
    "/margins",
    "/margins/pricing",
    "/margins/proof",
    "/about",
    "/values",
    "/logistics/new/",
  ];
  return paths.map((path) => ({ url: "https://endurancelabs.ai" + path }));
}

import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["use-cases", "demos", "case-studies", "financial-ops", "pricing", "values", "brain/pricing"].map(route => ({url: "https://endurancelabs.ai/" + route, priority: 0.8})),
    {
      url: "https://endurancelabs.ai",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://endurancelabs.ai/about",
      lastModified: new Date("2026-09-26"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://endurancelabs.ai/brain",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://endurancelabs.ai/brain-os",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://endurancelabs.ai/brain-os/use-cases",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://endurancelabs.ai/brain-os/technical",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://endurancelabs.ai/margins",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://endurancelabs.ai/margins/proof",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://endurancelabs.ai/logistics",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://endurancelabs.ai/logistics/new",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://endurancelabs.ai/investments",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://endurancelabs.ai/system",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}

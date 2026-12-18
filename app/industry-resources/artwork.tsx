/* The models and panoramas ship as pre-optimized local WebP files. */
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import type { Sector } from "@/lib/industry-pages";
import { showcases } from "./showcases";
import ui from "./industry.module.css";

type Industry = Sector["slug"] | "freight-brokerage";

// The artwork has one warm detail against a neutral scene. Rotating that hue
// keeps the metal and stone neutral and lets the same files serve every view.
const palette = {
  "freight-brokerage": ["#f49355", 0],
  construction: ["#e7c067", 24],
  manufacturing: ["#7dbbff", 193],
  "real-estate": ["#60d5b0", 135],
  "auto-dealerships": ["#ff858b", -32],
  "architecture-firms": ["#c2a3ff", 240],
  energy: ["#5fd1de", 155],
  facilities: ["#86afff", 205],
  "golf-courses": ["#8ad783", 94],
  "wealth-management": ["#a5a5ff", 222],
  hospitality: ["#ff98b1", -47],
  "legal-services": ["#dba0f8", 254],
} satisfies Record<Industry, [string, number]>;

export function industryStyle(slug: Industry) {
  const [accent, hue] = palette[slug];
  return { "--industry-accent": accent, "--industry-hue": hue + "deg" } as CSSProperties;
}

export function modelPin(slug: Sector["slug"]) {
  const [x, y] = showcases[slug].pin;
  return { "--pin-x": x + "%", "--pin-y": y + "%" } as CSSProperties;
}

export function IndustryModel({ slug, priority = false }: { slug: Industry; priority?: boolean }) {
  if (slug === "freight-brokerage") return <span className="model depot" aria-hidden="true"/>;
  return <img className={ui.model} src={asset("/assets/industry/" + slug + "-model.webp")} alt=""
    width={432} height={432} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}/>;
}

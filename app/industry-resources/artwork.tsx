/* The models and panoramas ship as pre-optimized local WebP files. */
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import type { Sector } from "@/lib/industry-pages";
import { showcases } from "./showcases";
import ui from "./industry.module.css";

type Industry = Sector["slug"] | "freight-brokerage";

export function modelPin(slug: Sector["slug"]) {
  const [x, y] = showcases[slug].pin;
  return { "--pin-x": x + "%", "--pin-y": y + "%" } as CSSProperties;
}

export function IndustryModel({ slug, priority = false }: { slug: Industry; priority?: boolean }) {
  if (slug === "freight-brokerage") return <span className="model depot" aria-hidden="true"/>;
  return <img className={ui.model} src={asset("/assets/industry/" + slug + "-model.webp")} alt=""
    width={432} height={432} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}/>;
}

/* The models and panoramas ship as pre-optimized local WebP files. */
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { directoryImage } from "@/lib/directory-images";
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
  const { modelWidth } = showcases[slug];
  const src = asset("/assets/industry/" + slug + "-model.webp");
  const compact = asset(directoryImage(slug, "model", 400));
  return <img className={ui.model} src={src} alt="" sizes="(max-width: 760px) min(90vw, 432px), min(42vw, 432px)"
    srcSet={compact + " 400w, " + src + " " + modelWidth + "w"}
    width={modelWidth} height={modelWidth} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}/>;
}

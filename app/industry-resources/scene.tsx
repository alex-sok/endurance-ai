import { asset } from "@/lib/asset";
import { panorama, type Sector } from "@/lib/industry-pages";
import sierra from "../use-cases/freight-brokerage/sierra.webp";
import ui from "./industry.module.css";

type Slug = Sector["slug"] | "freight-brokerage";

export function Panorama({ slug, lazy = false }: { slug: Slug; lazy?: boolean }) {
  const image = slug === "freight-brokerage" ? sierra : panorama(slug);
  const src = "url" in image ? asset(image.url) : image.src;
  const compact = asset("/assets/industry/" + slug + "-compact.webp");
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={ui.scene} src={src} alt="" width={image.width} height={image.height}
    sizes="(max-width: 760px) 90vw, min(44vw, 560px)" srcSet={compact + " 768w, " + src + " " + image.width + "w"}
    loading={lazy ? "lazy" : "eager"} />;
}

export function Scene({ sector, inRecord = false }: { sector: Sector; inRecord?: boolean }) {
  const image = <Panorama slug={sector.slug} lazy={inRecord}/>;
  return inRecord ? image : <div className={ui.panorama}>{image}</div>;
}

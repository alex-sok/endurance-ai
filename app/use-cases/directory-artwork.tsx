import { asset } from "@/lib/asset";
import { directoryImage, directoryWidths } from "@/lib/directory-images";
import type { Sector } from "@/lib/industry-pages";
import ui from "../industry-resources/industry.module.css";

const sizes = {
  grid: "(max-width: 640px) 90vw, (max-width: 1000px) 44vw, (max-width: 1320px) 29vw, 385px",
  list: "(max-width: 760px) 92px, (max-width: 1380px) 11vw, 152px",
  map: "(max-width: 760px) min(29vw, 154px), (max-width: 1320px) 16vw, 202px",
};

type Props = {
  slug: Sector["slug"] | "freight-brokerage";
  view: keyof typeof sizes;
  priority?: boolean;
};

export function DirectoryArtwork({ slug, view, priority = false }: Props) {
  if (slug === "freight-brokerage" && view === "list") {
    return <span className="model depot" aria-hidden="true" />;
  }
  const kind = view === "grid" ? "landscape" : "model";
  const widths = directoryWidths[kind];
  const url = (width: number) => asset(directoryImage(slug, kind, width));
  const srcSet = widths.map(width => `${url(width)} ${width}w`).join(", ");
  const width = widths[widths.length - 1];

  return (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes[view]} />
      <img className={view === "grid" ? ui.scene : ui.model} alt="" src={url(width)}
        width={width} height={view === "grid" ? Math.round(width / 2.34) : width}
        loading={priority || view === "map" ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"} />
    </picture>
  );
}

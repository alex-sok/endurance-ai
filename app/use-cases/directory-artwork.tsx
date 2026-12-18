import { asset } from "@/lib/asset";
import { directoryImage, directoryWidths } from "@/lib/directory-images";
import type { Sector } from "@/lib/industry-pages";
import ui from "../industry-resources/industry.module.css";

const sizes = {
  grid: "(max-width: 640px) 90vw, (max-width: 1000px) 44vw, min(21.55vw, 286px)",
  list: "(max-width: 760px) 92px, (max-width: 1380px) 11vw, 152px",
};

type Props = {
  slug: Sector["slug"] | "freight-brokerage";
  view: keyof typeof sizes;
};

export function DirectoryArtwork({ slug, view }: Props) {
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
        loading="lazy" />
    </picture>
  );
}

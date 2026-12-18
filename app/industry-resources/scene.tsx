import { asset } from "@/lib/asset";
import { panorama, type Sector } from "@/lib/industry-pages";
import ui from "./industry.module.css";

export function Scene({ sector, inRecord = false }: { sector: Sector; inRecord?: boolean }) {
  const { url, width, height } = panorama(sector.slug);
  // This local WebP is already sized for the largest panel at 2×.
  // eslint-disable-next-line @next/next/no-img-element
  const image = <img src={asset(url)} alt="" width={width} height={height} loading={inRecord ? "lazy" : "eager"} />;
  return inRecord ? image : <div className={ui.panorama}>{image}</div>;
}

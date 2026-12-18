import { asset } from "@/lib/asset";
import styles from "./product-film.module.css";

// A video poster cannot select a smaller source on mobile. Show the matching
// still until the first playing event, including when autoplay is disabled.
export function ProductFilm({ file }: { file: string }) {
  const src = "/assets/" + file;
  const mobile = "(max-width: 720px)";
  return <>
    <video className={styles.film} aria-hidden="true" muted loop playsInline preload="none">
      <source src={asset(src + "-compact.mp4")} media={mobile} type="video/mp4"/>
      <source src={asset(src + ".mp4")} type="video/mp4"/>
    </video>
    <picture className={styles.still}>
      <source srcSet={asset(src + "-compact.webp")} media={mobile}/>
      <img src={asset(src + ".webp")} fetchPriority="high" width={1920} height={960} alt=""/>
    </picture>
  </>;
}

import { industrySketch } from "./industry-sketches";
import styles from "./directory.module.css";

type Props = { slug: Parameters<typeof industrySketch>[0] };

export function DirectoryArtwork({ slug }: Props) {
  const { viewBox, paths } = industrySketch(slug);
  return (
    <figure className={styles.artwork} aria-hidden="true">
      <svg viewBox={viewBox} focusable="false" strokeLinejoin="round" strokeLinecap="round">
        {paths.map(({ d, ink }, i) => <path key={i} d={d} data-ink={ink} />)}
      </svg>
    </figure>
  );
}

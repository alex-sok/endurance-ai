import { LineDrawing } from "./line-drawing";
import { industrySketch } from "./industry-sketches";
import styles from "./directory.module.css";

type Props = { slug: Parameters<typeof industrySketch>[0] };

export function DirectoryArtwork({ slug }: Props) {
  return (
    <figure className={styles.artwork} aria-hidden="true">
      <LineDrawing drawing={industrySketch(slug)} />
    </figure>
  );
}

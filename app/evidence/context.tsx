import { ArrowUpRight } from "lucide-react";
import type { references } from "./references";
import styles from "./context.module.css";

export function Context({ source }: { source: typeof references[keyof typeof references] }) {
  return <aside className={styles.reference} aria-label="Industry reference">
    <a href={source.url} rel="noreferrer">{source.label}<ArrowUpRight size={16} aria-hidden="true" /></a>
    <p>{source.note}</p>
  </aside>;
}

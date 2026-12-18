"use client";

import { useState, type ReactNode } from "react";
import { LayoutGrid, Rows3 } from "lucide-react";
import styles from "./directory.module.css";

export function IndustryDirectory({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);
  return (
    <section id="industries" className={`wrap ${styles.directory}`} aria-labelledby="industry-heading">
      <header className={styles.toolbar}>
        <h2 id="industry-heading">Find your industry</h2>
        <div className={styles.views} role="group" aria-label="Industry layout">
          <button type="button" aria-label="Grid view" title="Grid view" aria-pressed={!compact}
            onClick={() => setCompact(false)}><LayoutGrid size={18} aria-hidden="true"/></button>
          <button type="button" aria-label="List view" title="List view" aria-pressed={compact}
            onClick={() => setCompact(true)}><Rows3 size={19} aria-hidden="true"/></button>
        </div>
      </header>
      <ul data-industry-gallery="" className={compact ? styles.list : styles.grid}>{children}</ul>
    </section>
  );
}

import type { ReactNode } from "react";
import type { Pen } from "./linework";
import styles from "./line-drawing.module.css";

type Props = { drawing: ReturnType<Pen["finish"]>; className?: string };

export function LineDrawing({ drawing: { viewBox, paths }, className = "" }: Props) {
  return (
    <svg
      aria-hidden="true"
      className={`${styles.drawing} ${className}`}
      viewBox={viewBox}
      focusable="false"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {paths.map(({ d, ink }, i) => (
        <path key={i} d={d} data-ink={ink} />
      ))}
    </svg>
  );
}

export function RecordDrawing({ children }: { children: ReactNode }) {
  return (
    <svg
      className={`${styles.drawing} ${styles.landscape}`}
      viewBox="0 0 600 194"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      {children}
    </svg>
  );
}

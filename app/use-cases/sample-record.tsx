"use client";

import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import styles from "./sample-record.module.css";

type Reading = { detail: string; value: string };
export type Sample = {
  title: string;
  kind: string;
  fixed: Reading & { label: string };
  field: string;
  original: Reading & { result: string };
  revised: Reading & { result: string };
  metric: string;
  action: string;
};

type Props = {
  id: string;
  sample: Sample;
  context: ReactNode;
  icons: { fixed: ReactNode; field: ReactNode; action: ReactNode };
  children: ReactNode;
};

export function SampleRecord({ id, sample, context, icons, children }: Props) {
  const [changed, setChanged] = useState(false);
  const reading = changed ? sample.revised : sample.original;

  return (
    <article className={styles.record} id={id} tabIndex={-1} aria-labelledby={id + "-title"}>
      <header className={styles.header}>
        <h3 id={id + "-title"}>{sample.title} <span>{sample.kind}</span></h3>
        <p>{context}</p>
      </header>
      <div className={styles.landscape} aria-hidden="true">{children}</div>
      <dl className={styles.rows}>
        <div>
          <dt>{icons.fixed}{sample.fixed.label}<span>{sample.fixed.detail}</span></dt>
          <dd>{sample.fixed.value}</dd>
        </div>
        <div className={changed ? undefined : styles.pending}>
          <dt>{icons.field}{sample.field}<span>{reading.detail}</span></dt>
          <dd>{reading.value}</dd>
        </div>
      </dl>
      <div className={styles.summary}>
        <p role="status" aria-atomic="true">
          <span className="sr-only">{reading.detail}. </span>
          {sample.metric}
          <strong key={reading.result}>{reading.result}</strong>
        </p>
        <button type="button" className={changed ? "btn ghost" : "btn"} onClick={() => setChanged(!changed)}>
          {changed ? (
            <><RotateCcw size={16} aria-hidden="true" />Reset example</>
          ) : (
            <>{icons.action}{sample.action}</>
          )}
        </button>
      </div>
    </article>
  );
}

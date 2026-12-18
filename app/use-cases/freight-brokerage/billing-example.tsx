"use client";

import { useState } from "react";
import { ArrowRight, FileCheck2, Paperclip, ReceiptText, RotateCcw } from "lucide-react";
import styles from "./billing-example.module.css";

export function BillingExample() {
  const [matched, setMatched] = useState(false);
  const total = matched ? "$2,600" : "$2,400";

  return (
    <article className={styles.invoice} id="load-608" tabIndex={-1} aria-labelledby="load-title">
      <header className={styles.header}>
        <h3 id="load-title">Load 608 <span>Sample invoice</span></h3>
        <p>
          Oakland, CA <ArrowRight size={16} aria-hidden="true" />
          <span className="sr-only">to</span> Reno, NV
        </p>
      </header>
      <div className={styles.landscape} aria-hidden="true" />
      <dl className={styles.charges}>
        <div>
          <dt>
            <FileCheck2 aria-hidden="true" />
            Freight rate
            <span>Signed proof of delivery</span>
          </dt>
          <dd>$2,400</dd>
        </div>
        <div className={matched ? undefined : styles.pending}>
          <dt>
            <ReceiptText aria-hidden="true" />
            Unloading fee
            <span>{matched ? "Receipt matched to load 608" : "On hold for receipt review"}</span>
          </dt>
          <dd>$200</dd>
        </div>
      </dl>
      <div className={styles.summary}>
        <p role="status" aria-atomic="true">
          <span className="sr-only">{matched ? "Receipt matched. " : "Unloading fee on hold. "}</span>
          Ready to bill
          <strong key={total}>{total}</strong>
        </p>
        <button type="button" className={matched ? "btn ghost" : "btn"} onClick={() => setMatched(!matched)}>
          {matched ? (
            <><RotateCcw size={16} aria-hidden="true" />Reset example</>
          ) : (
            <><Paperclip size={16} aria-hidden="true" />Match $200 receipt</>
          )}
        </button>
      </div>
    </article>
  );
}

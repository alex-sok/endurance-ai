"use client";

import { useState, type MouseEvent } from "react";
import { analyticsEnabled, trackDiscovery } from "@/app/experience/discovery";
import { Check, Copy, Link2 } from "lucide-react";
import styles from "./citation.module.css";

type Props = {
  anchor: string;
  label: string;
  text: string;
  source?: string;
};

// Build links on the current host. Exclude query strings and referral parameters.
export function Citation({ anchor, label, text, source }: Props) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");
  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const optedIn = event.isTrusted && analyticsEnabled();
    const url = location.origin + location.pathname + "#" + anchor;
    const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const citation = "Endurance AI Labs · " + text + "\nAccessed " + today + " · " + url +
      (source ? "\nSource · " + location.origin + source : "");
    try {
      await navigator.clipboard.writeText(citation);
      if (optedIn) trackDiscovery("citation-copy");
      setManual("");
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setManual(citation);
    }
  }
  return <span className={styles.tools}>
    <a href={"#" + anchor} title={"Link to " + label} aria-label={"Link to " + label}><Link2 size={16} aria-hidden/></a>
    <button type="button" onClick={copy} aria-label={"Copy citation for " + label} data-citation={anchor}>
      {copied ? <Check size={15} aria-hidden/> : <Copy size={15} aria-hidden/>}
      <span aria-live="polite">{copied ? "Copied" : "Copy citation"}</span>
    </button>
    {manual && <span className={styles.manual}>
      <label>Copy this citation
        <textarea aria-label={"Citation for " + label} readOnly rows={5} value={manual} onFocus={event => event.target.select()}/>
      </label>
      <button type="button" onClick={() => setManual("")}>Close</button>
    </span>}
  </span>;
}

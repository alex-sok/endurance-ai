"use client";

import { useState } from "react";
import { setPilotActivity } from "@/lib/search-referral";
import { analyticsEnabled, privacySignal } from "./discovery";
import styles from "./choice.module.css";

export function AnalyticsChoice() {
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState(false);
  function inspect() {
    setEnabled(analyticsEnabled());
    setBlocked(privacySignal());
  }
  function change() {
    const next = !enabled && !privacySignal();
    if (!next) setPilotActivity(false);
    try {
      document.cookie = "endurance_analytics=" + (next ? "yes" : "") +
        "; Max-Age=" + (next ? 60 * 60 * 24 * 30 : 0) + "; Path=/; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "");
      setError(analyticsEnabled() !== next);
    } catch {
      setError(true);
    }
    inspect();
  }
  return <details className={styles.choice} onToggle={inspect}>
    <summary>Analytics preferences</summary>
    <div>
      <p>Optional analytics are off by default. If you opt in, we count calculator and demo use, worksheet and pilot kit requests, completed checklists and bookings by search or AI source. For up to 30 minutes after arrival, this tab can flag a booking that follows pilot activity. We exclude your answers, entries and contact details. A cookie remembers your choice for 30 days on this site.</p>
      {blocked ? <p>Your browser’s privacy signal keeps analytics off.</p> :
        <button type="button" role="switch" aria-checked={enabled} onClick={change}>
          Allow optional analytics <span aria-hidden="true">{enabled ? "On" : "Off"}</span>
        </button>}
      {error && <p role="status">Your browser could not save this preference.</p>}
    </div>
  </details>;
}

"use client";

import { useEffect, useState } from "react";
import { recordPublicView } from "@/lib/site-metrics";
import { forgetAgenda } from "./assessment";
import { clearActivities } from "@/lib/search-referral";
import { analyticsEnabled, privacySignal } from "./discovery";
import styles from "./choice.module.css";

export function AnalyticsChoice() {
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { recordPublicView(); }, []);
  function inspect() {
    setEnabled(analyticsEnabled());
    setBlocked(privacySignal());
  }
  function change() {
    const next = !enabled && !privacySignal();
    if (!next) {
      clearActivities();
      forgetAgenda();
    }
    try {
      document.cookie = "endurance_analytics=" + (next ? "yes" : "") +
        "; Max-Age=" + (next ? 60 * 60 * 24 * 30 : 0) + "; Path=/; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "");
      setError(analyticsEnabled() !== next);
      if (next) recordPublicView();
    } catch {
      setError(true);
    }
    inspect();
  }
  return <details className={styles.choice} onToggle={inspect}>
    <summary>Analytics preferences</summary>
    <div>
      <p>Optional analytics are off by default. If you opt in, we use Vercel Web Analytics to count daily visitors, public page views, referring sites, demo activity and booking confirmations. We also count calculator and demo use, worksheet requests, pilot activity, completed cost comparisons, scenario changes, citation copies and bookings by search or AI source. This tab can flag bookings that follow those pilot, comparison, scenario or citation actions for up to 30 minutes after arrival. This tab can also remember the latest calculator and quote brief names for up to 30 minutes. You can choose to add those topics to your meeting request. Analytics exclude your answers, costs, copied text and contact details. A cookie remembers your choice for 30 days on this site.</p>
      {blocked ? <p>Your browser’s privacy signal keeps analytics off.</p> :
        <button type="button" role="switch" aria-checked={enabled} onClick={change}>
          Allow optional analytics <span aria-hidden="true">{enabled ? "On" : "Off"}</span>
        </button>}
      {error && <p role="status">Your browser could not save this preference.</p>}
    </div>
  </details>;
}

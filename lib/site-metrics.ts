import { inject, pageview, track } from "@vercel/analytics";
import { allowed, type DiscoveryAction } from "./discovery-events.ts";

const paths = new Set(process.env.NEXT_PUBLIC_SEARCH_PATHS?.split("|"));
const events = new Set(["demo-open", "demo-use", "booking-confirmed"]);
const recorded = new Set<string>();
let started = false;

// Vercel reads document.referrer separately from the page URL. Skip external
// referrals that would disclose more than an origin. Internal ones are omitted
// by the SDK. No paths from the private portals are eligible for page views.
function publicURL() {
  try {
    if (!allowed(document.cookie, navigator.doNotTrack,
      "globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)) return;
    if (location.origin !== "https://endurancelabs.ai" || !paths.has(location.pathname)) return;
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.origin !== location.origin && ref.href !== ref.origin + "/") return;
    }
    return location.origin + location.pathname;
  } catch {
    return;
  }
}

// The public site loads a fresh document per page. Queue once per document,
// including when the visitor opts in without navigating. Recheck consent when
// the script actually sends anything, including after an opt-out in another tab.
export function recordPublicView() {
  if (started || !publicURL()) return;
  inject({
    mode: "production",
    disableAutoTrack: true,
    beforeSend(event) {
      const url = publicURL();
      return url ? { ...event, url } : null;
    },
  });
  started = true;
  pageview({ path: location.pathname });
}

export function recordPublicAction(action: DiscoveryAction) {
  if (!events.has(action) || recorded.has(action) || !publicURL()) return;
  recordPublicView();
  if (!started) return;
  recorded.add(action);
  track(action);
}

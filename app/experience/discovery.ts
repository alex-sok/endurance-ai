import { recordPublicAction } from "@/lib/site-metrics";
import { forgetAgenda, rememberTopic } from "./assessment";
import { activityFor, allowed, attributedAction, eventPath, type DiscoveryAction } from "@/lib/discovery-events";
import { clearActivities, rememberActivity, searchSignal } from "@/lib/search-referral";

const sent = new Set<DiscoveryAction>();

export function privacySignal() {
  return navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true);
}

export function analyticsEnabled() {
  try {
    return allowed(document.cookie, navigator.doNotTrack, privacySignal());
  } catch {
    return false;
  }
}

export function trackDiscovery(action: DiscoveryAction) {
  if (!analyticsEnabled()) {
    clearActivities();
    forgetAgenda();
    return;
  }
  recordPublicAction(action);
  const signal = searchSignal();
  if (!signal) return;
  const path = eventPath(signal.engine, attributedAction(action, signal.prior), signal.tagged);
  if (!path) return;
  const activity = activityFor[action];
  if (activity) rememberActivity(activity);
  if (sent.has(action)) return;
  sent.add(action);
  // Never interrupt a download or booking if analytics is unavailable.
  void fetch(path, {method: "POST", keepalive: true, credentials: "same-origin", referrerPolicy: "origin"})
    .catch(() => {});
}

export function watchDiscovery() {
  if (!analyticsEnabled()) {
    clearActivities();
    forgetAgenda();
  }
  const abort = new AbortController();
  const options = {capture: true, signal: abort.signal};
  document.addEventListener("input", event => {
    if (!event.isTrusted || !(event.target instanceof HTMLInputElement)) return;
    const sheet = event.target.closest<HTMLElement>("[data-calculator], [data-cost], #calculator");
    if (!sheet) return;
    rememberTopic(analyticsEnabled(), "tool", sheet.dataset.calculator);
    trackDiscovery("calculator");
  }, options);
  document.addEventListener("click", event => {
    const target = event.target;
    if (!event.isTrusted || !(target instanceof Element)) return;
    const brief = target.closest<HTMLAnchorElement>("a[data-quote-brief][download]");
    if (brief) rememberTopic(analyticsEnabled(), "brief", brief.dataset.quoteBrief);
    if (target.closest('a[data-pilot-kit][download]')) trackDiscovery("pilot-download");
    if (target.closest('a[data-worksheet][download], a[href="/resources/freight-review.xlsx"], a[href="/resources/unbilled-loads-practice.csv"]')) {
      trackDiscovery("worksheet");
    }
    if (target.closest('[data-demo], [data-app], a[href^="/demos/"][target="_blank"]')) trackDiscovery("demo-open");
    if (target.closest("#catalog .catalog-view")) trackDiscovery("demo-use");
  }, options);
  // Only listen inside same-origin sample workspaces. Never read targets,
  // text or keys from the workspace.
  document.addEventListener("load", event => {
    const frame = event.target;
    if (!(frame instanceof HTMLIFrameElement) || !frame.matches("#modal .demo-frame")) return;
    const sample = frame.contentDocument;
    const engaged = (e: Event) => { if (e.isTrusted) trackDiscovery("demo-use"); };
    sample?.addEventListener("pointerdown", engaged, options);
    sample?.addEventListener("keydown", engaged, options);
  }, options);
  return () => abort.abort();
}

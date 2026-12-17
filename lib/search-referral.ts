// Keep the search engine and entry path in this tab only. Never persist or
// forward the raw referrer, search terms, campaign values or ad identifiers.
const key = "endurance.searchEntry";
const engines = new Map([
  ["google.com", "Google"], ["google.ca", "Google"], ["google.co.uk", "Google"],
  ["google.com.au", "Google"], ["bing.com", "Bing"], ["duckduckgo.com", "DuckDuckGo"],
  ["search.yahoo.com", "Yahoo"], ["search.brave.com", "Brave"],
]);

export function rememberSearchEntry() {
  try {
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const query = new URLSearchParams(location.search);
    const medium = query.get("utm_medium")?.toLowerCase();
    const campaign = ["gclid", "msclkid", "gbraid", "wbraid", "fbclid"].some((id) => query.has(id))
      || (medium && medium !== "organic");
    if (referrer?.origin === location.origin && !campaign) return;

    sessionStorage.removeItem(key);
    if (!referrer || campaign) return;
    const engine = engines.get(referrer.hostname.replace(/^www\./, ""));
    if (!engine) return;

    const landing = location.pathname.replace(/\/$/, "") || "/";
    sessionStorage.setItem(key, JSON.stringify({ engine, landing, time: Date.now() }));
  } catch {
    // Storage can be disabled. Inquiries must work independently of analytics.
  }
}

export function searchEntry() {
  try {
    const { engine, landing, time } = JSON.parse(sessionStorage.getItem(key) || "null") ?? {};
    if (Date.now() - time < 30 * 60_000) return { engine, landing };
  } catch {
    return undefined;
  }
}

// Shared with the lead validator. Keep only a known source, a public path and
// the entry time in this tab. Never forward query strings or raw referrers.
// Next embeds this allowlist at build time. The server separately validates
// the selected path against the original publicPages object.
const publicPaths = new Set(process.env.NEXT_PUBLIC_SEARCH_PATHS?.split("|"));

const key = "endurance.searchEntry";
export const aiHosts = {
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "perplexity.ai": "Perplexity",
  "claude.ai": "Claude",
  "gemini.google.com": "Gemini",
  "copilot.microsoft.com": "Copilot",
  "grok.com": "Grok",
} as const;
export const searchHosts = {
  "google.com": "Google", "google.ca": "Google", "google.co.uk": "Google",
  "google.com.au": "Google", "bing.com": "Bing", "duckduckgo.com": "DuckDuckGo",
  "search.yahoo.com": "Yahoo", "search.brave.com": "Brave",
} as const;
const hosts = new Map(Object.entries({ ...searchHosts, ...aiHosts }));
export const searchEngines = [...new Set(hosts.values())];
export const discoveryOptions = [
  "Web search", ...new Set(Object.values(aiHosts)), "LinkedIn", "A referral", "Other",
] as const;
export function referralLabel(engine: string) {
  // Referrals from Google and Bing alone cannot identify an AI answer.
  return (Object.values(aiHosts) as string[]).includes(engine) ? "AI referral" : "Search referral";
}

export function rememberSearchEntry() {
  try {
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const query = new URLSearchParams(location.search);
    const campaign = Array.from(query).some(([name, value]) => {
      const field = name.toLowerCase();
      if (field === "utm_medium") return value.toLowerCase() !== "organic";
      return ["gclid", "msclkid", "gbraid", "wbraid", "fbclid", "dclid", "ttclid"].includes(field);
    });
    if (!campaign && referrer?.origin === location.origin) return;

    sessionStorage.removeItem(key);
    if (campaign) return;
    const landing = location.pathname.replace(/\/$/, "") || "/";
    if (!publicPaths.has(landing)) return;

    // Some clients strip the referrer but leave a source tag on the URL.
    // Never let one override a different referring site or a paid campaign.
    const tags = query.getAll("utm_source");
    const source = tags.length === 1 ? tags[0].toLowerCase() : "";
    const tagged = Object.hasOwn(aiHosts, source) ? aiHosts[source as keyof typeof aiHosts] : undefined;
    const engine = referrer ? hosts.get(referrer.hostname.replace(/^www\./, "")) : tagged;
    if (!engine || (tagged && engine !== tagged)) return;
    sessionStorage.setItem(key, JSON.stringify({ engine, landing, time: Date.now(), tagged: !referrer }));
  } catch {
    // An invalid URL or disabled storage must not affect the form.
  }
}

export function searchEntry() {
  try {
    const { engine, landing, time } = JSON.parse(sessionStorage.getItem(key) || "null") ?? {};
    const age = Date.now() - time;
    if (age >= 0 && age < 30 * 60_000 && searchEngines.includes(engine)
        && typeof landing === "string" && publicPaths.has(landing)) {
      return { engine, landing };
    }
  } catch {
    return undefined;
  }
}

// Only these flags may follow an opted-in referral, never calculator amounts,
// copied text or checklist answers. Keep them out of the CRM payload.
export const activities = ["pilot", "roi", "scenario", "citation"] as const;
export type Activity = typeof activities[number];

export function searchSignal() {
  const entry = searchEntry();
  if (!entry) return;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (typeof stored?.tagged === "boolean") {
      return { engine: entry.engine, tagged: stored.tagged, prior: activities.filter(key => stored[key] === true) };
    }
  } catch {
    return undefined;
  }
}

// Use the original 30-minute expiry, even after multiple actions.
export function rememberActivity(activity: Activity) {
  try {
    if (!activities.includes(activity) || !searchSignal()) return;
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!stored || stored[activity] === true) return;
    stored[activity] = true;
    sessionStorage.setItem(key, JSON.stringify(stored));
  } catch {
    // Quota limits or disabled storage must never affect a booking.
  }
}

export function clearActivities() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!stored || !activities.some(name => name in stored)) return;
    for (const name of activities) delete stored[name];
    sessionStorage.setItem(key, JSON.stringify(stored));
  } catch {
    // Consent checks still apply when storage is unavailable.
  }
}

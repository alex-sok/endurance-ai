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
const searchHosts = {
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

// Keep the advisory signal out of the CRM payload.
export function searchSignal() {
  const entry = searchEntry();
  if (!entry) return;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (typeof stored?.tagged === "boolean") return { engine: entry.engine, tagged: stored.tagged, pilot: stored.pilot === true };
  } catch {
    return undefined;
  }
}

// One flag on the original 30-minute referral. Never store a kit name,
// answers or a new timestamp. searchEntry() still returns only engine and landing.
export function setPilotActivity(active: boolean) {
  try {
    if (active && !searchSignal()) return;
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!stored || (stored.pilot === true) === active) return;
    if (active) stored.pilot = true;
    else delete stored.pilot;
    sessionStorage.setItem(key, JSON.stringify(stored));
  } catch {
    // Quota limits or disabled storage must never affect a booking.
  }
}

import { searchEngines } from "./search-referral.ts";

export const actions = [
  "calculator", "worksheet", "demo-open", "demo-use", "booking-start", "booking-confirmed",
  "pilot-download", "pilot-complete", "pilot-booking-start", "pilot-booking-confirmed",
] as const;
export type DiscoveryAction = typeof actions[number];

export const eventPrefix = "/api/site/discovery/";
export const sources = new Map(searchEngines.map(name => [name.toLowerCase(), name]));
// Source-only URL tags are weaker evidence than a referring host.
export function eventPath(engine: string, action: DiscoveryAction, tagged = false) {
  const source = engine.toLowerCase();
  if (!sources.has(source) || !actions.includes(action)) return;
  return eventPrefix + (tagged ? "tag-" : "") + source + "/" + action;
}

export function parseEvent(path: string) {
  if (!path.startsWith(eventPrefix)) return;
  const [source, action, extra] = path.slice(eventPrefix.length).split("/");
  const tagged = source.startsWith("tag-");
  const engine = sources.get(tagged ? source.slice(4) : source);
  if (engine && extra === undefined && actions.some(a => a === action)) {
    return { engine, tagged, action: action as DiscoveryAction };
  }
}

export function allowed(cookie: string, dnt: string | null, gpc: boolean) {
  return !gpc && dnt !== "1" && cookie.split(/;\s*/).includes("endurance_analytics=yes");
}

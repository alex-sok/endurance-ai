import { activities, searchEngines, type Activity } from "./search-referral.ts";

const interactions = [
  "calculator", "worksheet", "demo-open", "demo-use", "pilot-download", "pilot-complete",
  "comparison-complete", "scenario-change", "citation-copy",
] as const;
const bookings = ["booking-start", "booking-confirmed"] as const;
export type DiscoveryAction = typeof interactions[number] | typeof bookings[number];
export const activityFor: Partial<Record<DiscoveryAction, Activity>> = {
  "pilot-download": "pilot", "pilot-complete": "pilot", "comparison-complete": "roi",
  "scenario-change": "scenario", "citation-copy": "citation",
};

// One route per booking even when several activities precede it. Generate
// only the finite set of permitted combinations in a fixed order.
const prefixes = activities.reduce<string[]>((all, name) =>
  [...all, ...all.map(prefix => prefix + name + "-")], [""]);
export const actions = [...interactions, ...prefixes.flatMap(prefix => bookings.map(action => prefix + action))];

export function attributedAction(action: DiscoveryAction, prior: Activity[]) {
  if (action !== "booking-start" && action !== "booking-confirmed") return action;
  return [...activities.filter(name => prior.includes(name)), action].join("-");
}

export const eventPrefix = "/api/site/discovery/";
export const sources = new Map(searchEngines.map(name => [name.toLowerCase(), name]));
// Source-only URL tags are weaker evidence than a referring host.
export function eventPath(engine: string, action: string, tagged = false) {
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
    return { engine, tagged, action };
  }
}

export function allowed(cookie: string, dnt: string | null, gpc: boolean) {
  return !gpc && dnt !== "1" && cookie.split(/;\s*/).includes("endurance_analytics=yes");
}

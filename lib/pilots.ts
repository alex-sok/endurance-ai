import { industries, calculatorFor, reading, type Industry } from "./industry-reading.ts";

export type PilotPath = `/pilots/${Industry}`;
export const pilotPath = (industry: Industry): PilotPath => "/pilots/" + industry as PilotPath;
export const kitPath = (industry: Industry) => `/resources/pilots/${industry}.zip`;
export const pilotTitle = (industry: Industry) => reading[industry].title + " pilot kit";
export const pilotPages = Object.fromEntries(industries.map(slug => [pilotPath(slug), {
  title: pilotTitle(slug) + " | Brain OS",
  description: "Practice " + reading[slug].title.toLowerCase() + " with four fictional records. Compare the results, check permissions and download the " + calculatorFor(slug).industry.toLowerCase() + " pilot checklist.",
}])) as Record<PilotPath, { title: string; description: string }>;

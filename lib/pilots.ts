import { industries, calculatorFor, reading, type Industry } from "./industry-reading.ts";

export type PilotPath = `/pilots/${Industry}`;
export const pilotPath = (industry: Industry): PilotPath => "/pilots/" + industry as PilotPath;
export const kitPath = (industry: Industry) => `/resources/pilots/${industry}.zip`;
export const pilotTitle = (industry: Industry) => reading[industry].title + " pilot kit";
export const pilotPages = Object.fromEntries(industries.map(slug => [pilotPath(slug), {
  title: slug === "freight-brokerage" ? "Freight Revenue Leakage Audit for Brokers and 3PLs | Endurance" : pilotTitle(slug) + " | brainOS",
  description: slug === "freight-brokerage"
    ? "Find unbilled detention, layover, unloading and cancellation fees before invoicing. Trace 12 sample charges through review, billing and collection."
    : "Test " + reading[slug].title.toLowerCase() + " with four fictional records. Get a " + calculatorFor(slug).industry.toLowerCase() + " pilot checklist and quote brief to compare cost and review time.",
}])) as Record<PilotPath, { title: string; description: string }>;

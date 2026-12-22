import type { Tool } from "../../lib/operations-tools.ts";
import { backwardSchedule, planMemo, type Schedule, type Context } from "../enterprise/calendar.ts";
import { cents } from "../industry-resources/cost-model.ts";
import { usd } from "../industry-resources/volume.ts";
import { calculate, worksheets } from "./calculations.ts";

export const proposalSample = {
  value: "0", review: "100", sites: "1", delay: "0",
  setupA: "600", monthlyA: "150", setupB: "1200", monthlyB: "125",
};
export type Proposal = typeof proposalSample;
export const assumptions = {
  value: "Verified monthly benefit per active site ($)", review: "Monthly review and support per active site ($)",
  sites: "Number of sites", delay: "Months before other sites start",
  setupA: "A · Total setup across sites ($)", monthlyA: "A · Monthly fee per active site ($)",
  setupB: "B · Total setup across sites ($)", monthlyB: "B · Monthly fee per active site ($)",
};
export const assumptionKeys = Object.keys(assumptions) as (keyof Proposal)[];
export function validAssumption(k: keyof Proposal, raw: string) {
  if (k === "sites" || k === "delay") return /^\d+$/.test(raw) &&
    (k === "sites" ? Number(raw) >= 1 && Number(raw) <= 1000 : Number(raw) <= 11);
  const c = cents(raw);
  return c !== null && c <= 1_000_000_000;
}
export function evaluateQuotes(input: Proposal) {
  if (!assumptionKeys.every(k => validAssumption(k,input[k]))) return;
  const active = 12 + (Number(input.sites) - 1) * (12 - Number(input.delay));
  const benefit = cents(input.value)! * active;
  const review = cents(input.review)! * active;
  function quote(name: "A" | "B") {
    const setup = cents(input[name === "A" ? "setupA" : "setupB"])!;
    const fees = cents(input[name === "A" ? "monthlyA" : "monthlyB"])! * active;
    const cost = setup + fees + review;
    const net = benefit - cost;
    const max = Math.floor((benefit - review - setup) / active);
    return { name, setup, fees, cost, net, max, downside: Math.floor(benefit * 4 / 5) - cost };
  }
  const a = quote("A"), b = quote("B");
  const best = a.cost <= b.cost ? a : b;
  const choice = best.net < 0 ? "Neither quote breaks even. Keep the current process or revise scope." :
    (a.cost === b.cost ? "Both options have the same first-year cost." : "Quote " + best.name + " costs " + usd(Math.abs(a.cost-b.cost)) + " less in year one.") +
    (best.downside < 0 ? " The downside case loses money. Seek a written cap." : " Check the scope and approval controls before deciding.");
  return { active, benefit, review, bids: [a, b], choice };
}

export function bidLine(bid: NonNullable<ReturnType<typeof evaluateQuotes>>["bids"][number]) {
  return "Quote " + bid.name + " · Year-one cost " + usd(bid.cost) + " including review. Net " + usd(bid.net) +
    ". Downside net " + usd(bid.downside) + ". Maximum monthly fee per site · " +
    (bid.max < 0 ? "No break-even fee at this setup cost" : usd(bid.max)) + ".";
}

export function makeProposal(tool: Tool, values: string[], input: Proposal, schedule: Schedule, context: Context) {
  const sample = worksheets[tool];
  const item = calculate(tool, values);
  const results = evaluateQuotes(input);
  const agenda = planMemo(schedule, context);
  if ("error" in item || !results || !agenda) return;
  const original = sample.fields.every((entry,i) => String(entry[2]) === values[i]);
  return [
    "Endurance AI Labs · CFO review · " + context.title,
    "Planning exercise, USD. Replace the illustrative amounts and confirm signed terms. No vendor offer or authorization.",
    "https://endurancelabs.ai/tools/" + tool + "#proposal", "",
    original ? "Fictional worksheet example" : "Edited worksheet",
    ...sample.fields.map(([label,unit],i) => label + " (" + unit + ") · " + values[i]),
    item.label + " · " + usd(Math.round(100 * Math.abs(item.signed))), item.advice, sample.verify,
    "Only verified recurring benefits enter the comparison. No worksheet amount has been multiplied into annual savings.",
    "", "First-year comparison · Independently supplied estimates",
    ...assumptionKeys.map(k => assumptions[k] + " · " + input[k]),
    results.active + " active site-months. Verified benefit assumption " + usd(results.benefit) + ". Review and support " + usd(results.review) + ".",
    "One site starts immediately. Others start after the delay. Downside reduces the benefit by 20%.",
    ...results.bids.map(bidLine), results.choice, "https://endurancelabs.ai/tools/ai-agent-roi#quotes", "",
    "Proof of recurring value ______   Confirmed scope ______   Exclusions ______",
    "Selected terms ______   Finance owner ______   IT owner ______", "", agenda,
  ].join("\n");
}

export type ProposalContext = Context & { pilot: string };
export function datedPlan(schedule: Schedule, context: Context) {
  const result = backwardSchedule(schedule, context);
  return result && ("Begin by " + result.start + " · Sign by " + result.signature + " · " + result.days + " workdays");
}

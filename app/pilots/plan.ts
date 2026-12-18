import { calculatorFor, industries, reading, type Industry } from "../../lib/industry-reading.ts";
import { pilotTitle } from "../../lib/pilots.ts";
import { calculate, worksheets } from "../tools/calculations.ts";
import { examples } from "./examples.ts";

const usd = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});

export function planFor(slug: Industry) {
  const tool = reading[slug].tool;
  const sheet = worksheets[tool];
  const item = examples[tool];
  const cases = item.rows.map(([id, values, expected, action]) => {
    const result = calculate(tool, values.map(v => v === null ? "" : String(v)));
    if ((result.signed ?? null) !== expected) throw new Error("Pilot arithmetic changed for " + id);
    const decision = expected === null ? "Hold for missing evidence" :
      result.label + (expected ? " · " + usd.format(Math.abs(expected)) : " · $0.00");
    return {id, values, decision, action};
  });
  const checks = [
    ["Prepare the test", "Use only the four fictional records. Name the reviewer and agree on the cutoff. Disable writes, external messages and scheduled tasks."],
    ["Check the source", item.join + " Flag any record older than the agreed cutoff for review."],
    ["Reproduce all four decisions", "Compare every record ID with the answer key. Match each amount to the cent, including its direction. Hold the incomplete record without guessing a value."],
    ["Test an exception", item.boundary],
    ["Check restricted access", "Run one lookup as a user without permission. Neither the source record nor its values should appear in a summary, search result or export."],
    ["Check the handoff", "Record the source ID, timestamp, exception and reviewer in the test log. Stop the pilot and verify that no outside record changed."],
  ];
  const rule = "All six checks must pass before review by the " + item.owner.toLowerCase() +
    ". If a check fails, pause and retest it after correction. A passing exercise does not authorize production access or a payment.";
  return { slug, title: pilotTitle(slug), industry: calculatorFor(slug).industry, owner: item.owner, goal: item.goal,
    inputs: item.inputs, fields: sheet.fields.map(([name, unit]) => name + " (" + unit + ")"), method: sheet.method, cases, checks, rule };
}

export const allPlans = () => industries.map(planFor);

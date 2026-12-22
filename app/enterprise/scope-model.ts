import { usd } from "../industry-resources/volume.ts";

export const scopeSample = { cases: "1000", delay: "3" };
export function scopeCosts({ cases, delay }: typeof scopeSample) {
  if (!/^\d+$/.test(cases) || Number(cases) < 1 || Number(cases) > 1000000 ||
      !/^\d+$/.test(delay) || Number(delay) > 11) return;
  const total = Number(cases) * 24;
  function model(sites: number, wait: number) {
    const active = sites * 12 - wait;
    const hand = wait * Number(cases);
    const setup = 600000 + 100000 * sites;
    const fixed = setup + 40000 * active;
    const usage = (total - hand) * 50;
    const legacy = hand * 100;
    return { sites, active, hand, fixed, usage, legacy, cost: fixed + usage + legacy };
  }
  return { total, one: model(1, 0), two: model(2, Number(delay)) };
}

export function scopeLines(model: NonNullable<ReturnType<typeof scopeCosts>>) {
  const { one,two,total } = model;
  function costs(s: typeof one) {
    return usd(s.fixed) + " fixed if committed, " + usd(s.usage) + " variable usage and " +
      usd(s.legacy) + " for work remaining in the old process. First-year total · " + usd(s.cost) + ".";
  }
  return [
    "One team handles all " + total.toLocaleString("en-US") + " tasks at a single hub. " + costs(one),
    "Two sites share the same workload over " + two.active + " active site-months. " +
      two.hand.toLocaleString("en-US") + " tasks stay with the old process during the delay. " + costs(two),
    "The second approach needs " + usd(two.cost - one.cost) + " in additional value to justify the difference.",
  ];
}

export const basis = "Fictional supplier exercise in USD. Count a $6,000 connector once, $1,000 onboarding per site, $400 per active site each month and $0.50 per processed task. Tasks waiting for rollout cost $1 each in the existing process.";
export const exclusions = "Assume equal quality, no overages and no added review costs. Obtain a written quote for actual volumes, integrations, support and controls. Endurance prices brainOS by usage and integrations, with onboarding and workflow apps separate.";
export function scopeBrief(input: typeof scopeSample) {
  const result = scopeCosts(input);
  if (result) return [
    "Enterprise scope review · Illustrative costs only", basis, exclusions,
    "Cases per location per month · " + input.cases, "Delay at second site in months · " + input.delay,
    ...scopeLines(result), "",
    "Finance · Confirm setup, minimums, overages, support and termination. Separate committed fees from options.",
    "Committed fees ______   Credits in writing ______   Later sites and optional work ______",
    "IT · Identify data owners, read permissions, retention, approval gates, logs and a stop procedure.",
    "Source systems and editions ______   Reviewer ______   Security decision date ______",
    "Operations · Replay an exception, verify the result in the source and agree on a stop condition.",
    "Pilot scope ______   Decision date ______   Signer ______   Signature deadline ______",
    "https://endurancelabs.ai/enterprise#decision-date",
    "https://endurancelabs.ai/book?assessment=page.enterprise",
  ].join("\n");
}

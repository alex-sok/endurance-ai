export const durations = { security: "3", purchasing: "3", legal: "5" };
export const defaults = { ...durations, target: "2027-03-31", closed: "" };
export type Schedule = typeof defaults;
export type Context = { title: string; reviewer: string; sponsor: string; test: string; meeting: string };
export const durationKeys = Object.keys(durations) as (keyof typeof durations)[];
const day = 86400000;

function parse(s: string) {
  if (!/^(?:19|20|21)\d\d-\d\d-\d\d$/.test(s)) return null;
  const n = Date.parse(s + "T00:00:00Z");
  return Number.isFinite(n) && iso(n) === s ? n : null;
}
const iso = (n: number) => new Date(n).toISOString().slice(0, 10);
export function daysValid(v: string) {
  return /^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 60;
}
export function closedDates(v: string) {
  const dates = v.trim() ? v.split(",").map(s => s.trim()) : [];
  return dates.length <= 60 && dates.every(d => parse(d) !== null) ? new Set(dates) : null;
}

export function backwardSchedule(input: Schedule, ctx: Context) {
  const target = parse(input.target);
  const closed = closedDates(input.closed);
  if (target === null || !closed || !durationKeys.every(k => daysValid(input[k]))) return;
  const phases: [string, string, number, string][] = [
    ["Security and access", "IT and security", Number(input.security), "Approve the test scope and the minimum read access. Confirm retention and the stop procedure."],
    ["Scope", ctx.reviewer, 3, "Agree on the baseline and acceptance criteria. Use fictional records until access is approved."],
    ["Technical validation", ctx.reviewer, 5, ctx.test],
    ["Cost and control review", ctx.reviewer + " and IT", 4, "Check access limits, retries and exceptions. Compare review time and cost at the same volume."],
    ["Budget decision", ctx.sponsor, 3, "Approve, revise or decline the initial scope. Stop and reschedule if a required check fails."],
    ["Procurement", "Purchasing", Number(input.purchasing), "Confirm the vendor, first-year fees, minimums, credits and optional work in writing."],
    ["Legal review", "Legal and business owners", Number(input.legal), "Resolve terms, data responsibilities, acceptance criteria and exit costs."],
    ["Signature", "Authorized signers", 1, "Check the final scope, signer authority and last required signature."],
  ];
  // Work in UTC calendar dates to keep local daylight saving transitions out of the count.
  function working(n: number) {
    while ([0, 6].includes(new Date(n).getUTCDay()) || closed!.has(iso(n))) n -= day;
    return n;
  }
  let cursor = working(target);
  const signature = iso(cursor);
  const steps = phases.reverse().map(([title, owner, days, task]) => {
    const finish = iso(cursor);
    for (let d = 1; d < days; d++) cursor = working(cursor - day);
    const start = iso(cursor);
    cursor = working(cursor - day);
    return { start, finish, days, owner, title, task };
  }).reverse();
  return { steps, signature, start: steps[0].start, days: steps.reduce((sum, s) => sum + s.days, 0) };
}

export function planMemo(input: Schedule, ctx: Context) {
  const plan = backwardSchedule(input, ctx);
  if (!plan) return;
  return [
    "Endurance AI Labs · Proposed purchasing plan", ctx.title,
    "Target signature " + input.target, "Last available signature day " + plan.signature,
    "Begin by " + plan.start + " · " + plan.days + " working days including signature",
    "Monday through Friday. Additional closures · " + (input.closed.trim() || "None entered"),
    "Confirm holidays, approvals and signer availability. A delay may require a revised deadline.",
    ...plan.steps.flatMap(s => ["", s.start + (s.finish === s.start ? "" : " to " + s.finish) + " · " + s.title,
      s.owner + " · " + s.task, "Owner ______   Evidence ______   Decision ______"]),
    "", "First-year scope ______   Net committed fees ______   Written credits ______",
    "Optional next phase ______   Final signature date ______",
    "A planning estimate only. Implementation and any production access require separate authorization.",
    "https://endurancelabs.ai" + ctx.meeting,
  ].join("\n");
}

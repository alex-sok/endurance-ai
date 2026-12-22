import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { commercialMeeting, commercialForKey, quoteChoices } from "../app/book/commercial-meetings.ts";
import { decisions } from "../app/buyer-resources/decision-examples.ts";
import { evaluations, evaluationMeeting } from "../app/enterprise/evaluations.ts";
import { timeline } from "../app/enterprise/timeline.ts";
import { toolNames, toolPath } from "../lib/operations-tools.ts";
import { materials } from "./commercial-materials.mjs";

const paths = [
  ...toolNames.map(toolPath), "/tools", "/trust", "/pilots", "/pricing", "/research/workflow-costs",
  "/research/freight-operations", "/enterprise", "/margins", "/margins/proof", "/margins/pricing",
  "/compare", ...["brain-os-vs-workflow-automation", "brain-os-vs-ai-assistants", "brain-os-vs-in-house",
    "margins-vs-spreadsheets", "margins-vs-tms"].map(name => "/compare/" + name),
  "/integrations", ...["microsoft-365", "highway", "truckstop", "microsoft-teams", "mcleod"].map(name => "/integrations/" + name),
  "/guides/freight-commission-audit", "/guides/mcleod-order-entry", "/guides/unbilled-loads",
];

test("37 commercial journeys, four prices and three evaluations have stable, input-free meeting links", () => {
  assert.equal(paths.length, 37);
  const all = [...paths.map(commercialMeeting), ...quoteChoices, ...Object.keys(evaluations).map(evaluationMeeting)];
  assert.equal(new Set(all.map(f => f.href)).size, 44);
  for (const focus of all) {
    const link = new URL(focus.href, "https://endurancelabs.ai");
    assert.equal(link.pathname, "/book");
    assert.deepEqual([...link.searchParams.keys()], ["assessment"]);
    assert.match(link.search, /^\?assessment=(page|quote|evaluation)\.[a-z0-9.-]+$/);
    assert.deepEqual(commercialForKey(link.searchParams.get("assessment")), focus);
    assert.ok(focus.workflow.length <= 100);
    assert.notEqual(focus.plan.title, "Book a live demo");
    assert.equal(focus.plan.steps.length, 3);
    assert.ok(focus.plan.steps.every(step => step.length && step.length < 200));
  }
  assert.equal(new Set(toolNames.map(key => commercialMeeting(toolPath(key)).plan.title)).size, 12);
  assert.equal(new Set(quoteChoices.map(x => x.plan.prompt)).size, 4);
  for (const invalid of [null, {}, ["page.trust"], "__proto__", "page./tools", "page.pricing.extra", "quote.unknown", "pilot.foo"]) {
    assert.equal(commercialForKey(invalid), undefined);
  }
});

test("the scorecard, rollout plan and three scopes stay in sync with their public examples", () => {
  assert.equal(materials.size, 5);
  for (const [name, body] of materials) {
    assert.equal(readFileSync("public/resources/" + name, "utf8"), body);
    assert.doesNotMatch(body,/localhost|staging|127\.0\.0\.1/);
  }
  const score = materials.get("workflow-scorecard.txt");
  assert.equal(Object.keys(decisions).length,4);
  for (const d of Object.values(decisions)) {
    for (const line of [d.question, d.record, d.action, d.baseline, d.change]) assert.ok(score.includes(line));
    assert.equal(d.sources.length, 2);
  }
  for (const phase of timeline) assert.ok(materials.get("first-90-days.txt").includes(phase.result));
  for (const [key, example] of Object.entries(evaluations)) {
    const body = materials.get("scopes/" + key + ".txt");
    assert.ok(body.includes(evaluationMeeting(key).href) && body.includes(example.stop));
    assert.ok(body.includes("Net first-year commitment") && body.includes("Optional sites"));
  }
});

test("worked amounts reconcile to the inputs in each fictional case", () => {
  const usd = n => "$" + n.toLocaleString("en-US");
  const check = (body, values) => values.forEach(n => assert.ok(body.includes(usd(n)), usd(n)));
  check(evaluations["wholesale-match"].decision, [1000 * 4.1, 980 * 4, 1000 * 4.1 - 980 * 4, 20 * 4, 1000 * .1]);
  check(evaluations["wholesale-match"].test, [980 * .1]);
  check(evaluations["location-close"].decision, [21000 + 14000 - 900, 20400 + 13500, 13700 - 13500]);
  check(decisions.construction.baseline, [12000 * .75, 12000 * .25]);
  check(decisions.receiving.record, [(100 - 80) * 25]);
  const total = 2000 + 3000 + 5000 + 500;
  check(materials.get("first-90-days.txt"), [total, 12000 - total]);
});

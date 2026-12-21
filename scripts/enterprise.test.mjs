import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { allPlans } from "../app/pilots/plan.ts";
import { scopeText } from "../app/pilots/buying.ts";
import { studies, observations, studyCsv, studyFile } from "../app/research/workflow-costs/experiments.ts";
import { agendaSuggestion, forgetAgenda, rememberTopic, selectedWorkflow } from "../app/experience/assessment.ts";

const published = path => readFileSync(new URL("../public" + path, import.meta.url), "utf8");

test("every quote brief is available without JavaScript and matches its own pilot", () => {
  const plans = allPlans();
  assert.equal(plans.length, 12);
  for (const plan of plans) {
    assert.equal(published("/resources/quote-briefs/" + plan.slug + "-quote-brief.txt"),
      scopeText(plan.slug, plan.title, plan.owner, plan.inputs));
  }
});

test("independent checks on every plotted amount and downloadable row", () => {
  const expected = {
    "supplier-invoice": [240, 120, 0], "construction-wip": [0, 6000, 12000],
    "warranty-recovery": [80, 50, 0], "design-fee": [12000, 9000, 3000],
  };
  assert.deepEqual(studies.map(study => study.tool), Object.keys(expected));
  for (const study of studies) {
    const rows = observations(study);
    assert.deepEqual(rows.map(row => row.amount), expected[study.tool]);
    const csv = published(studyFile(study.tool));
    assert.equal(csv, studyCsv(study));
    const [header, ...values] = csv.trim().split("\n").map(line => line.split(","));
    assert.equal(header.length, 6);
    assert.equal(values.length, 3);
    for (const [i, columns] of values.entries()) {
      assert.equal(columns.length, header.length);
      assert.equal(columns[0], "Fictional");
      assert.deepEqual(columns.slice(1, 5).map(Number), [...rows[i].inputs, expected[study.tool][i]]);
      assert.deepEqual(rows[i].inputs.filter((_, k) => k !== study.column),
        rows[0].inputs.filter((_, k) => k !== study.column));
    }
  }
});

test("only a currently selected, consented topic can join a meeting request", () => {
  let data;
  globalThis.sessionStorage = {
    getItem: () => data, setItem: (_, value) => { data = value; }, removeItem: () => { data = undefined; },
  };
  const subject = "Warehouse review";
  try {
    rememberTopic(false, "brief", "supplier-invoice");
    rememberTopic(true, "tool", "invalid-private-value");
    assert.equal(data, undefined);
    rememberTopic(true, "tool", "supplier-invoice");
    const expiry = JSON.parse(data).until;
    rememberTopic(true, "brief", "supplier-invoice");
    assert.deepEqual(JSON.parse(data), {until: expiry, tool: "supplier-invoice", brief: "supplier-invoice"});
    const topic = agendaSuggestion(true, subject);
    assert.equal(topic, "Manufacturing calculator + Manufacturing quote brief");
    assert.equal(selectedWorkflow(true, subject, ""), subject);
    assert.equal(selectedWorkflow(false, subject, topic), subject);
    assert.equal(selectedWorkflow(true, subject, topic), subject + " · " + topic);
    assert.equal(agendaSuggestion(true, "a".repeat(99)), "");
    rememberTopic(true, "brief", "design-fee");
    assert.equal(selectedWorkflow(true, subject, topic), subject);
    data = JSON.stringify({ until: Date.now() - 1, tool: "supplier-invoice" });
    assert.equal(agendaSuggestion(true), "");
    data = JSON.stringify({ until: expiry, tool: "toString", brief: "sensitive" });
    assert.equal(agendaSuggestion(true), "");
    forgetAgenda();
    assert.equal(data, undefined);
  } finally {
    delete globalThis.sessionStorage;
  }
  assert.doesNotThrow(() => rememberTopic(true, "tool", "ai-agent-roi"));
  assert.equal(agendaSuggestion(true), "");
});

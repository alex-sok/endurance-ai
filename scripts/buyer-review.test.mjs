import test from "node:test";
import assert from "node:assert/strict";
import { reviewRuns, sampleDraft, sampleHistory } from "../app/guides/commission-review.ts";
import { rateComparison, example } from "../app/tools/ai-agent-roi/estimate.ts";
import { buying, scopeText } from "../app/pilots/buying.ts";
import { allPlans } from "../app/pilots/plan.ts";

test("prior disbursements, corrections and split lines remain distinct", () => {
  const {results} = reviewRuns(sampleHistory, sampleDraft);
  assert.deepEqual(results.map(row => row.difference), [115000, 0, 5000, 30000, 40000]);
  assert.equal(results[1].label, "Hold possible duplicate");
  assert.equal(results[2].prior, 60000);
  assert.equal(results[3].label, "Check shared load");
  const correction = reviewRuns("12,1,X,A,100\n13,1,X,A,-20", "1\tx\ta\t300\t25\t0").results[0];
  assert.equal(correction.difference, -500);
});

test("ambiguous pay rules, duplicate lines and excess splits stop the affected calculation", () => {
  const base = "702,BR02,B,2400,20,0";
  for (const second of [base, "702,BR01,C,2500,20,0", "702,BR01,A,2400,81,0", "702,BR01,A,2400,80,2"]) {
    assert.ok(reviewRuns(sampleHistory, base + "\n" + second).results.every(r => r.difference === null));
  }
  assert.equal(reviewRuns(sampleHistory, "702,BR02,X,2400,20,0").results[0].difference, null);
  assert.ok(reviewRuns(sampleHistory + "\nW1,702,BR02,B,480", base).error);
  for (const invalid of ["", "702,X", "702,X,B,100,101,0", "702,X,B,1e5,20,0", "702,X,B,100,20,-1.234"]) {
    assert.ok(reviewRuns(sampleHistory, invalid).error);
  }
});

test("the break-even rate includes rework on reviewed tasks and respects the budget to the cent", () => {
  const model = change => rateComparison({ ...example, pilot: { ...example.pilot, ...change } });
  assert.deepEqual(model({}).pilot, {reviewed: 30, redone: 6, hours: 4, staff: 50000});
  assert.equal(model({}).limit, 45);
  assert.equal(model({reviewPct: "45"}).estimate.net, 0);
  assert.ok(model({reviewPct: "45.01"}).estimate.net < 0);
  assert.equal(model({reviewPct: "0"}).pilot.redone, 0);
  assert.equal(model({redoPct: "0"}).limit, 60);
  assert.equal(model({rate: "0"}).limit, 100);
  assert.equal(model({work: "15"}).limit, null);
  assert.equal(model({verified: "90"}).limit, null);
  assert.equal(model({fees: "901"}).limit, null);
  for (const change of [{reviewPct: "101"}, {redoPct: "-1"}, {reviewMins: ""}, {rate: "1e3"}]) {
    assert.equal(model(change), null);
  }
});

test("every pilot has a distinct buying decision and a brief tied to its own records", () => {
  const plans = allPlans();
  for (const key of ["question", "test", "unit", "scenario", "stop"]) {
    assert.equal(new Set(plans.map(p => buying[p.slug][key])).size, plans.length);
  }
  for (const p of plans) {
    const text = scopeText(p.slug, p.title, p.owner, p.inputs);
    for (const term of [p.owner, p.inputs, ...Object.values(buying[p.slug]), "/pilots/" + p.slug + "#quote"]) {
      assert.ok(text.includes(term));
    }
  }
});

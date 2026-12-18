import assert from "node:assert/strict";
import test from "node:test";
import { estimate, example } from "../app/tools/ai-agent-roi/estimate.ts";

function compare(pilot, current = {}) {
  return estimate({ current: { ...example.current, ...current }, pilot: { ...example.pilot, ...pilot } });
}

test("the fictional invoice pilot charges setup once and includes human review", () => {
  assert.deepEqual(estimate(example), {
    current: { monthlyStaff: 100000, perTask: 1000, annual: 1200000, threeYears: 3600000 },
    pilot: { monthlyStaff: 50000, perTask: 900, annual: 1080000, threeYears: 3000000 },
    net: 120000, roi: 0.25, payback: "Month 6", staffLimit: 60000,
  });
  const extraReview = compare({ staff: "650" });
  assert.equal(extraReview.net, -60000);
  assert.equal(extraReview.roi, -0.125);
  assert.equal(extraReview.pilot.perTask, 1050);
});

test("incomplete or unequal volumes cannot produce an apparent saving", () => {
  for (const verified of ["0", "50", "101"]) {
    const result = compare({ verified });
    assert.equal(result.net, null);
    assert.equal(result.roi, null);
    assert.equal(result.payback, null);
    assert.equal(result.staffLimit, null);
    assert.equal(result.current.perTask, 1000);
    assert.equal(result.pilot.perTask, verified === "0" ? null : 90000 / Number(verified));
  }
  assert.equal(compare({ verified: "0" }, { verified: "0" }).roi, null);
});

test("review and rework replace the monthly totals and can wipe out the savings", () => {
  const byHours = pilot => estimate({ ...example, pilot: { ...example.pilot, staff: "", ...pilot } }, true);
  assert.deepEqual(byHours({}), estimate(example));
  const even = byHours({ review: "5" });
  assert.equal(even.net, 0);
  assert.equal(even.payback, "Month 12");
  assert.equal(even.pilot.monthlyStaff, even.staffLimit);
  const over = byHours({ review: "5", rework: "2" });
  assert.equal(over.pilot.monthlyStaff, 65000);
  assert.equal(over.roi, -0.125);
  assert.equal(over.net, -60000);
  assert.equal(over.payback, "Month 24");
  assert.equal(byHours({ rate: "0" }).pilot.monthlyStaff, 0);
  assert.equal(byHours({ work: "0.5", review: "0.5", rework: "0", rate: "0.01" }).pilot.monthlyStaff, 1);
});

test("a negative staff budget is infeasible and a fractional monthly budget rounds down", () => {
  assert.equal(compare({ fees: "901" }).staffLimit, null);
  assert.equal(compare({ fees: "900" }).staffLimit, 0);
  assert.equal(compare({ setup: "1200.01" }).staffLimit, 59999);
  assert.equal(compare({ setup: "1200.01" }).payback, "Month 7");
});

test("invalid hours block time-based estimates only", () => {
  for (const change of [{ work: "-1" }, { review: "" }, { rework: "0.002" }, { rate: "1e3" },
    { work: "1000000000", rate: "1000000000" }]) {
    const inputs = { ...example, current: { ...example.current, ...change } };
    assert.equal(estimate(inputs, true), null);
    assert.deepEqual(estimate(inputs), estimate(example));
  }
});

test("no ROI percentage without incremental spend, including when baseline has fees", () => {
  const result = compare({}, { setup: "1200.01", fees: "300" });
  assert.equal(result.current.threeYears, 4800001);
  assert.equal(result.net, 600001);
  assert.equal(result.roi, null);
});

test("invalid dollar figures or task counts do not produce estimates", () => {
  for (const value of ["", "-1", "0.001", "1e3", "1000000001"]) {
    assert.equal(compare({ verified: value }), null);
    assert.equal(compare({}, { fees: value }), null);
  }
  assert.equal(compare({}, { verified: "3.5" }), null);
});

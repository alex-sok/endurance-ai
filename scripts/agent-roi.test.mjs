import assert from "node:assert/strict";
import test from "node:test";
import { estimate, example } from "../app/tools/ai-agent-roi/estimate.ts";

function compare(pilot, current = {}) {
  return estimate({ current: { ...example.current, ...current }, pilot: { ...example.pilot, ...pilot } });
}

test("the fictional invoice pilot charges setup once and includes human review", () => {
  assert.deepEqual(estimate(example), {
    current: { perTask: 1000, annual: 1200000, threeYears: 3600000 },
    pilot: { perTask: 900, annual: 1080000, threeYears: 3000000 },
    net: 120000, roi: 0.25,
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
    assert.equal(result.current.perTask, 1000);
    assert.equal(result.pilot.perTask, verified === "0" ? null : 90000 / Number(verified));
  }
  assert.equal(compare({ verified: "0" }, { verified: "0" }).roi, null);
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

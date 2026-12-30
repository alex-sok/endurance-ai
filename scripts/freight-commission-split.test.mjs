import assert from "node:assert/strict";
import test from "node:test";
import { commissionSplit, splitExamples } from "../app/freight-review/commission-split.ts";

const single = splitExamples["One broker"];
const pair = splitExamples["Two brokers"];

test("commission is a share of margin and can fall below a prior payment", () => {
  assert.deepEqual(commissionSplit(single), {
    margin: 60800, retained: 30400,
    brokers: [{ name: "A", share: 5000, paid: 0, earned: 30400, difference: 30400 }],
  });
  const revised = commissionSplit(splitExamples["Cost correction"]);
  assert.equal(revised.margin, 79000);
  assert.equal(revised.brokers[0].earned, 15800);
  assert.equal(revised.brokers[0].difference, -2600);
});

test("a posted shipper fee offsets a late cost and accounts for earlier pay adjustments", () => {
  const posted = commissionSplit(splitExamples["Shipper fee posted"]);
  assert.equal(posted.margin, 92000);
  assert.equal(posted.brokers[0].difference, 0);
  const adjusted = commissionSplit(splitExamples["After payroll adjustment"]);
  assert.equal(adjusted.brokers[0].earned, 18400);
  assert.equal(adjusted.brokers[0].difference, 2600);
});

test("never net the two earners together, even if one now has a zero share", () => {
  assert.deepEqual(commissionSplit(pair).brokers.map(b => b.difference), [0, 40000]);
  const reset = commissionSplit({ ...pair, first: "0" });
  assert.deepEqual(reset.brokers.map(b => b.difference), [-30000, 40000]);
  assert.equal(reset.retained, 160000);
  assert.equal(commissionSplit({ ...pair, cost: pair.revenue }).brokers[0].difference, -30000);
});

test("hold loss loads, invalid entries, excessive splits and impossible rounding", () => {
  for (const change of [{ cost: "5001" }, { first: "80.01" }, { first: "0", second: "0" }, { cost: " " },
    { paidB: "-10" }, { paidA: "5e1" }, { revenue: "1,000" }, { first: "9.999" }, { second: "3%" },
    { revenue: "3000.01", first: "50", second: "50" }]) {
    const result = commissionSplit({ ...pair, ...change });
    assert.ok(result.error);
    assert.equal(result.brokers, undefined);
  }
});

test("half cents round by broker and shares reconcile to the penny", () => {
  assert.equal(commissionSplit({ ...single, revenue: "2297.01" }).brokers[0].earned, 1);
  for (const first of ["0.01", "19.35", "49.99", "50"]) {
    const result = commissionSplit({ ...pair, first, second: "50", revenue: "1000000000" });
    assert.equal(result.retained + result.brokers[0].earned + result.brokers[1].earned, result.margin);
  }
});

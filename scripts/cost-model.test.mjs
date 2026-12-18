import assert from "node:assert/strict";
import test from "node:test";
import { cents, compareCosts, variations } from "../app/industry-resources/cost-model.ts";

const compare = (...args) => compareCosts(args.map(String), 20);

test("cost comparisons require six nonnegative dollar amounts in range", () => {
  for (const invalid of ["", "-1", "2.001", "NaN", "Inf", "2e3", "1000000000.01", " "]) {
    assert.equal(compare(0, invalid, 0, 0, 0, 0), null);
  }
  assert.equal(compare(1, 2, 3), null);
  assert.equal(cents(".07"), 7);
  assert.equal(cents("90.01"), 9001);
  assert.equal(cents("1000000000"), 100000000000);
});

test("annual totals, cash flow, first-year fee limit and ROI use the same inputs", () => {
  const { current, investment, base, cases } = compare(100, 50, 350, 700, 100, 200);
  assert.equal(current, 490000);
  assert.equal(investment, 120000);
  assert.equal(base.total, 430000);
  assert.equal(base.net, 60000);
  assert.equal(base.maxMonthlyFee, 15000);
  assert.equal(base.roi, 0.5);
  assert.deepEqual(cases.map(x => x.monthlyStaff), [24000, 20000, 16000]);
  assert.deepEqual(cases.map(x => x.monthlySavings), [6000, 10000, 14000]);
  assert.deepEqual(cases.map(x => x.payback), ["Month 10", "Month 6", "Month 5"]);
  assert.deepEqual(cases.map(x => x.net), [12000, 60000, 108000]);
});

test("the break-even fee rounds down and distinguishes zero from an impossible budget", () => {
  assert.equal(compare(1,0,0,0,0,0).base.maxMonthlyFee, 8);
  assert.equal(compare(0,0,0,0,0,0).base.maxMonthlyFee, 0);
  assert.equal(compare(0,0,0,.01,0,0).base.maxMonthlyFee, null);
  const s = compare(0,0,1,12.01,0,0).base;
  assert.equal(s.payback, "Month 13");
  assert.equal(s.net, -1);
  assert.ok(s.roi < 0);
});

test("no invented percentage or payback when the investment or savings are zero", () => {
  const tie = compare(0,0,0,0,0,0).base;
  assert.equal(tie.payback, "Equal costs");
  assert.equal(tie.roi, null);
  assert.equal(compare(0,0,5,100,0,5).base.payback, "No payback");
  assert.equal(compare(0,0,5,0,0,4).base.payback, "No extra setup cost");
  assert.equal(compare(100,0,0,0,0,25).base.payback, "Ahead or even through month 4");
  assert.equal(compare(1,0,0,0,0,25).base.payback, "Advantage ends in month 1");
  assert.equal(compare(0,1,0,0,0,9).base.roi, null);
});

test("changing the staffing range keeps the base case and fixed costs unchanged", () => {
  const values = ["0.02", "1", "13.45", "44", "0.04", "4.99"];
  for (const range of variations) {
    const { base, cases } = compareCosts(values, range);
    assert.deepEqual(base, compareCosts(values, 20).base);
    assert.ok(cases[0].net < base.net && cases[2].net > base.net);
    for (const row of cases) assert.equal(row.total - row.monthlyStaff * 12, 4448);
  }
});

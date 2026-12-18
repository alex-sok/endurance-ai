import test from "node:test";
import assert from "node:assert/strict";
import { calculate, worksheets } from "../app/tools/calculations.ts";
import { workedExample } from "../app/tools/worked-example.ts";
import { toolNames, toolIndex, toolForPage, toolPath, toolPages } from "../lib/operations-tools.ts";

const examples = {
  "accessorial-revenue": [500, 150],
  "construction-wip": [102000, 12000],
  "supplier-invoice": [20, 240],
  "capital-draw": [60000, 10000],
  "warranty-recovery": [690, 80],
  "design-fee": [12000, 12000],
  "field-ticket": [1250, 1250],
  "vendor-visits": [1, 175],
  "golf-outing": [2000, 4300],
  "capital-call": [150000, 10000],
  "delivery-payout": [1175, 35],
  "fee-realization": [9200, 200],
};

test("all twelve browser examples agree with the workbook and link back to their workflows", () => {
  assert.deepEqual(Object.keys(examples).sort(), [...toolNames].sort());
  for (const name of toolNames) {
    assert.equal(toolForPage[toolIndex[name].guide], name);
    assert.ok(toolPages[toolPath(name)]);
    const input = worksheets[name].fields.map(field => String(field[2]));
    const result = calculate(name, input);
    assert.deepEqual([result.detail, result.signed], examples[name], name);
    assert.ok(workedExample(name).includes("$" + result.signed.toLocaleString("en-US")), name);
    assert.equal(calculate(name, input.map(() => "0")).signed, 0);
    for (const invalid of ["", "-1", "Infinity", "10.999", "1e3"]) {
      assert.ok(calculate(name, [invalid, ...input.slice(1)]).error, name);
    }
  }
});

test("payments, excess billing and partial draws keep their direction", () => {
  assert.equal(calculate("warranty-recovery", ["0.30", "0.10", "0.21"]).signed, -0.01);
  assert.equal(calculate("accessorial-revenue", ["4", "3", "1.01"]).label, "Billed above support");
  assert.equal(calculate("construction-wip", ["10.11", "50", "8"]).signed, -2.94);
  assert.equal(calculate("supplier-invoice", ["15", "20", "2.03"]).signed, -10.15);
  assert.equal(calculate("supplier-invoice", ["15", "20", "0"]).label, "More received than billed");
  assert.equal(calculate("capital-draw", ["10.11", "50", "0", "1", "1"]).signed, -3.06);
  const prior = calculate("capital-draw", ["100", "50", "10", "55", "30"]);
  assert.deepEqual([prior.detail, prior.signed, prior.label], [-10, 40, "Request plus prior excess"]);
});

test("invalid adjustments, uncertified percentages and fractional units are flagged", () => {
  for (const name of ["accessorial-revenue", "warranty-recovery"]) {
    assert.ok(calculate(name, ["10", "11", "0"]).error);
  }
  assert.ok(calculate("construction-wip", ["12000", "100.01", "0"]).error);
  assert.ok(calculate("capital-draw", ["100", "80", "110", "0", "1"]).error);
  assert.ok(calculate("supplier-invoice", ["2.4", "2", "12"]).error);
  assert.ok(calculate("supplier-invoice", ["1000000", "0", "999999999"]).error);
});

test("industry reviews use the right cutoff, direction and precision", () => {
  assert.equal(calculate("design-fee", ["1.25", "10.02", "0"]).signed, 12.53);
  assert.equal(calculate("design-fee", ["64", "150", "0"]).signed, 9600);
  assert.equal(calculate("field-ticket", ["8", "145", "0", "0"]).signed, 1160);
  assert.equal(calculate("field-ticket", ["6.5", "120", "80", "900"]).signed, -40);
  assert.ok(calculate("vendor-visits", ["3", "2.5", "175"]).error);
  assert.equal(calculate("vendor-visits", ["3", "3", "175"]).signed, 0);
  assert.equal(calculate("golf-outing", ["6300", "2500", "0"]).signed, 3800);
  assert.equal(calculate("golf-outing", ["500", "510", "0"]).signed, -10);
  assert.equal(calculate("capital-call", ["100000", "1.5", "160000"]).signed, -10000);
  assert.ok(calculate("capital-call", ["100000", "101", "0"]).error);
  assert.equal(calculate("delivery-payout", ["1200", "0", "1140"]).signed, 60);
  assert.ok(calculate("delivery-payout", ["10", "11", "0"]).error);
  assert.equal(calculate("fee-realization", ["10000", "92", "9200"]).signed, 0);
  assert.ok(calculate("fee-realization", ["100", "100.01", "0"]).error);
});

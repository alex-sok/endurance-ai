import test from "node:test";
import assert from "node:assert/strict";
import { auditFiles } from "./freight-audit-files.mjs";
import { findings, falseFlags, matched, missed, total } from "../app/freight-review/leakage.ts";
import { payrollTrial, trialFiles } from "../app/freight-review/payroll-trial.ts";
import { reviewRuns } from "../app/guides/commission-review.ts";
import { assess, controllerMemo, meetingAgenda, starts } from "../app/freight-review/controller-model.ts";

test("a billed base can hide a missing fee and blank dates can flag posted charges", () => {
  assert.equal(findings.length, 12);
  assert.deepEqual(missed.map(r => r.load), ["608", "630"]);
  assert.equal(missed.reduce((sum, r) => sum + r.expected, 0), 380);
  assert.deepEqual(falseFlags.map(r => r.load), ["622", "623", "624", "626", "631"]);
  assert.equal(matched, 12);
  assert.deepEqual(findings.filter(f => f.amount).map(f => [f.load, f.amount]),
    [["608", 200], ["621", 250], ["628", 175], ["630", 180]]);
});

test("review, approval, invoicing and collection remain successive stages", () => {
  assert.deepEqual(["agreed", "waived", "posted", "credit", "draft"].map(total), [2785, 170, 1180, 300, 150]);
  assert.deepEqual(["amount", "approved", "invoiced", "collected"].map(total), [805, 630, 450, 325]);
  for (const r of findings) {
    assert.ok(r.amount <= r.agreed - r.waived && r.amount >= r.approved && r.approved >= r.invoiced &&
      r.invoiced >= r.collected && r.collected >= 0);
    if (!r.proof || r.credit || r.posted || r.draft) assert.equal(r.amount, 0);
  }
});

test("two books, split earners, effective rates, prior reversals and a shared agent code", () => {
  const before = payrollTrial(false);
  const after = payrollTrial(true);
  assert.deepEqual(before.filter(x => !x.same).map(x => [x.id, x.observed]), [["SOUTH-906-G", 300]]);
  assert.deepEqual(after.map(x => x.observed), [0, 20, 0, 400, 40, -25, 0, null]);
  assert.equal(after.filter(x => x.same).length, 8);
  assert.equal(after[7].label, "Shared agent code");
});

test("an explicitly supplied roster checks identity within the book and fails closed on invalid data", () => {
  const { history, draft, roster } = trialFiles();
  const run = assignments => reviewRuns(history, draft, true, assignments);
  assert.match(run("").error, /assignment/);
  assert.match(run("X,Y").error, /assignment/);
  assert.match(run("NORTH,A,ID-A1\n".repeat(251)).error, /250/);
  const missing = run("NORTH,A,ID-A1\nNORTH,A,ID-A1").results;
  assert.equal(missing[0].difference, 0);
  assert.equal(missing[4].label, "Missing agent assignment");
  assert.equal(missing[4].difference, null);
  const extra = run(roster + "\nsouth,a,Other").results;
  assert.equal(extra[0].difference, 0);
  assert.equal(extra[4].label, "Shared agent code");
  assert.equal(extra[4].difference, null);
});

test("optional scope, shared costs, capacity and first-year cash stay separate", () => {
  const one = assess(starts, ["billing"]);
  assert.deepEqual([one.cash, one.fees, one.net, one.downside, one.capacity],
    [1400000, 1000000, 400000, -300000, 1200000]);
  const combined = assess({ ...starts, shared: "100.05" }, ["billing", "carrier"]);
  assert.equal(combined.net, 89995);
  assert.equal(combined.downside, -860005);
  assert.equal(assess({ ...starts, payroll: { cost: "", benefit: "" } }, ["billing"]).net, one.net);
  assert.match(assess(starts, ["carrier", "carrier"]).error, /once/);
  assert.match(assess(starts, []).error, /once/);
  assert.ok(assess({ ...starts, shared: "-1" }, ["billing"]).error);
  assert.ok(assess({ ...starts, billing: { cost: "10.111", benefit: "0" } }, ["billing"]).error);
  const even = assess({ ...starts, billing: { cost: "1.50", benefit: "1.50" } }, ["billing"]);
  assert.equal(even.net, 0);
  assert.equal(even.downside, -75);
});

test("Margins bands include setup once and require written terms outside the list", () => {
  const quote = count => assess({ ...starts, payroll: { cost: String(count), benefit: "0" } }, ["payroll"]);
  for (const [count, annual] of [[25, 23400], [40, 23400], [41, 33000], [60, 33000], [70, 33000],
    [71, 45000], [110, 45000], [111, 59400], [175, 59400], [176, 78000], [275, 78000]]) {
    assert.equal(quote(count).net, -(annual + 9500) * 100);
  }
  for (const count of ["", "2e2", 24, 71.5, 276]) assert.match(quote(count).error, /written pricing/);
});

test("meeting documents contain only the chosen scopes, booking route, sign-off and credit caveats", () => {
  const book = "/book?assessment=page.margins.pricing";
  const payroll = controllerMemo(starts, ["payroll"], book);
  assert.match(payroll, /\$42,500.00/);
  assert.match(payroll, /separate \$9,500 mispayment credit/);
  assert.match(payroll, /written quote/);
  assert.ok(payroll.includes(book));
  assert.doesNotMatch(payroll, /Carrier payables|Shipper billing/);
  assert.doesNotMatch(controllerMemo(starts, ["billing"], book), /payees|mispayment/);
  assert.equal(controllerMemo({ ...starts, hourly: "" }, ["billing"], book), undefined);
  assert.match(meetingAgenda("billing", book), /controller-report.csv/);
  assert.match(meetingAgenda("payroll", book), /payroll-key.csv/);
  assert.match(meetingAgenda("payroll", book), /public forms/);
});

test("all five public files match the fictional inputs and computed outputs", () => auditFiles());

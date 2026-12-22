import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { industries } from "../lib/industry-reading.ts";
import { scopes, schedule, approvalMemo, purchaseFile, pilotMeeting } from "../app/pilots/purchasing.ts";
import { planFor } from "../app/pilots/plan.ts";
import { buying } from "../app/pilots/buying.ts";

test("all 12 purchasing paths have current approval files and matching agendas", () => {
  assert.equal(industries.length, 12);
  const titles = new Set();
  for (const slug of industries) {
    const memo = readFileSync("public" + purchaseFile(slug), "utf8");
    const meeting = pilotMeeting("pilot." + slug);
    const plan = planFor(slug);
    assert.equal(memo, approvalMemo(slug));
    assert.ok(memo.includes(scopes[slug].sponsor) && memo.includes(plan.owner) && memo.includes(buying[slug].stop));
    assert.ok(memo.includes(plan.cases[1].decision) && memo.includes(meeting.href));
    assert.ok(schedule(slug).length === 4 && schedule(slug).every(([,body]) => memo.includes(body)));
    assert.equal(meeting.plan.prompt, plan.goal);
    assert.equal(meeting.workflow, plan.title);
    assert.ok(meeting.workflow.length <= 100);
    titles.add(meeting.plan.title);
  }
  assert.equal(titles.size, 12);
  for (const key of ["pilot.invalid","pilot.construction.more","__proto__",null,["pilot.energy"]]) {
    assert.equal(pilotMeeting(key),undefined);
  }
});

test("the two queries use literal examples and join on the documented keys", () => {
  const get = name => readFileSync("public/resources/freight-excel/" + name, "utf8");
  const billing = get("unbilled-loads.pq"), payments = get("commission-splits.pq");
  for (const text of [billing, payments]) {
    assert.match(text, /Table.NestedJoin/);
    assert.doesNotMatch(text,/Web\.Contents|File\.Contents|Excel\.CurrentWorkbook|Expression\.Evaluate/);
  }
  assert.match(billing,/Keys = \{"Load","Account"\}/);
  assert.ok(billing.includes("Signed611 = false") && billing.indexOf("[InvoiceMatches] > 0") < billing.indexOf("not [Signed]"));
  assert.match(payments,/Keys = \{"Load","Broker","Deal"\}/);
  assert.ok(payments.indexOf("Table.Group(Paid") < payments.indexOf("Table.NestedJoin"));
  assert.match(payments,/\[Due\]-\[PaidUSD\]/);
  assert.match(get("formulas.txt"),/SUMIFS\(Paid!/);
});

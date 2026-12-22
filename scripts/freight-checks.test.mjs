import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runCheck, loads, billDecision, readBack, orders } from "../app/guides/freight-checks.ts";
import { files } from "./freight-check-files.mjs";
import { reviewPlan, chosenAssessment, assessments } from "../app/book/review-plan.ts";
import { allPlans } from "../app/pilots/plan.ts";

const decisions = (key, change) => runCheck(key, change).map(r => r.decision);
const published = path => readFileSync(new URL("../public/resources/" + path, import.meta.url), "utf8");

test("signature status comes only from the public input fields", () => {
  const inputs = published("unbilled-loads-practice.csv").trim().split(/\r?\n/).slice(1).map(row => row.split(",").slice(0,9));
  assert.deepEqual(inputs.map(r => Number(r[0])), loads.map(r => r.id));
  for (const [i,r] of inputs.entries()) {
    const row = loads[i];
    assert.equal(row.signed, r[4] === "Signed");
    assert.equal(row.billed, r[3] !== "None");
    assert.equal(row.base, Number(r[5]));
    assert.equal(row.fee, Number(r[6]));
    assert.equal(row.split, r[8].includes("Split invoices allowed"));
  }
  assert.deepEqual(runCheck("signatures").filter(r => r.decision.startsWith("Request")).map(r => r.id), ["611"]);
  assert.ok(decisions("signatures",true).every(d => d === "Signed copy on file"));
});

test("bill date alone cannot release a draft, and a matched receipt changes only the eligible fee", () => {
  assert.deepEqual(decisions("billing"), ["Review $2400 base only","Reconcile existing invoice","Hold for receipt","Hold for signature"]);
  assert.equal(decisions("billing",true)[3],"Review $1950");
  assert.equal(billDecision({...loads[0], receipt:"matched"}), "Review $2600");
  assert.equal(billDecision({...loads[2], receipt:"matched", billed:true}), "Reconcile existing invoice");
});

test("two closed commission runs catch one possible repeat, preserve two shares and pay only the difference for review", () => {
  assert.deepEqual(decisions("commissions"), [
    "No prior match · $1150","Hold possible duplicate · $0","Review adjustment · $50",
    "Check shared load · $300","Check shared load · $400",
  ]);
  assert.equal(decisions("commissions",true)[1], "Review adjustment · $20");
});

test("only a matching, confirmed, approved order is verified and a missing record never instructs a retry", () => {
  assert.deepEqual(decisions("dispatch"),["Draft only","Hold for mismatch","Verified D45","Hold for duplicate review"]);
  assert.equal(decisions("dispatch",true)[2],"Look up the order before retrying");
  const c = orders[2];
  for (const change of [{approved:false},{confirmed:false}]) {
    assert.equal(readBack({...c,...change}),"Investigate unexpected save");
  }
  for (const field of ["ref","stop","order","pickup"]) {
    assert.equal(readBack({...c, rows:[{...c.rows[0], [field]:""}]}),"Hold for mismatch");
  }
});

test("the downloadable inputs and report reproduce both passes and isolate each change", () => {
  for (const [name, csv] of Object.entries(files)) assert.equal(published("freight-tests/"+name),csv);
  for (const key of ["signatures","billing","commissions","dispatch"]) {
    const rows = decisions(key);
    assert.equal(decisions(key,true).filter((d,i) => d!==rows[i]).length,1);
  }
  assert.equal(files["results.csv"].trim().split("\n").length, 18);
});

test("allowlisted assessments share the contextual dialog agenda, and unknown parameters supply no workflow", () => {
  for (const key of ["constructor","toString","__proto__","free text",undefined,["margins"]]) assert.equal(chosenAssessment(key), undefined);
  assert.equal(new Set(Object.keys(assessments).map(key => reviewPlan(chosenAssessment(key)).title)).size, 5);
  assert.equal(reviewPlan("Margins vs. TMS reports").title, "Review a pay run");
  assert.equal(reviewPlan("Proof of delivery collection").title, "Review a freight bill");
  assert.equal(reviewPlan("McLeod order entry").title, "Check a dispatch order");
  assert.equal(reviewPlan("AI agent ROI").title, "Review a pilot budget");
  assert.equal(reviewPlan().title,"Book a live demo");
  for (const plan of allPlans()) assert.notEqual(reviewPlan(plan.title).title,reviewPlan().title);
});

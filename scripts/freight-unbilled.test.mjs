import assert from "node:assert/strict";
import test from "node:test";
import { deliveredExample, ledgerExample, unbilledReport } from "../app/freight-review/unbilled.ts";

const base = "EAST,A,401,BASE,200.25,Y,SPLIT";
const posting = "EAST,A,401,BASE,INV1,POSTED,200.25";

test("reproduce the Excel example and find a supported fee on an invoiced load", () => {
  const result = unbilledReport(deliveredExample, ledgerExample);
  assert.equal(result.loads, 4);
  assert.equal(result.reviewAmount, 240000);
  assert.deepEqual(result.lines.map(r => r.status), [
    "Review for billing", "Check missing proof", "Already invoiced", "Hold for complete invoice", "Check missing proof", "Check missing proof",
  ]);
  const received = deliveredExample.replace("200,N,SPLIT", "200,Y,SPLIT");
  const posted = ledgerExample + "\nEAST,AC01,608,BASE,INV08,POSTED,2400";
  assert.equal(unbilledReport(received, posted).reviewAmount, 20000);
  const draft = posted + "\nEAST,AC01,608,LUMPER,D1,DRAFT,200";
  assert.equal(unbilledReport(received, draft).reviewAmount, 0);
});

test("isolate billing accounts and providers, keep tabs and leading zeros", () => {
  const delivered = [base, base.replace("EAST","WEST"), base.replace(",A,",",B,"), base.replace("401","0401")].join("\n");
  const r = unbilledReport(delivered.replaceAll(",","\t"),posting);
  assert.equal(r.loads, 4);
  assert.equal(r.reviewAmount, 60075);
  assert.equal(unbilledReport(base, "NONE").reviewAmount, 20025);
});

test("hold credits, partial bills, duplicates and pending charges", () => {
  for (const rows of [posting, posting.replace("POSTED","DRAFT"), posting.replace("200.25","10"),
    posting + "\n" + posting.replace("INV1","INV2"), posting + "\n" + posting.replace("INV1,POSTED","C1,CREDIT")]) {
    assert.equal(unbilledReport(base, rows).reviewAmount, 0);
  }
  const credit = unbilledReport(base, posting + "\nEAST,A,401,BASE,C1,CREDIT,200.25");
  assert.equal(credit.lines[0].net, 0);
  assert.equal(credit.lines[0].status, "Review credit");
});

test("reject ambiguous matches and incomplete rows without producing a total", () => {
  for (const pair of [[base,""], ["",posting], [base,posting.replace("401","410")],
    [base + "\n" + base,posting], [base,posting + "\n" + posting],
    [base, posting.replace("POSTED","VOID")], [base.replace("200.25","200.255"),posting],
    [base.replace(",A,",",=X,"),posting], [base + "\nEAST,A,401,LIFT,5,Y,FULL",posting],
    [base,posting.replace("200.25","-200.25")], [base,posting.repeat(5)],
    [Array(101).fill(base).join("\n"),"NONE"], [base,Array(251).fill(posting).join("\n")]]) {
    const r = unbilledReport(...pair);
    assert.ok(r.error);
    assert.equal(r.reviewAmount, undefined);
  }
});

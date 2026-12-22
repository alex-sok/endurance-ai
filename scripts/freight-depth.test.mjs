import assert from "node:assert/strict";
import test from "node:test";
import { bookHistory, bookDraft, reviewRuns, sampleDraft } from "../app/guides/commission-review.ts";
import { briefs, topics, studySourcesFor, topicFor } from "../app/freight-review/briefs.ts";
import { commissionCase, example } from "../app/freight-review/commission-case.ts";
import { compare, score } from "../app/freight-review/grading.ts";
import { trials } from "../app/freight-review/trials.ts";
import { fields, handoff, resolveShipment, startingFile } from "../app/freight-review/shipment.ts";
import { verifyFiles } from "./freight-decision-files.mjs";

test("same load identifier in separate provider books cannot net across clients", () => {
  const rows = reviewRuns(bookHistory, bookDraft, true).results;
  assert.deepEqual(rows.map(row => [row.book, row.prior, row.difference]), [
    ["EAST",48000,0], ["WEST",38000,2000], ["WEST",0,20000],
  ]);
  const changed = reviewRuns(bookHistory.replace("480","420"), bookDraft, true).results;
  assert.equal(changed[0].difference,6000);
  assert.deepEqual(changed.slice(1), rows.slice(1));
});

test("unknown books, malformed scopes, mixed formats and duplicated weeks require intervention", () => {
  assert.equal(reviewRuns(bookHistory, bookDraft.replace("EAST","OTHER"), true).results[0].difference, null);
  assert.ok(reviewRuns(bookHistory, sampleDraft, true).error);
  assert.ok(reviewRuns(bookHistory.replace("WEST,",""),bookDraft,true).error);
  assert.ok(reviewRuns(bookHistory+"\neast,W1,807,B1,A,480",bookDraft,true).error);
  assert.ok(reviewRuns(bookHistory,bookDraft).error);
});

test("published payee boundaries, setup and excluded credits", () => {
  for (const [lo,hi,annual] of [[25,40,23400],[41,70,33000],[71,110,45000],[111,175,59400],[176,275,78000]]) {
    for (const n of [lo,hi]) assert.equal(commissionCase({...example,payees:String(n)}).cost, (annual + 9500)*100);
  }
  for (const payees of ["24","276","", "1e2","60.5","-60"]) assert.ok(commissionCase({...example,payees}).issue);
});

test("threshold rounds up, added work costs money and unknown benefits stay separate", () => {
  assert.equal(commissionCase(example).net,-922000);
  assert.equal(commissionCase(example).threshold,20.44);
  assert.ok(commissionCase({...example,before:"32.43"}).net < 0);
  assert.ok(commissionCase({...example,before:"32.44"}).net > 0);
  assert.equal(commissionCase({...example,cash:"42500"}).threshold,0);
  assert.equal(commissionCase({...example,after:"29", extras:"100.05"}).net,-4468005);
  for (const change of [{hourly:"0"}, {before:""}, {extras:"-1"}, {cash:"0.001"}, {after:"10001"}]) {
    assert.ok(commissionCase({...example, ...change}).issue);
  }
});

test("every decision is keyed once and linked to its own evidence", () => {
  const all = topics.flatMap(topic => trials[topic]);
  assert.equal(new Set(all.map(row => row.id)).size,40);
  for (const topic of topics) {
    const {path} = briefs[topic];
    assert.equal(topicFor(path),topic);
    assert.equal(studySourcesFor(path).filter(url => url.startsWith("https:")).length,2);
    const rows = trials[topic];
    assert.equal(rows.length,8);
    assert.equal(score(rows,rows.map(r=>r.expected)).matched,8);
    assert.equal(score(rows,rows.map(r=>!r.expected)).matched,0);
    assert.throws(()=>score(rows,[]));
  }
  assert.equal(topicFor("/pricing"),undefined);
  verifyFiles();
});

test("one-signal rules can be reproduced from the visible cases alone", () => {
  for (const [index, key] of topics.entries()) {
    const rows = trials[key];
    const manual = rows.map(({record}) => {
      switch (key) {
        case "commissions": {
          const load = record.split(" / ")[1];
          return record.split(" order. ")[1].includes(" / " + load + " / ");
        }
        case "billing": return record.startsWith("Blank bill date.");
        case "invoices": {
          const ids = record.match(/^Bill (\S+)\. Earlier bill (\S+)\./);
          return Boolean(ids && ids[1] === ids[2]);
        }
        case "delivery": return record.includes("has 0 files");
        case "dispatch": return record.startsWith("Save acknowledged.");
      }
    });
    assert.deepEqual(manual,rows.map(r=>r.shortcut));
    const {matched,missed,extra} = compare(rows);
    assert.deepEqual([matched,missed,extra], [[4,0,4],[2,2,4],[3,4,1],[3,2,3],[3,1,4]][index]);
  }
});

test("64 shipment states separate supplements, payroll, duplicate holds and provider disclosure", () => {
  for (let flags = 0; flags < 64; flags++) {
    const state = Object.fromEntries(fields.map((key,i) => [key,Boolean(flags & (1<<i))]));
    const result = resolveShipment(state);
    assert.equal(result.commission, state.revised ? 124 : 150);
    assert.equal(result.difference,state.revised ? -26 : 0);
    assert.equal(result.draft, state.verified && state.signed ? (state.posted ? 0 : 3000) + (state.receipt ? 150 : 0) : 0);
    if (state.repeat) assert.match(result.payable,/Hold both/);
    assert.doesNotMatch(handoff(state),/\$|\b(?:2250|2380|124|150|750|620)\b/);
    assert.equal(handoff(state),handoff({...state, revised: !state.revised}));
  }
  assert.equal(resolveShipment(startingFile).draft,0);
});

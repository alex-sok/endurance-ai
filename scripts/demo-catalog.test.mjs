import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { apps } from "../public/assets/catalog.js";
import { glyphs } from "../public/assets/store-glyphs.js";
import { subtitle } from "../public/assets/store-subtitles.js";
import { listing, sampleButton, storefront } from "../public/assets/store-shelves.js";
import { screenshots } from "../public/assets/store-screens.js";
import { canonicalWorkflowId } from "../public/assets/workflow-consolidation.js";
import { workflowSamples } from "../public/assets/workflow-samples.js";
import { defaultParameters } from "../public/assets/workflow-result.js";
import { computeAllOutputs, selfTest } from "../public/assets/bov-ppm-logic.js";
import { generateBook as valuation } from "../public/assets/bov-book.js";
import { generateBook as memorandum } from "../public/assets/ppm-book.js";

test("industry shelves preserve workflow identities, individual artwork and working previews", () => {
  const sectors = Object.groupBy(apps, app => app.industry);
  assert.equal(Object.keys(sectors).length, 13);
  assert.equal(new Set(apps.map(a => a.id)).size, 192);
  assert.equal(new Set(apps.map(a => glyphs[a.id][1])).size, apps.length);
  for (const [industry, count, first] of [
    ["Real estate", 39, "re-bov-generator"], ["Logistics", 43, "lg-rfp-response"],
    ["Construction", 28, "cn-certified-payroll"], ["Auto dealerships", 27, "ad-warranty-rate"]
  ]) {
    assert.equal(sectors[industry].length, count);
    assert.equal(sectors[industry][0].id, first);
  }
  for (const app of apps) {
    assert.equal(canonicalWorkflowId(app.id), app.id);
    assert.ok(subtitle(app), app.id);
    const sample = workflowSamples[app.id];
    const card = listing(app, sample);
    const action = sampleButton(app, sample);
    assert.ok(card.includes(`data-sample="${app.id}"`), app.id);
    assert.ok(action.includes(`data-sample="${app.id}"`), app.id);
    const label = !sample ? "View sample" : sample.book ? "Generate sample" : "Try sample";
    assert.ok(action.endsWith(`>${label}</button>`), app.id);
    assert.doesNotMatch(card + action, /data-trial|free trial|30-day trial|trial started/i);
    assert.doesNotMatch(screenshots(app, sample), /undefined|NaN/, app.id);
    if (sample && !sample.book) assert.ok(sample.run(defaultParameters(sample)), app.id);
  }
});

test("catalog features and previews offer samples without trial activation", () => {
  const catalog = storefront("All apps", apps, id => workflowSamples[id]);
  assert.match(catalog, /data-sample="cn-addenda"/);
  const store = readFileSync(new URL("../public/assets/store.js", import.meta.url), "utf8");
  assert.doesNotMatch(catalog + store, /data-trial|startTrial|free trial|30-day trial|trial started/i);
  assert.match(store, /href="\/book"[^>]*>Book a walkthrough/);
  assert.match(store, /sample records. Your changes clear when you reload/);
});

test("the same addendum can require six sets or none depending on the takeoff", () => {
  const sample = workflowSamples["cn-addenda"];
  const example = apps.find(app => app.id === "cn-addenda").example;
  assert.match(example, /takeoff still says 42, price six more/);
  assert.match(example, /48, they’re already counted/);
  const original = sample.run({ takeoff: "42" });
  const current = sample.run(defaultParameters(sample));
  assert.deepEqual(original.rows.map(row => row[1]), [42, 48, 42, 6]);
  assert.match(original.summary, /Price six more sets/);
  assert.deepEqual(current.rows.map(row => row[1]), [42, 48, 48, 0]);
  assert.match(current.summary, /54 sets in the bid/);
});

test("reservations affect available stock and a matching rating still requires review", () => {
  const parts = workflowSamples.shortages;
  const unreserved = parts.run({ reserved: 0 });
  const planned = parts.run(defaultParameters(parts));
  assert.deepEqual(unreserved.rows.map(row => row[1]), [120, 92, 0, 92, 28]);
  assert.match(unreserved.summary, /All 92 housings are available.*needs 28 more/);
  assert.deepEqual(planned.rows.map(row => row[1]), [120, 92, 12, 80, 40]);
  assert.match(planned.summary, /80 of the 120 it needs, so the shortage has grown from 28 to 40/);
  assert.match(parts.run({ reserved: 20 }).summary, /72 of the 120 it needs, so the shortage has grown from 28 to 48/);
  const door = workflowSamples["drawing-review"];
  assert.deepEqual(door.run({ schedule: "Original" }).rows.slice(2).map(row => row[1]), ["Differs from spec", "Open"]);
  assert.deepEqual(door.run(defaultParameters(door)).rows.slice(2).map(row => row[1]), ["Matches spec", "Open"]);
});

test("saved model output agrees with the valuation and partnership checks", () => {
  const checks = selfTest();
  assert.equal(checks.length, 52);
  assert.deepEqual(checks.filter(({pass}) => !pass), []);
  const snapshot = new URL("../public/assets/bov-ppm-outputs.json", import.meta.url);
  assert.deepEqual(JSON.parse(readFileSync(snapshot, "utf8")), JSON.parse(JSON.stringify(computeAllOutputs())));
});

test("book links target actual sheets and each memorandum page carries the sample notice", async () => {
  const notice = "SAMPLE generated from demo data. Not an offer to sell, or a solicitation of an offer to buy, any security.";
  for (const [id, book, count] of [["re-bov-generator", valuation, 17], ["re-ppm-builder", memorandum, 38]]) {
    const {pages} = await book();
    assert.equal(pages.length, count);
    const preview = screenshots(apps.find(app => app.id === id), workflowSamples[id]);
    const links = [...preview.matchAll(/data-book-page="(\d+)"/g)].map(match => Number(match[1]));
    assert.equal(new Set(links).size, id === "re-ppm-builder" ? 9 : 6);
    for (const page of links) assert.ok(pages[page-1]?.html, id);
    for (const {title,html} of pages) {
      assert.doesNotMatch(html, /undefined|NaN/, title);
      if (id === "re-ppm-builder") assert.ok(html.slice(html.indexOf("<footer")).includes(notice), title);
    }
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { apps } from "../public/assets/catalog.js";
import { glyphs } from "../public/assets/store-glyphs.js";
import { subtitle } from "../public/assets/store-subtitles.js";
import { listing } from "../public/assets/store-shelves.js";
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
    const card = listing(app, false);
    assert.match(card, /Free 30-day trial/);
    assert.match(card, /Start free trial for/);
    const sample = workflowSamples[app.id];
    assert.doesNotMatch(screenshots(app, sample), /undefined|NaN/, app.id);
    if (sample && !sample.book) assert.ok(sample.run(defaultParameters(sample)), app.id);
  }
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

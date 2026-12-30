import assert from "node:assert/strict";
import { test } from "node:test";
import { industries, reading, industryFor } from "../lib/industry-reading.ts";
import { toolNames } from "../lib/operations-tools.ts";
import { financeIndex } from "../lib/finance-guides.ts";
import { walkthroughs } from "../lib/walkthroughs.ts";
import { allPlans } from "../app/pilots/plan.ts";
import { examples } from "../app/pilots/examples.ts";
import { releaseDates } from "../lib/release-history.ts";
import { publicPages } from "../lib/seo.ts";

test("all industry pilots have a unique calculator and cover the finance guides and walkthroughs", () => {
  const entries = Object.values(reading);
  assert.equal(industries.length, 12);
  assert.deepEqual(entries.map(r => r.tool).sort(), [...toolNames].sort());
  assert.deepEqual(new Set(entries.map(r => r.finance)), new Set(Object.keys(financeIndex)));
  assert.deepEqual(new Set(entries.map(r => r.walkthrough).filter(Boolean)), new Set(Object.keys(walkthroughs)));
  for (const slug of industries) {
    assert.equal(industryFor(reading[slug].tool), slug);
    assert.ok(publicPages["/pilots/" + slug]);
  }
});

test("all 48 fictional answers agree with the live calculator formulas, including missing records", () => {
  for (const plan of allPlans()) {
    const rows = examples[reading[plan.slug].tool].rows;
    assert.equal(new Set(plan.cases.map(c => c.id)).size, 4, plan.slug);
    assert.equal(plan.checks.length, 6);
    assert.deepEqual(rows.map(row => row[2] === null ? null : Math.sign(row[2])), [0, 1, -1, null], plan.slug);
    for (const row of plan.cases) {
      assert.equal(row.values.length, plan.fields.length, row.id);
      assert.equal(row.values.includes(null), row.decision === "Hold for missing evidence");
      assert.ok(row.action && row.decision);
    }
  }
});

test("release history preserves publication dates and never dates a new staging route automatically", () => {
  assert.equal(releaseDates("/margins/proof").published, "2026-09-03");
  assert.equal(releaseDates("/brain-os/use-cases").published, "2026-09-26");
  assert.equal(releaseDates("/brain-os/technical").published, "2026-09-26");
  assert.equal(releaseDates("/tools/construction-wip").published, "2026-12-17");
  assert.equal(releaseDates("/tools/ai-agent-roi").published, "2026-12-17");
  for (const path of ["/use-cases", "/compatibility", "/compare", "/workflows", "/integrations",
    "/use-cases/hospitality", "/use-cases/hospitality/workflows/delivery-payout-checks",
    "/use-cases/legal-services/integrations/matter-budget-tracking", "/use-cases/wealth-management/compare/advisory-fee-exceptions"]) {
    const { published, modified } = releaseDates(path);
    assert.equal(published, "2026-12-17", path);
    assert.ok(modified >= "2026-12-21", path);
  }
  for (const path of ["/pilots", ...industries.map(slug => "/pilots/" + slug)]) {
    const modified = path === "/pilots/freight-brokerage" ? "2026-12-30" : "2026-12-21";
    assert.deepEqual(releaseDates(path), { published: "2026-12-17", modified }, path);
  }
  assert.equal(releaseDates("/pilots/future"), undefined);
  assert.equal(releaseDates("/logistics/new/"), undefined);
  assert.equal(releaseDates("/use-cases/construction/compare/new-test"), undefined);
});

test("the freight pricing release preserves earlier publication dates", () => {
  for (const path of ["/margins", "/margins/pricing", "/margins/proof", "/compare/margins-vs-tms",
    "/workflows/commission-reconciliation", "/guides/unbilled-loads", "/research/freight-operations",
    "/pilots/freight-brokerage", "/integrations/mcleod"]) {
    const published = path === "/margins/proof" ? "2026-09-03" : "2026-12-17";
    assert.deepEqual(releaseDates(path), { published, modified: "2026-12-30" }, path);
  }
});

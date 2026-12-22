import assert from "node:assert/strict";
import test from "node:test";
import { guideIndustries, sections, sectors } from "../lib/industry-pages.ts";
import { industries } from "../lib/booking-intake.ts";
import { industryMeeting, meetingForKey } from "../app/book/industry-meetings.ts";
import { reviewPlan } from "../app/book/review-plan.ts";

test("visitors can select every industry in the guides when booking", () => {
  for (const { name } of guideIndustries) assert.ok(industries.includes(name), name);
});

test("165 guide routes preserve the same agenda on a direct visit", () => {
  const seen = new Set();
  for (const sector of sectors) for (const topic of sector.topics) for (const section of sections) {
    const focus = industryMeeting(sector, section, topic);
    const url = new URL(focus.href, "https://endurancelabs.ai");
    assert.equal(url.pathname, "/book");
    assert.deepEqual(meetingForKey(url.searchParams.get("assessment")), focus);
    assert.ok(focus.workflow.includes(sector.name) && focus.workflow.includes(topic.title));
    assert.ok(focus.workflow.length <= 100);
    assert.equal(focus.plan.prompt, section === "workflows" ? topic.question : section === "integrations" ? topic.matchQuestion : topic.compareQuestion);
    assert.equal(focus.plan.steps.length, 3);
    assert.ok(focus.plan.steps.every(s => s && !s.includes("undefined")));
    assert.ok(focus.plan.steps.some(s => s.includes(topic.metric)));
    assert.ok(!seen.has(focus.href));
    seen.add(focus.href);
  }
  assert.equal(seen.size, 165);
});
test("menu item margins never become a payroll review", () => {
  for (const section of sections) {
    const focus = meetingForKey("hospitality." + section + ".menu-item-margins");
    assert.match(focus.plan.title, /menu item margins/);
    assert.doesNotMatch(JSON.stringify(focus.plan), /pay run|payee|broker|statement split/i);
    assert.notEqual(reviewPlan(focus.workflow).title, "Review a pay run");
  }
  assert.equal(reviewPlan("Margins").title, "Review a pay run");
});
test("assessment keys cannot supply arbitrary meeting content or cross industries", () => {
  for (const key of [undefined, [], {}, "__proto__", "hospitality.workflows.wip-schedules",
    "construction.workflows.wip-schedules.more", "construction.invalid.wip-schedules", "a".repeat(200)]) {
    assert.equal(meetingForKey(key), undefined);
  }
});

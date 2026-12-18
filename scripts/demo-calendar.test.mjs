import assert from "node:assert/strict";
import { test } from "node:test";
import { calendarLabel, clock, dayGroups, zoneLabel } from "../app/book/dates.ts";

test("the same slot can fall in different years across time zones", () => {
  const starts = [Date.parse("2027-01-01T00:30:00Z"), Date.parse("2027-01-01T08:00:00Z")];
  const local = dayGroups(starts, "America/Los_Angeles").days;
  assert.deepEqual([...local.keys()], ["2026-12-31", "2027-01-01"]);
  assert.deepEqual(dayGroups(starts, "Asia/Tokyo").days.get("2027-01-01"), starts);
  assert.equal(calendarLabel("2026-12-31", { weekday: "long" }), "Thursday");
});

test("clock format changes preserve midnight and the slot's daylight saving offset", () => {
  const zone = "America/Los_Angeles";
  const winter = Date.parse("2027-01-01T08:00:00Z");
  const summer = Date.parse("2027-07-01T07:00:00Z");
  assert.match(clock(zone, true).format(winter), /^12:00\sAM$/);
  assert.equal(clock(zone, false).format(winter), "00:00");
  assert.match(zoneLabel(zone, winter), /UTC-08:00/);
  assert.match(zoneLabel(zone, summer), /UTC-07:00/);
});

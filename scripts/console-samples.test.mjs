import assert from "node:assert/strict";
import { test } from "node:test";
import { LOAD_LANES } from "../components/landing/bpos-panels.ts";
import { BPOS_TABS } from "../components/landing/bpos-tabs.ts";
import { BPOS_FEATURES, BPOS_VIEWS } from "../components/landing/bpos-views.ts";

test("the load board, map and settlement tables use consistent sample identifiers", () => {
  const loads = BPOS_VIEWS.logistics.grid.rows;
  const lanes = new Map(LOAD_LANES.map(lane => [lane.id, lane]));
  assert.equal(lanes.size, loads.length);
  for (const [id, route, carrier] of loads) {
    assert.match(id, /^LOAD-\d{4}$/);
    assert.match(carrier, /^Carrier [A-Z]$/);
    const lane = lanes.get(id);
    assert.ok(lane, id);
    assert.equal(route, `${lane.from[2]} → ${lane.to[2]}`);
    assert.equal(lane.meta.split(" · ")[0], carrier);
  }
  const matches = BPOS_TABS["logistics.Reconciliation"].grid.rows;
  assert.deepEqual(matches.map(row => row[0]).sort(), [...lanes.keys()].sort());
  for (const row of BPOS_TABS["logistics.Billing"].grid.rows) assert.match(row[2], /^LOAD-\d{4}$/);
});

test("the carrier audit and the rate variance example refer to the same sample invoice", () => {
  const rows = BPOS_TABS["logistics.Carrier audit"].grid.rows;
  for (const [id] of rows) assert.match(id, /^INV-\d{4}$/);
  const [id, carrier, , billed] = rows.find(row => row[0] === "INV-0001");
  const audit = BPOS_FEATURES["logistics.Carrier audit"];
  assert.equal(audit.inputs[0][1], `${carrier} · ${id} · ${billed}`);
  assert.equal(audit.inputs[2][1], "Detention $116 · lumper $84");
});

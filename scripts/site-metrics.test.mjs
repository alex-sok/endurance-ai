import assert from "node:assert/strict";
import test from "node:test";

test("analytics only loads with consent on public production pages, and strips URL details", async () => {
  process.env.NEXT_PUBLIC_SEARCH_PATHS = "/|/book";
  const { recordPublicView, recordPublicAction } = await import("../lib/site-metrics.ts");
  const scripts = [];
  const origin = "https://endurancelabs.ai";
  globalThis.window = {};
  globalThis.document = {
    cookie: "", referrer: "", createElement: () => ({dataset:{}}),
    head: {querySelector: () => null, appendChild: script => scripts.push(script)},
  };
  globalThis.location = new URL(origin + "/book?name=private#meeting");
  recordPublicView();
  recordPublicAction("demo-open");
  document.cookie = "endurance_analytics=yes";
  for (const url of [origin+"/admin",origin+"/mission/acme","https://test.endurancelabs.ai/"]) {
    globalThis.location = new URL(url);
    recordPublicView();
  }
  globalThis.location = new URL(origin + "/book?name=private#meeting");
  document.referrer = "https://outside.example/path?email=private";
  recordPublicView();
  document.referrer = "https://www.google.com/";
  navigator.globalPrivacyControl = true;
  recordPublicView();
  navigator.globalPrivacyControl = false;
  navigator.doNotTrack = "1";
  recordPublicView();
  assert.equal(scripts.length,0);
  navigator.doNotTrack = "0";
  recordPublicView();
  recordPublicView();
  recordPublicAction("demo-open");
  recordPublicAction("demo-open");
  recordPublicAction("demo-use");
  recordPublicAction("booking-confirmed");
  recordPublicAction("other");
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].dataset.disableAutoTrack, "1");
  const [[,before], [,view], ...events] = window.vaq;
  assert.equal(view.path, "/book");
  assert.deepEqual(events.map(([,e]) => e.name),["demo-open","demo-use","booking-confirmed"]);
  assert.equal(before({type:"pageview",url:location.href}).url, origin + "/book");
  assert.doesNotMatch(JSON.stringify(window.vaq), /private|meeting/);
  document.cookie = "";
  assert.equal(before({type:"event",url:location.href}), null);
});

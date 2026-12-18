// node --test scripts/search-referral.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { publicPages } from "../lib/seo.ts";

// Standalone Node tests do not load Next's build-time definitions.
process.env.NEXT_PUBLIC_SEARCH_PATHS = Object.keys(publicPages).join("|");
const { rememberSearchEntry, searchEntry, searchSignal, rememberActivity, clearActivities } = await import("../lib/search-referral.ts");

const origin = "https://endurancelabs.ai";
const storage = new Map();
globalThis.sessionStorage = {
  getItem: (key) => storage.get(key),
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};

function visit(path, referrer = "") {
  globalThis.document = { referrer };
  globalThis.location = new URL(path, origin);
  rememberSearchEntry();
  return searchEntry();
}

test("pilot activity follows the original referral without renewing it or entering the CRM", t => {
  const clock = t.mock.method(Date, "now", () => 5000);
  const entry = visit("/pilots/construction", "https://chatgpt.com/");
  clock.mock.mockImplementation(() => 5000 + 29 * 60000);
  rememberActivity("pilot");
  assert.deepEqual(visit("/book", origin + "/pilots/construction"), entry);
  assert.deepEqual(searchSignal(), {engine:"ChatGPT", tagged:false, prior:["pilot"]});
  assert.deepEqual(searchEntry(), {engine:"ChatGPT", landing:"/pilots/construction"});
  clearActivities();
  assert.deepEqual(searchSignal().prior, []);
  rememberActivity("pilot");
  clock.mock.mockImplementation(() => 5000 + 30 * 60000);
  assert.equal(searchSignal(), undefined);
  visit("/pilots", "https://www.bing.com/");
  assert.deepEqual(searchSignal().prior, []);
  rememberActivity("pilot");
  visit("/book?utm_medium=cpc", origin + "/pilots");
  assert.equal(searchSignal(), undefined);
  rememberActivity("pilot");
  assert.equal(searchSignal(), undefined);
});

test("cost and citation flags expire together and never reach the inquiry", t => {
  const clock = t.mock.method(Date, "now", () => 100);
  const entry = visit("/use-cases/construction/compare/wip-schedules", "https://chatgpt.com/");
  assert.ok(entry);
  for (const action of ["citation", "roi", "scenario", "125.40", "roi"]) rememberActivity(action);
  assert.deepEqual(searchSignal().prior, ["roi", "scenario", "citation"]);
  assert.doesNotMatch([...storage.values()].join(""), /125\.40/);
  assert.deepEqual(visit("/book", origin + entry.landing), entry);
  clearActivities();
  assert.deepEqual(searchSignal().prior, []);
  clock.mock.mockImplementation(() => 100 + 29 * 60000);
  rememberActivity("roi");
  clock.mock.mockImplementation(() => 100 + 30 * 60000);
  assert.equal(searchSignal(), undefined);
});

test("only the engine and landing path follow a search visitor to the inquiry", () => {
  const entry = { engine: "Google", landing: "/use-cases/freight-brokerage" };
  assert.deepEqual(visit(entry.landing + "/?utm_medium=organic&note=private#example",
    "https://www.google.com/search?q=private"), entry);
  assert.doesNotMatch([...storage.values()].join(""), /private|example|utm_medium/);
  assert.deepEqual(visit("/demos", origin + entry.landing), entry);
  assert.deepEqual(visit("/pricing", origin + "/demos"), entry);
  assert.equal(visit("/about", "https://www.google.com.example.org/"), undefined);
  assert.deepEqual(visit("/", "https://bing.com/"), { engine: "Bing", landing: "/" });
  assert.equal(visit("/"), undefined);
});

test("all public landing paths survive a referral without retaining query data", () => {
  for (const landing of Object.keys(publicPages)) {
    assert.deepEqual(visit(landing + "?example=private", "https://www.google.com/"), { engine: "Google", landing });
  }
  assert.equal(visit("/use-cases/construction/unlisted", "https://www.google.com/"), undefined);
});

test("paid tags and new campaigns clear search attribution", () => {
  for (const tag of ["gclid=x", "wbraid=x", "msclkid=x", "utm_medium=cpc", "utm_medium=email"]) {
    visit("/", "https://www.google.com/");
    assert.equal(visit("/pricing?" + tag, "https://www.google.com/"), undefined);
  }
});

test("old, corrupt or unavailable storage cannot interfere with the form", (t) => {
  visit("/brain", "https://duckduckgo.com/");
  const start = Date.now();
  t.mock.method(Date, "now", () => start + 31 * 60_000);
  assert.equal(searchEntry(), undefined);
  const corrupt = t.mock.method(sessionStorage, "getItem", () => "{broken");
  assert.equal(searchEntry(), undefined);
  corrupt.mock.restore();
  const denied = () => { throw new Error("Storage disabled"); };
  t.mock.method(sessionStorage, "removeItem", denied);
  t.mock.method(sessionStorage, "getItem", denied);
  assert.equal(visit("/pricing", "https://www.google.com/"), undefined);
});

test("AI sources survive a second page without storing the original question or campaign", () => {
  for (const [host, engine] of [
    ["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"], ["www.perplexity.ai", "Perplexity"],
    ["claude.ai", "Claude"], ["gemini.google.com", "Gemini"], ["copilot.microsoft.com", "Copilot"],
    ["grok.com", "Grok"],
  ]) {
    const entry = { engine, landing: "/brain-os/technical" };
    assert.deepEqual(visit(entry.landing + "/?session=private", "https://" + host + "/q/private"), entry);
    assert.deepEqual(visit("/book", origin + entry.landing), entry);
    assert.doesNotMatch([...storage.values()].join(""), /private|session|https:/);
  }
});

test("source-only AI links are limited to known domains and public landing pages", () => {
  const url = "/pricing?utm_source=chatgpt.com";
  assert.deepEqual(visit(url), { engine: "ChatGPT", landing: "/pricing" });
  assert.equal(visit(url, "https://news.example.org/"), undefined);
  assert.equal(visit(url, "https://www.google.com/"), undefined);
  assert.equal(visit("/book", "https://chatgpt.com.example.org/"), undefined);
  assert.equal(visit("/mission/client", "https://claude.ai/"), undefined);
  assert.equal(visit("/book?utm_source=example.org"), undefined);
  assert.equal(visit("/book?utm_source=google.com"), undefined);
  for (const tag of ["utm_source=other", "utm_medium=cpc", "UTM_MEDIUM=paid", "gclid=x", "fbclid=x"]) {
    assert.equal(visit(url + "&" + tag), undefined);
  }
});

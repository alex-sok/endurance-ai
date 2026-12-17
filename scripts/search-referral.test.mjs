// node --test scripts/search-referral.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { rememberSearchEntry, searchEntry } from "../lib/search-referral.ts";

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
  t.mock.method(sessionStorage, "getItem", () => "{broken");
  assert.equal(searchEntry(), undefined);
  const denied = () => { throw new Error("Storage disabled"); };
  t.mock.method(sessionStorage, "removeItem", denied);
  t.mock.method(sessionStorage, "getItem", denied);
  assert.equal(visit("/pricing", "https://www.google.com/"), undefined);
});

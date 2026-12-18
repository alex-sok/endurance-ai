import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { actions, attributedAction, eventPath, parseEvent, sources } from "../lib/discovery-events.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/lib/")) {
      return { url: new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
});
const { POST } = await import("../app/api/site/discovery/[source]/[action]/route.ts");

const origin = "https://test.endurancelabs.ai";
const cookie = "other=ok; endurance_analytics=yes";
const good = eventPath("ChatGPT", "calculator");
async function status(path = good, headers = {}, body) {
  return (await POST(new Request(origin + path, { method:"POST", headers:{origin,cookie,...headers},body }))).status;
}

test("discovery counts use known actions and separate source tags", async () => {
  for (const engine of sources.values()) for (const action of actions) {
    const route = eventPath(engine, action);
    assert.deepEqual(parseEvent(route), {engine, action, tagged:false});
    assert.equal(await status(route), 204);
  }
  assert.equal(await status(good, {}, ""), 204);
  assert.deepEqual(parseEvent(eventPath("Claude","demo-use",true)), {engine:"Claude",action:"demo-use",tagged:true});
  assert.equal(eventPath("example.org","demo-open"), undefined);
  assert.equal(eventPath("Bing","unknown"), undefined);
});

test("overlapping activities yield exactly one allowlisted route per booking step", async () => {
  assert.equal(new Set(actions).size, actions.length);
  for (const step of ["booking-start", "booking-confirmed"]) {
    const combined = attributedAction(step, ["scenario", "citation", "pilot", "roi", "roi"]);
    assert.equal(combined, "pilot-roi-scenario-citation-" + step);
    assert.equal(await status(eventPath("Claude", combined, true)), 204);
    assert.equal(attributedAction(step, []), step);
    assert.equal(eventPath("Claude", "roi-pilot-" + step), undefined);
    assert.equal(eventPath("Claude", "roi-900-" + step), undefined);
  }
  for (const action of ["comparison-complete", "scenario-change", "citation-copy"]) {
    assert.equal(attributedAction(action, ["pilot"]), action);
    assert.equal(await status(eventPath("Bing", action), {}, "1"), 400);
  }
});

test("discovery rejects opt-out, cross-origin, query, free text and data-bearing requests", async () => {
  for (const headers of [{cookie:""}, {cookie:"endurance_analytics=no"}, {cookie:"xendurance_analytics=yes"},
      {dnt:"1"}, {"sec-gpc":"1"}, {origin:"https://example.org"}, {"sec-fetch-site":"cross-site"}]) {
    assert.equal(await status(good,headers), 403);
  }
  for (const suffix of ["?test=1", "/extra", "-unrecognized"]) assert.equal(await status(good+suffix), 400);
  assert.equal(await status(good,{},"private"), 400);
  assert.equal(await status(good.replace("chatgpt","unknown")), 400);
});

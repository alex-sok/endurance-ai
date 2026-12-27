import assert from "node:assert/strict";
import { test } from "node:test";
import { publicPages } from "../lib/seo.ts";
import {
  assertCanonicalOrganization,
  brainOS,
  BRAIN_OS_ID,
  ORGANIZATION_ID,
  organization,
  productPage,
  siteGraph,
  typedNodes,
  webPage,
} from "../lib/site-schema.ts";

test("the shared Organization node keeps a single @id, LinkedIn sameAs and live copy", () => {
  assert.equal(organization["@id"], ORGANIZATION_ID);
  assert.equal(organization.name, "Endurance AI Labs");
  assert.equal(organization.url, "https://endurancelabs.ai/");
  assert.equal(organization.logo, "https://endurancelabs.ai/favicon/icon-512.png");
  assert.deepEqual(organization.sameAs, ["https://www.linkedin.com/company/endurance-ai-labs"]);
  assert.equal(organization.description, publicPages["/"].description);
});

test("brainOS is a SoftwareApplication whose description matches live /brain-os copy", () => {
  assert.equal(brainOS["@type"], "SoftwareApplication");
  assert.equal(brainOS["@id"], BRAIN_OS_ID);
  assert.equal(brainOS.name, "brainOS");
  assert.equal(brainOS.applicationCategory, "BusinessApplication");
  assert.equal(brainOS.operatingSystem, "Web");
  assert.equal(brainOS.url, "https://endurancelabs.ai/brain-os");
  assert.deepEqual(brainOS.publisher, { "@id": ORGANIZATION_ID });
  assert.equal(brainOS.description, publicPages["/brain-os"].description);
  assert.equal("offers" in brainOS, false);
  assert.equal("aggregateRating" in brainOS, false);
  assert.equal("review" in brainOS, false);
});

test("siteGraph emits one Organization and product pages only reference it by @id", () => {
  const graph = siteGraph(brainOS, productPage("/brain-os", "/"), webPage("/demos"));
  assertCanonicalOrganization(graph);
  assert.equal(typedNodes(graph, "Organization").length, 1);
  assert.equal(typedNodes(graph, "SoftwareApplication").length, 1);
  assert.deepEqual(productPage("/brain-os", "/").publisher, { "@id": ORGANIZATION_ID });
  assert.equal(productPage("/brain-os", "/").about["@id"], BRAIN_OS_ID);
});

test("a page without the shared Organization @id fails", () => {
  assert.throws(() => assertCanonicalOrganization([webPage("/values")]), /missing shared Organization @id/);
});

test("a page with a duplicate Organization fails", () => {
  const graph = siteGraph(productPage("/pricing", "/"), { "@type": "Organization", name: "Endurance" });
  assert.throws(() => assertCanonicalOrganization(graph), /duplicate Organization/);
});

test("JSON-LD strings do not invent customers, prices or industrial-group claims", () => {
  const text = JSON.stringify(siteGraph(organization, brainOS, productPage("/", "/")));
  assert.match(text, /brainOS/);
  assert.doesNotMatch(text, /\b(RJS|Nova|Yates|Yatrix)\b/i);
  assert.doesNotMatch(text, /industrial groups?/i);
  assert.doesNotMatch(text, /"offers"/);
  assert.doesNotMatch(text, /aggregateRating/);
});

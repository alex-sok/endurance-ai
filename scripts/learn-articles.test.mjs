import { test } from "node:test";
import assert from "node:assert/strict";
import { LEARN_ARTICLES, LEARN_INDEX_LINE, learnCitations, learnPath } from "../lib/learn-articles.ts";
import { publicPages } from "../lib/seo.ts";

const locked = [
  ["what-is-ai", "You already have AI. The question is where it sits."],
  ["what-happens-to-my-data", "If you cannot show the source, you do not have AI."],
  ["build-vs-buy", "Buy the system that settles commissions, not a chat window."],
  ["what-ai-can-and-cannot-do", "ChatGPT can draft the email. It cannot move the money."],
  ["what-plugs-into-your-tms", "Plug commissions into the TMS you already run. Do not replace it"],
];

test("Learn recovers the five PR #28 essays with locked headlines", () => {
  assert.equal(LEARN_ARTICLES.length, 5);
  assert.deepEqual(LEARN_ARTICLES.map((article) => [article.slug, article.hed]), locked);
  assert.equal(LEARN_INDEX_LINE, locked[0][1]);
  const commissions = LEARN_ARTICLES.find((article) => article.slug === "build-vs-buy");
  assert.equal(commissions.dek, "Freight brokers already have a calculator. ChatGPT is not commissions software.");
  assert.match(commissions.htmlTitle, /· Freight brokers/);
  assert.equal(publicPages["/learn/build-vs-buy"].title, commissions.htmlTitle);
});

test("each Learn page is in the public inventory with unique titles and on-site citations", () => {
  const titles = new Set();
  const descriptions = new Set();
  assert.ok(publicPages["/learn"]);
  for (const article of LEARN_ARTICLES) {
    const path = learnPath(article);
    const page = publicPages[path];
    assert.equal(page.type, "article");
    assert.ok(page.title && !titles.has(page.title), path);
    assert.ok(page.description && !descriptions.has(page.description), path);
    titles.add(page.title);
    descriptions.add(page.description);
    const citations = learnCitations(article);
    assert.ok(citations.length >= 2, path);
    assert.ok(citations.every((href) => href.startsWith("/") && publicPages[href]), path);
  }
  assert.notEqual(publicPages["/learn"].title, [...titles][0]);
  assert.ok(!titles.has(publicPages["/learn"].title));
});

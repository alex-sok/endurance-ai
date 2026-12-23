import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { stat } from "node:fs/promises";
import { directoryImage, directoryWidths } from "../lib/directory-images.ts";
import { showcases } from "../app/industry-resources/showcases.ts";
import { heroArtwork, heroScenes, initialShowcase, updateShowcase } from "../app/landing/hero-scenes.ts";
import { examples } from "../app/landing/industry-examples.ts";
import { sectors, sections, guideIndustries, featuredIndustries, industryPages, hubPath, topicPath } from "../lib/industry-pages.ts";
import { apps } from "../public/assets/catalog.js";
import { policies } from "../public/assets/workflow-review-policies.js";

test("industry directories list every guide under one public URL", () => {
  const expected = [];
  const topics = new Set();
  for (const sector of sectors) {
    expected.push(hubPath(sector));
    assert.equal(sector.topics.length, 5, sector.name);
    for (const topic of sector.topics) {
      assert.ok(!topics.has(topic.slug), topic.slug);
      topics.add(topic.slug);
      for (const section of sections) {
        const path = topicPath(sector, section, topic);
        assert.equal(industryPages[path].type, "article", path);
        expected.push(path);
      }
    }
  }
  assert.deepEqual(Object.keys(industryPages).sort(), expected.sort());
  for (const field of ["title", "description"]) {
    assert.equal(new Set(Object.values(industryPages).map(page => page[field])).size, expected.length, field);
  }
});

test("the full directory preserves the featured order and covers every industry exactly once", () => {
  const slugs = guideIndustries.map(({ slug }) => slug);
  assert.deepEqual(slugs.slice(0, featuredIndustries.length), featuredIndustries.map(item => item.slug));
  assert.deepEqual(slugs.sort(), ["freight-brokerage", ...sectors.map(s => s.slug)].sort());
  for (const { slug, href } of guideIndustries) assert.equal(href, "/use-cases/" + slug);
});

test("each task has distinct questions, a decision test and a relevant next task in the same industry", async () => {
  const questions = new Set();
  const summaries = new Set();
  for (const sector of sectors) {
    const { guides } = await import(`../app/industry-resources/content/${sector.slug}.ts`);
    const linked = new Set();
    for (const topic of sector.topics) {
      const { recommendation, related } = guides[topic.slug];
      const next = sector.topics.find(item => item.slug === related.slug);
      assert.ok(next && next !== topic && related.reason.trim(), topic.slug);
      linked.add(next.slug);
      for (const text of [topic.example, recommendation, related.reason]) {
        assert.ok(text.trim() && !summaries.has(text), topic.slug);
        summaries.add(text);
      }
      const prompts = { workflows: topic.question, integrations: topic.matchQuestion, compare: topic.compareQuestion };
      for (const section of sections) {
        const path = topicPath(sector, section, topic);
        const prompt = prompts[section];
        assert.ok(prompt.endsWith("?") && !questions.has(prompt), path);
        questions.add(prompt);
        assert.ok(industryPages[path].description.startsWith(prompt), path);
        assert.ok(industryPages[topicPath(sector, section, next)], path);
      }
    }
    assert.equal(linked.size, sector.topics.length, sector.slug);
  }
});

test("each industry features a working example from its own guides and distinct artwork", async () => {
  const images = new Set();
  for (const sector of sectors) {
    const { topic, sample, modelWidth } = showcases[sector.slug];
    assert.ok(sector.topics.some(item => item.slug === topic), topic);
    assert.notEqual(sample.original.result, sample.revised.result, topic);
    const { image } = industryPages[hubPath(sector)];
    assert.ok(!images.has(image.url), sector.slug);
    images.add(image.url);
    const scene = await sharp("public" + image.url).metadata();
    assert.deepEqual([scene.width, scene.height], [image.width, image.height], sector.slug);
    const model = await sharp("public/assets/industry/" + sector.slug + "-model.webp").metadata();
    assert.deepEqual([model.width, model.height], [modelWidth, modelWidth], sector.slug);
  }
});

test("homepage scenes preserve pin alignment and open the matching workflow", async () => {
  for (const { id, href, app } of heroScenes) {
    const source = "public" + heroArtwork(id);
    const pictures = [
      [source + ".webp", 1774],
      [source + "-compact.webp", 1200],
      [`public/assets/home/${id}-thumb.webp`, 256],
    ];
    for (const [file, width] of pictures) {
      const image = await sharp(file).metadata();
      assert.deepEqual([image.width, image.height], [width, width / 2], file);
    }
    if (id === "port") {
      assert.equal(href, "#how-it-works");
      continue;
    }
    const clip = await stat(source + ".mp4");
    assert.ok(clip.isFile() && clip.size > 0, id);
    assert.equal(industryPages[href]?.type, "article", href);
    const [, , sector, , topic] = href.split("/");
    const { guides } = await import(`../app/industry-resources/content/${sector}.ts`);
    assert.equal(app, guides[topic].app, id);
  }
});

test("the five industry walkthroughs retain distinct prompts and actions", () => {
  assert.deepEqual(heroScenes.map(scene => scene.id), ["construction", "real-estate", "manufacturing", "dealerships", "port"]);
  for (const field of ["question", "action"]) {
    const messages = heroScenes.map(scene => scene[field].trim());
    assert.ok(messages.every(Boolean), field);
    assert.equal(new Set(messages).size, heroScenes.length, field);
  }
  for (const { id } of heroScenes) assert.match(examples[id].title, /\?$/, id);
});

test("the unloading receipt changes a draft and leaves billing review open", () => {
  const freight = examples.port;
  assert.match(freight.report.label, /draft/i);
  assert.equal(freight.status[1], "Needs review");
  assert.deepEqual(freight.result.rows.find(([name]) => name === "Draft total"), ["Draft total", "$2,400", "$2,600"]);
  assert.match(freight.resolved[0], /draft.*\$2,600/i);
  assert.match(freight.resolved[1], /customer agreement.*already been charged/);
  assert.doesNotMatch(JSON.stringify(freight), /ready to bill/i);
});

test("each homepage industry has a corresponding record, proof, and review outcome", () => {
  const cases = {
    construction: ["CO-34", 20000, 54000, "$34,000", "cn-change-orders"],
    "real-estate": ["Cedar Row", 2, 3, "Received", "re-diligence"],
    manufacturing: ["PO 92", 480, 500, "0 castings", "supplier-match"],
    dealerships: ["Claim C9", 0, 610, "$80", "ad-warranty"],
    port: ["Load 608", 42680, 42880, "$2,600", undefined],
  };
  assert.deepEqual(Object.keys(examples).sort(), heroScenes.map(scene => scene.id).sort());
  for (const { id, app, demo } of heroScenes) {
    const { record, report, result, proof, document, tabs } = examples[id];
    const [expected, before, after, outcome, workflow] = cases[id];
    assert.equal(app, workflow, `${record} must open its matching workflow`);
    assert.equal(record, expected);
    assert.equal(report.initial, before, id);
    assert.equal(report.initial + report.increase, after, id);
    assert.ok(!report.total || report.total >= after, id);
    assert.ok(result.rows.some(([, , value]) => value === outcome), id);
    assert.ok(document.file && proof.fields.length && document.fields.length, id);
    assert.equal(tabs.length, 4);
    assert.ok(demo || apps.some(item => item.id === app), id);
  }
});

test("automatic scene changes leave the general meeting and shortage sample intact", () => {
  let state = initialShowcase;
  for (const [i, scene] of heroScenes.entries()) {
    state = updateShowcase(state, { show: scene.id });
    state = updateShowcase(state, { loaded: i });
    assert.equal(state.displayed, i);
    assert.equal(state.meetingIndex, null);
    assert.equal(state.sample, "manufacturing");
  }
});

test("only an explicit industry choice sets a meeting, even if the photo is already showing", () => {
  for (const [i, scene] of heroScenes.entries()) {
    let state = updateShowcase(initialShowcase, { show: scene.id });
    state = updateShowcase(state, { select: scene.id });
    assert.equal(state.meetingIndex, i);
    state = updateShowcase(state, { show: heroScenes[(i + 1) % heroScenes.length].id });
    assert.equal(state.meetingIndex, i);
    assert.equal(state.sample, scene.id === "construction" ? "construction" : "manufacturing");
    state = updateShowcase(state, { sample: "architecture-firms" });
    assert.equal(state.meetingIndex, null);
  }
});

test("the hero, walkthrough and editable examples follow the latest industry choice", () => {
  const index = id => heroScenes.findIndex(scene => scene.id === id);
  let state = updateShowcase(initialShowcase, { loaded: index("construction") });
  assert.equal(state.sample, "manufacturing");
  state = updateShowcase(state, { select: "construction" });
  assert.equal(state.sample, "construction");
  state = updateShowcase(state, { step: 2 });
  state = updateShowcase(state, { select: "manufacturing" });
  assert.equal(state.displayed, index("construction"));
  assert.equal(examples[heroScenes[state.selected].id].record, "PO 92");
  assert.equal(state.sample, "manufacturing");
  assert.equal(state.step, 0);
  state = updateShowcase(state, { select: "construction" });
  state = updateShowcase(state, { loaded: index("manufacturing") });
  assert.equal(state.displayed, index("construction"));
  assert.equal(state.meetingIndex, index("construction"));
  assert.equal(examples[heroScenes[state.selected].id].record, "CO-34");
  assert.equal(state.sample, "construction");
  state = updateShowcase(state, { select: "manufacturing" });
  assert.equal(state.displayed, index("manufacturing"));
});

test("using a retained sample restores its walkthrough without losing work on repeat actions", () => {
  for (const sample of ["manufacturing", "construction"]) {
    for (const select of ["port", "real-estate", "dealerships"]) {
      let state = updateShowcase(initialShowcase, { select: sample });
      state = updateShowcase(state, { select });
      state = updateShowcase(state, { step: 3 });
      assert.equal(state.sample, sample);
      assert.equal(heroScenes[state.selected].id, select);

      state = updateShowcase(state, { sample });
      assert.equal(heroScenes[state.selected].id, sample);
      assert.equal(state.meetingIndex, state.selected);
      assert.equal(state.step, 0);
      state = updateShowcase(state, { step: 2 });
      assert.equal(updateShowcase(state, { sample }).step, 2);
    }
  }
});

test("a choice unique to one picker leaves the other picker intact", () => {
  let state = updateShowcase(initialShowcase, { step: 3 });
  state = updateShowcase(state, { sample: "architecture-firms" });
  assert.equal(state.selected, initialShowcase.selected);
  assert.equal(state.step, 3);
  for (const select of ["real-estate", "dealerships", "port"]) {
    state = updateShowcase(state, { select });
    assert.equal(heroScenes[state.selected].id, select);
    assert.equal(state.sample, "architecture-firms");
  }
});

test("directory sources have accurate width descriptors and smaller mobile downloads", async () => {
  for (const slug of ["freight-brokerage", ...sectors.map(sector => sector.slug)]) {
    for (const kind of ["landscape", "model"]) {
      if (slug === "freight-brokerage" && kind === "model") continue;
      const original = slug === "freight-brokerage"
        ? "app/use-cases/freight-brokerage/sierra.webp"
        : `public/assets/industry/${slug}${kind === "model" ? "-model" : ""}.webp`;
      const source = await stat(original);
      for (const width of directoryWidths[kind]) {
        const file = "public" + directoryImage(slug, kind, width);
        const image = await sharp(file).metadata();
        assert.equal(image.format, "webp", file);
        assert.equal(image.width, width, file);
        assert.equal(image.height, kind === "model" ? width : Math.round(width / 2.34), file);
        assert.ok((await stat(file)).size < source.size, file);
      }
    }
  }
});

test("industry guides open the right catalog entries with consistent sample policies", async () => {
  const used = new Set();
  for (const sector of sectors) {
    const { guides } = await import("../app/industry-resources/content/" + sector.slug + ".ts");
    assert.deepEqual(Object.keys(guides).sort(), sector.topics.map(topic => topic.slug).sort());
    for (const guide of Object.values(guides)) {
      assert.ok(!used.has(guide.app), guide.app);
      used.add(guide.app);
      const demo = apps.find(entry => entry.id === guide.app);
      assert.ok(demo?.example && demo?.systems && demo?.steps.length, guide.app);
      const shared = sector.slug === "facilities" && guide.app === "obligations";
      assert.equal(demo.industry, shared ? "Cross-industry" : sector.name, guide.app);
      if (!guide.example) continue;

      // A worked example supplements the policy text for these demonstrations.
      // Validate both the configured limit and which side of it triggers review.
      const [direction, value, unit] = policies[guide.app];
      const limit = unit === "$" ? "$" + value : value + (unit === "days" ? " " : "") + unit;
      assert.ok(guide.example.includes(limit), [guide.app, limit].join(" "));
      const below = /below|falls short/.test(guide.example);
      assert.equal(below, direction === "min", guide.app);
      if (!below) assert.match(guide.example, /above|exceeds|older than|crosses/, guide.app);
    }
  }
});

test("illustrative revisions and fee calculations reconcile", async () => {
  const expectations = {
    construction: [
      ["wip-schedules", "example", 150000 * .68 - 90000],
      ["wip-schedules", "revised", 150000 * .60],
      ["pay-applications", "revised", 80000 * .90],
    ],
    manufacturing: [["job-cost-variance", "revised", 320 + 180 - 120]],
    "real-estate": [["capital-draw-review", "revised", 500000 * .60 * .90 - 230000]],
    "auto-dealerships": [["warranty-claim-follow-up", "revised", 690 - 610]],
    "architecture-firms": [["design-scope-fees", "revised", 2 * 32 * 150]],
    energy: [["field-ticket-billing", "revised", 8 * 145]],
    "golf-courses": [["golf-outing-billing", "revised", 6300 - 2000 - 500]],
    hospitality: [["delivery-payout-checks", "revised", 1200 - 1140 - 25]],
  };
  for (const [industry, checks] of Object.entries(expectations)) {
    const { guides } = await import("../app/industry-resources/content/" + industry + ".ts");
    for (const [slug, field, amount] of checks) {
      const guide = guides[slug];
      const demo = apps.find(app => app.id === guide.app);
      const answer = guide[field] ?? demo[field];
      assert.ok(answer.includes("$" + amount.toLocaleString("en-US")), slug);
    }
  }
});

test("responsive assets match their declared widths and preserve aspect ratios", async () => {
  async function check(name, dimensions) {
    const image = await sharp("public/assets/" + name + "-compact.webp").metadata();
    assert.deepEqual([image.width, image.height], dimensions, name);
  }
  for (const { slug } of sectors) {
    await check("industry/" + slug, [768, 256]);
  }
  await check("industry/freight-brokerage", [768, 256]);
  for (const film of ["brain-hero", "margins-hero", "industry-hero", "crm-hero", "looking-glass-hero", "financial-ops"]) {
    await check(film, [960, 480]);
  }
});

test("integration and comparison examples have distinct records and review methods", async () => {
  const examples = new Set();
  for (const { slug } of sectors) {
    const { guides } = await import("../app/industry-resources/content/" + slug + ".ts");
    for (const { mapping, matchRule, manual, workload, costCheck, pilotWhen } of Object.values(guides)) {
      assert.equal(mapping.length, 3);
      for (const line of [...mapping, matchRule, manual, costCheck, pilotWhen]) {
        assert.ok(line.trim() && !examples.has(line), line);
        examples.add(line);
      }
      const [count, unit, current, pilot] = workload;
      assert.ok(unit.trim() && [count, current, pilot].every(n => Number.isInteger(n) && n > 0), slug);
    }
  }
});

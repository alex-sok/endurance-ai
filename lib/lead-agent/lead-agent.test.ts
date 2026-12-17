import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assertPublicUrl, parsePublicPage } from "./enrich.ts";
import { evaluateLead, PUBLIC_BOOKING_URL } from "./evaluate.ts";
import { runLeadAgent } from "./run.ts";
import { buildSlackPayload, leadAgentEnabled, slackDestination } from "./slack.ts";
import type { LeadInput, PageFacts } from "./types.ts";

const SAMPLE_HTML = `<!doctype html>
<html><head>
<title>Northline Freight</title>
<meta name="description" content="Regional truckload carrier based in Ohio. Dry van and reefer freight across the Midwest.">
</head><body>
<p>We are a regional freight carrier. Annual revenue is about $40 million. Dispatch runs on a TMS and driver phone calls.</p>
</body></html>`;

const freight: LeadInput = {
  name: "Dana Keller",
  email: "dana.keller@northlinefreight.example",
  company: "Northline Freight",
  website: "https://northlinefreight.example",
  role: "VP of Operations",
  industry: "logistics-carrier",
  revenueBand: "10-50",
  work: "Dispatch still lives in phone calls and a TMS nobody trusts. We run about 180 trucks in the Midwest.",
  knownCustomerDomains: [],
};

function page(): PageFacts {
  return parsePublicPage(SAMPLE_HTML, "https://northlinefreight.example");
}

const HYPE = /\b(unlock|seamless|revolutionary|cutting-edge|game-changing|empower)\b/i;

test("a stated $40 million regional carrier scores tier A", () => {
  const evaluation = evaluateLead(freight, page());
  assert.equal(evaluation.tier, "A");
  assert.equal(evaluation.score, 100);
  assert.ok(evaluation.rules.some((rule) => rule.id === "icp-industry" && rule.points === 40));
  assert.ok(evaluation.rules.some((rule) => rule.id === "revenue-in-band" && rule.points === 30));
  assert.ok(evaluation.rules.some((rule) => rule.id === "operator-role"));
  assert.deepEqual(evaluation.reasonsNotToSend, []);
  assert.match(evaluation.revenue, /Annual revenue is about \$40 million/);
  assert.doesNotMatch(evaluation.who, /Midwest\.\./);
  assert.match(evaluation.systems, /TMS/);
  assert.doesNotMatch(evaluation.systems, /McLeod/);
  assert.match(evaluation.apps, /Unknown/);
  assert.match(evaluation.pains, /Inference, not a measured finding/);
  assert.equal(evaluation.questions.length, 3);
  assert.match(evaluation.email.body, /30 minutes/);
  assert.match(evaluation.email.body, /free/);
  assert.match(evaluation.email.body, new RegExp(PUBLIC_BOOKING_URL.replace(/[.]/g, "\\.")));
  assert.match(evaluation.email.body, /Ramzy Azar\nendurance/);
  assert.doesNotMatch(evaluation.email.body, /\u2014|\u2013/);
  assert.doesNotMatch(evaluation.email.body, HYPE);
  assert.doesNotMatch(evaluation.email.body, /Endurance|Brain OS/);
  assert.match(evaluation.workflows.join(" "), /BrainOS/);
});

test("personal email is surfaced and does not hide a real operator", () => {
  const evaluation = evaluateLead({ ...freight, email: "dana.keller@gmail.com" }, page());
  assert.equal(evaluation.tier, "A");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "personal-email"));
});

test("a student job seeker is disqualified", () => {
  const evaluation = evaluateLead(
    {
      ...freight,
      email: "a.student@school.edu",
      role: "Student",
      work: "I am a student looking for an internship and I have attached my resume for a role.",
    },
    page(),
  );
  assert.equal(evaluation.tier, "disqualify");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "student-or-job-seeker"));
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "academic-email"));
});

test("a vendor pitch is disqualified", () => {
  const evaluation = evaluateLead(
    {
      ...freight,
      name: "Alex Vendor",
      email: "alex@zapier.com",
      company: "Zapier",
      website: "https://zapier.com",
      industry: "other",
      revenueBand: "unknown",
      role: "Partnerships",
      work: "This is a partnership opportunity. Let me show you our product for your customers.",
    },
    { fetched: false, url: null, title: null, description: null, excerpt: "", error: null },
  );
  assert.equal(evaluation.tier, "disqualify");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "competitor-or-vendor"));
});

test("revenue under $10 million caps the tier and is a reason not to send", () => {
  const evaluation = evaluateLead(
    {
      ...freight,
      company: "Small Motors",
      email: "owner@smallmotors.example",
      website: "",
      industry: "auto-dealerships",
      revenueBand: "under-10",
      role: "Owner",
      work: "We run one rooftop and the sales desk still keeps deals in a spreadsheet.",
    },
    { fetched: false, url: null, title: null, description: null, excerpt: "", error: null },
  );
  assert.equal(evaluation.tier, "C");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "too-small"));
  assert.ok(evaluation.rules.some((rule) => rule.id === "revenue-too-small"));
});

test("revenue over $300 million caps the tier and is a reason not to send", () => {
  const evaluation = evaluateLead(
    {
      ...freight,
      company: "Big Plant",
      email: "ceo@bigplant.example",
      website: "",
      industry: "manufacturing",
      revenueBand: "over-300",
      role: "CEO",
      work: "We run several plants and the floor still cannot see the same job record as the office.",
    },
    { fetched: false, url: null, title: null, description: null, excerpt: "", error: null },
  );
  assert.equal(evaluation.tier, "C");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "too-large"));
});

test("missing company, role, and work are surfaced", () => {
  const evaluation = evaluateLead(
    {
      ...freight,
      company: "",
      role: "",
      work: "",
      website: "",
      industry: "unknown",
      revenueBand: "unknown",
    },
    { fetched: false, url: null, title: null, description: null, excerpt: "", error: null },
  );
  assert.notEqual(evaluation.tier, "A");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "missing-info"));
  assert.match(evaluation.unknowns.join(" "), /Revenue band is unknown/);
  assert.match(evaluation.revenue, /unknown/i);
});

test("a disposable inbox is spam", () => {
  const evaluation = evaluateLead(
    { ...freight, email: "lead@mailinator.com" },
    page(),
  );
  assert.equal(evaluation.tier, "disqualify");
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "spam"));
});

test("a known customer domain is a reason not to send", () => {
  const evaluation = evaluateLead(
    { ...freight, knownCustomerDomains: ["northlinefreight.example"] },
    page(),
  );
  assert.ok(evaluation.reasonsNotToSend.some((reason) => reason.id === "existing-customer"));
  assert.notEqual(evaluation.tier, "A");
});

test("truck counts are not read as revenue", () => {
  const evaluation = evaluateLead(
    { ...freight, revenueBand: "unknown", work: "We run about 180 trucks in the Midwest and dispatch by phone all day." },
    { fetched: false, url: null, title: null, description: null, excerpt: "", error: null },
  );
  assert.match(evaluation.revenue, /unknown/i);
  assert.ok(evaluation.rules.some((rule) => rule.id === "revenue-unknown"));
});

test("the slack payload is a draft with no send button", () => {
  const payload = buildSlackPayload(freight, evaluateLead(freight, page()));
  const serialized = JSON.stringify(payload);
  assert.match(payload.text, /^DRAFT, NOT SENT/);
  assert.match(payload.text, /Nothing was emailed/);
  assert.match(payload.text, /Northline Freight/);
  assert.equal(serialized.includes('"type":"actions"'), false);
  assert.equal(serialized.includes("Approve"), false);
  assert.equal(serialized.includes("\u2014"), false);
  assert.equal(serialized.includes("\u2013"), false);
  const fixture = readFileSync(new URL("./fixtures/northline-freight-slack.json", import.meta.url), "utf8");
  assert.equal(serialized, JSON.stringify(JSON.parse(fixture)));
});

test("the agent is a no-op when the flag is off or slack is not configured", async () => {
  const loadPage = async () => {
    throw new Error("fetch should not run");
  };
  const fetchImpl = async () => {
    throw new Error("slack should not run");
  };
  const off = await runLeadAgent(freight, { env: {}, loadPage, fetchImpl });
  assert.equal(off.status, "skipped");
  assert.match(off.reason ?? "", /LEAD_AGENT_ENABLED/);

  const noSlack = await runLeadAgent(freight, {
    env: { LEAD_AGENT_ENABLED: "true" },
    loadPage,
    fetchImpl,
  });
  assert.equal(noSlack.status, "skipped");
  assert.match(noSlack.reason ?? "", /Slack/);
  assert.equal(leadAgentEnabled({ LEAD_AGENT_ENABLED: "false" }), false);
  assert.equal(leadAgentEnabled({}), false);
  assert.equal(slackDestination({}), null);
  assert.equal(slackDestination({ SLACK_WEBHOOK_URL: "https://hooks.slack.com/services/shared" }), null);
});

test("a configured agent posts the draft and does not fall back to the shared webhook", async () => {
  const calls: string[] = [];
  const result = await runLeadAgent(freight, {
    env: {
      LEAD_AGENT_ENABLED: "1",
      LEAD_AGENT_SLACK_WEBHOOK_URL: "https://hooks.slack.com/services/ramzy-only",
      SLACK_WEBHOOK_URL: "https://hooks.slack.com/services/shared",
    },
    loadPage: async () => page(),
    fetchImpl: async (input) => {
      calls.push(String(input));
      return new Response("ok", { status: 200 });
    },
  });
  assert.equal(result.status, "posted");
  assert.equal(result.evaluation?.tier, "A");
  assert.deepEqual(calls, ["https://hooks.slack.com/services/ramzy-only"]);
});

test("private and non-http targets are refused before a request", async () => {
  await assert.rejects(() => assertPublicUrl("http://127.0.0.1/latest"));
  await assert.rejects(() => assertPublicUrl("http://169.254.169.254/latest/meta-data"));
  await assert.rejects(() => assertPublicUrl("http://localhost/admin"));
  await assert.rejects(() => assertPublicUrl("javascript:alert(1)"));
  await assert.rejects(() => assertPublicUrl("http://10.0.0.5/intranet"));
});

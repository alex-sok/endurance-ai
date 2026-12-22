// node --test --test-force-exit scripts/website-leads.test.mjs (Node 24)
// Real request handlers and Supabase client, isolated HTTP fixtures. Nothing
// can reach a real CRM, waitlist or calendar from these tests.
import { PGlite } from "@electric-sql/pglite";
import ICAL from "ical.js";
import { drizzle } from "drizzle-orm/pglite";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";

const db = new PGlite();
await db.exec("create role website_runtime");
await db.exec(await readFile(new URL("../db/001_website.sql",import.meta.url),"utf8"));
await db.exec("set role website_runtime");
const orm = drizzle(db);
globalThis.runFixture = async query => (await orm.execute(query)).rows;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/routing-db") {
      return {url:"data:text/javascript,export const runRouting=globalThis.runFixture", shortCircuit:true};
    }
    if (specifier.startsWith("@/lib/") || specifier === "@/app/book/dates") {
      return { url: new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href, shortCircuit: true };
    }
    if (specifier === "next/server") {
      return { url: "data:text/javascript,export function after(){}", shortCircuit: true };
    }
    return next(specifier, context);
  },
});
Object.assign(process.env, {
  NODE_ENV: "production",
  ENDURANCE_CRM_KEY: "fixture",
  WEBSITE_ROUTING_SECRET: randomUUID(),
  WEBSITE_SESSION_SECRET: randomUUID(),
  WEBSITE_DATABASE_URL: "",
  BOOKING_RESEND_API_KEY: "fixture",
  VERCEL_TARGET_ENV: "",
  VERCEL: "",
  VERCEL_ENV: "",
  SUPABASE_SERVICE_ROLE_KEY: "fixture",
  NEXT_PUBLIC_SUPABASE_URL: "https://website.invalid",
});

const accounts = new Map(),
  contacts = new Map(),
  notes = [],
  waitlist = [];
const replay = new Map(),
  meetings = [];
const slot = {
  start: new Date(Date.now() + 86_400_000).toISOString(),
  end: new Date(Date.now() + 88_200_000).toISOString(),
};
let offline = false;
let contactFailures = 0;
const contactAttempts = [];
let conflict = false;
let lostResponse = false;
const emails = [];
let mailStatus = 200;
let bookingId;
const meetLink = "https://meet.google.com/abc-defg-hij";
const iCalUID = "original-event-123@google.com";
const calendarSummary = "Design review, manufacturing; discussion with Endurance";

function readCalendar(raw) {
  assert.match(raw, /^BEGIN:VCALENDAR\r\n/);
  assert.match(raw, /\r\nEND:VCALENDAR\r\n$/);
  assert.doesNotMatch(raw, /^(?:METHOD|ATTENDEE|ORGANIZER)[:;]/im);
  const calendar = new ICAL.Component(ICAL.parse(raw));
  assert.equal(calendar.getFirstPropertyValue("version"), "2.0");
  assert.equal(calendar.getAllSubcomponents("vevent").length, 1);
  const event = new ICAL.Event(calendar.getFirstSubcomponent("vevent"));
  assert.equal(event.component.getFirstPropertyValue("status"), "CONFIRMED");
  assert.equal(event.component.getFirstPropertyValue("dtstamp").zone.tzid, "UTC");
  return event;
}

function checkSentCalendar(body) {
  assert.equal(body.attachments.length, 1);
  const [file] = body.attachments;
  assert.equal(file.filename, "endurance.ics");
  assert.equal(file.content_type, "text/calendar");
  const event = readCalendar(Buffer.from(file.content, "base64").toString("utf8"));
  assert.equal(event.uid, iCalUID);
  assert.equal(event.summary, calendarSummary);
  assert.equal(event.location, meetLink);
  assert.equal(event.component.getFirstPropertyValue("url"), meetLink);
  assert.ok(event.description.includes(meetLink));
  for (const field of ["start", "end"]) {
    const instant = event[field + "Date"];
    assert.equal(instant.zone.tzid, "UTC");
    assert.equal(instant.toJSDate().getTime(), Math.floor(Date.parse(slot[field])/1000)*1000);
  }
  for (const part of [body.text, body.html]) assert.match(part, /attached \.ics file/);
}

function storage(method, { pathname }, body) {
  if (pathname.endsWith("/waitlist")) {
    waitlist.push(body);
    return new Response(null, { status: 201 });
  }
  throw Error("Unexpected fixture endpoint");
}

function crm(tool, headers, body) {
  assert.equal(headers.get("authorization"), "Bearer fixture");
  if (offline) return new Response(null, { status: 503 });
  const key = headers.get("idempotency-key");
  assert.ok(key);
  if (replay.has(key)) {
    assert.deepEqual(replay.get(key).body, body);
    return Response.json({ data: replay.get(key).data });
  }
  let data;
  if (tool === "crm_create_account") {
    const id = body.domain || body.name.toLowerCase();
    const created = !accounts.has(id);
    if (created) accounts.set(id, { ...body, accountId: randomUUID() });
    data = { accountId: accounts.get(id).accountId, created };
  } else if (tool === "crm_create_contact") {
    if (!contacts.has(body.email)) contacts.set(body.email, { ...body, contactId: randomUUID() });
    contactAttempts.push({ key, body });
    if (contactFailures > 0) {
      contactFailures--;
      return Response.json({ error: { code: "tool_failed" } }, { status: 500 });
    }
    data = { contactId: contacts.get(body.email).contactId };
  } else {
    assert.equal(tool, "crm_add_note");
    notes.push(body);
    data = { noteId: randomUUID() };
  }
  replay.set(key, { body, data });
  return Response.json({ data });
}

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input.url || input);
  const body = init.body ? JSON.parse(init.body) : null;
  if (url.origin === "https://api.resend.com") {
    const headers = new Headers(init.headers);
    assert.equal(url.pathname, "/emails");
    assert.equal(headers.get("authorization"), "Bearer fixture");
    emails.push({ body, key: headers.get("idempotency-key") });
    return mailStatus === 200 ? Response.json({ id: randomUUID() }) :
      Response.json({ name: "application_error", statusCode: mailStatus }, { status: mailStatus });
  }
  if (url.hostname === "website.invalid") return storage(init.method, url, body);
  assert.equal(url.origin, "https://crm.endurancelabs.ai");
  const headers = new Headers(init.headers);
  if (url.pathname.startsWith("/api/v1/tools/")) return crm(url.pathname.split("/").at(-1), headers, body);
  assert.equal(headers.has("authorization"), false);
  assert.match(url.pathname, /^\/api\/book\/(alex|ramzy)/);
  if (url.pathname.endsWith("/slots")) return Response.json({ slots: [slot], slotMinutes: 30 });
  if (conflict) return new Response(null, { status: 409 });
  meetings.push({ host: url.pathname.split("/").at(-1), ...body });
  if (lostResponse) throw new Error("Synthetic connection loss after calendar write");
  bookingId = randomUUID();
  return Response.json({
    ok: true, bookingId, startsAt: slot.start, endsAt: slot.end, meetLink, timezone: "UTC",
    iCalUID, calendarSummary,
  });
};

const { POST: submit } = await import("../app/api/waitlist/route.ts");
const { POST: schedule } = await import("../app/api/booking/route.ts");
const { POST: advisor } = await import("../app/api/notify/route.ts");
const { openTicket, leadSchema } = await import("../lib/website-leads.ts");
const { bookingEmail } = await import("../lib/booking-email.ts");
const { GET: preview } = await import("../app/book/confirmation-preview/route.ts");
const site = "test.endurancelabs.ai";
function send(handler, body, origin = "https://" + site) {
  return handler(
    new Request("https://" + site + "/api", {
      method: "POST",
      headers: { origin, host: site, "Content-Type": "application/json", "x-real-ip": randomUUID() },
      body: JSON.stringify(body),
    }),
  );
}
function lead(domain, extra = {}) {
  const source = extra.source ?? "meeting";
  const details = source === "meeting"
    ? { title: "Owner", industry: "Construction", message: "We check each change order by hand." }
    : {};
  return { name: "Jamie Jones", company: domain, email: "jamie@" + domain, source, ...details, ...extra };
}

test("origin, field and type validation precede all writes", async () => {
  assert.equal((await send(submit, lead("a.test"), "https://" + site + ".invalid")).status, 403);
  assert.equal((await send(submit, lead("a.test", { email: "bad" }))).status, 400);
  assert.equal((await send(advisor, { type: "web:alex" })).status, 400);
  assert.equal((await send(submit, lead("a.test", { website: "trap" }))).status, 200);
  assert.equal(accounts.size,0);
});

test("booking requires a role, industry and problem before any CRM write or calendar access", async () => {
  const before = [accounts.size, contacts.size, notes.length];
  for (const missing of [
    { title: undefined }, { title: "  " }, { industry: undefined }, { industry: "" },
    { industry: "Other", otherIndustry: " " }, { industry: "Other", otherIndustry: "A".repeat(101) },
    { message: undefined }, { message: " \n " }, { message: "x".repeat(1001) },
    { industry: "unknown" }, { budget: "$10\nRole: Director" }, { timeline: "sometime" },
    { source: "app-store", page: "/book" },
  ]) {
    const result = await send(submit, lead("incomplete.test", missing));
    assert.equal(result.status, 400);
  }
  assert.deepEqual([accounts.size, contacts.size, notes.length], before);
});

test("early access, waitlist and advisor requests keep the short form", () => {
  for (const source of ["brain-os-business", "brain-os-enterprise", "app-store", "waitlist-page", "advisor"]) {
    assert.ok(leadSchema.safeParse(lead("short.test", { source })).success, source);
  }
});
test("alternate new companies, retain existing owners and dedupe repeated requests", async () => {
  accounts.set("existing.test", { accountId: randomUUID(), on_behalf_of: "existing" });
  const base = lead("a.test", {
    title: "COO",
    team: "11–50 people",
    message: "Check invoices",
    page: "/pricing",
    searchEntry: { engine: "Google", landing: "/use-cases/freight-brokerage" },
    source: "brain-os-enterprise",
  });
  const first = await (await send(submit, base)).json();
  assert.equal(first.host, "alex");
  assert.equal(contacts.get(base.email).title, "COO");
  assert.match(notes[0].body, /Page: \/pricing\nSearch referral: Google · \/use-cases\/freight-brokerage/);
  assert.match(notes[0].body, /11–50 people[\s\S]+Check invoices/);
  await send(submit, base);
  assert.equal(notes.length, 1);
  await send(submit, lead("existing.test"));
  assert.equal(accounts.get("existing.test").on_behalf_of, "existing");
  const second = await (await send(advisor, { type: "lead-capture", ...lead("b.test") })).json();
  assert.equal(second.host, "ramzy");
  assert.equal(accounts.get("b.test").on_behalf_of, "ramzy@endurancelabs.ai");
  const colleague = await (
    await send(submit, { ...base, company: "Another name", email: "pat@A.TEST" })
  ).json();
  assert.equal(colleague.host, "alex");
  assert.equal(contacts.get("pat@a.test").accountId, contacts.get(base.email).accountId);
  assert.equal(waitlist.length, 3);
  assert.equal(meetings.length, 0);
});
test("parallel submissions are sticky and personal email domains never merge unrelated firms", async () => {
  const inputs = ["C", "C", "D", "E", "F"].map((company, i) =>
    lead("gmail.com", { company, email: "person" + i + "@gmail.com" }),
  );
  const routed = await Promise.all(inputs.map(async (input) => (await send(submit, input)).json()));
  assert.deepEqual(
    routed.map((row) => row.host),
    ["alex", "alex", "ramzy", "alex", "ramzy"],
  );
  assert.equal(accounts.has("gmail.com"), false);
});
test("the scheduler uses a short-lived receipt, refreshes conflicts and ignores forged contact and host fields", async () => {
  const leadData = lead("g.test");
  const { ticket, host } = await (await send(submit, leadData)).json();
  assert.equal(ticket.includes(leadData.email), false);
  assert.equal((await send(schedule, { ticket: "!bad", action: "slots" })).status, 401);
  const now = Date.now;
  try {
    Date.now = () => now() + 3_601_000;
    assert.equal(openTicket(ticket), null);
  } finally {
    Date.now = now;
  }
  const result = await (await send(schedule, { ticket, action: "slots" })).json();
  assert.deepEqual(result.slots, [slot]);
  assert.equal(meetings.length, 0);
  const confirm = { ticket, action: "confirm", start: slot.start, host: "fake", contactId: randomUUID() };
  conflict = true;
  assert.equal((await send(schedule, confirm)).status, 409);
  conflict = false;
  assert.equal((await send(schedule, confirm)).status, 200);
  assert.equal((await send(schedule,confirm)).status,200);
  assert.equal((await send(schedule,{...confirm,start:new Date(Date.now()+172_800_000).toISOString()})).status,425);
  assert.deepEqual(meetings, [
    {
      host,
      guestEmail: leadData.email,
      guestName: leadData.name,
      startsAt: slot.start,
      contactId: contacts.get(leadData.email).contactId,
    },
  ]);
});
test("CRM errors never return a false confirmation, retry keeps the reservation", async () => {
  offline = true;
  const input = lead("h.test");
  assert.equal((await send(submit, input)).status, 503);
  offline = false;
  assert.equal((await (await send(submit, input)).json()).host, "ramzy");
});
test("an audit failure after saving a contact recovers the same ID, writes one note and offers booking", async () => {
  const input = lead("i.test", { source: "brain-os-enterprise", message: "Check rates" });
  const priorNotes = notes.length;
  const priorContacts = contacts.size;
  const priorCalls = contactAttempts.length;
  contactFailures = 1;
  const res = await send(submit, input);
  assert.equal(res.status, 200);
  const result = await res.json();
  const receipt = openTicket(result.ticket);
  assert.equal(receipt.contactId, contacts.get(input.email).contactId);
  assert.equal(receipt.host, result.host);
  assert.equal(contactAttempts.length, priorCalls + 2);
  assert.deepEqual(contactAttempts.at(-1), contactAttempts.at(-2));
  assert.equal(contacts.size, priorContacts + 1);
  assert.equal(notes.length, priorNotes + 1);
  assert.equal(notes.at(-1).targetId, receipt.contactId);
  assert.match(notes.at(-1).body, /Check rates/);
});
test("a persistent contact failure stops after the single replay and never books", async () => {
  const previous = [contactAttempts.length, notes.length, meetings.length];
  contactFailures = 2;
  const res = await send(submit, lead("j.test"));
  assert.equal(res.status, 503);
  assert.equal(contactAttempts.length, previous[0] + 2);
  assert.equal(notes.length, previous[1]);
  assert.equal(meetings.length, previous[2]);
});

test("an unrecognized search source or nonpublic URL never blocks or pollutes a lead", () => {
  for (const searchEntry of [
    { engine: "Google", landing: "/mission/customer" },
    { engine: "Google", landing: "/pricing?name=someone" },
    { engine: "another site", landing: "/pricing" },
  ]) {
    assert.equal(leadSchema.parse(lead("sample.test", { searchEntry })).searchEntry, undefined);
  }
});

test("AI entry and self-report stay distinct on the same contact that books the call", async () => {
  const data = lead("guide.test", {
    source: "meeting",
    page: "/book",
    discovery: "A referral",
    searchEntry: { engine: "ChatGPT", landing: "/guides/unbilled-loads", query: "private" },
  });
  const { ticket } = await (await send(submit, data)).json();
  const note = notes.at(-1);
  assert.match(note.body, /AI referral: ChatGPT · \/guides\/unbilled-loads\nSelf-reported discovery: A referral/);
  assert.doesNotMatch(note.body, /private/);
  const result = await send(schedule, { action: "confirm", start: slot.start, ticket });
  assert.equal(result.status, 200);
  assert.equal(meetings.at(-1).contactId, note.targetId);
  const invalid = leadSchema.parse(lead("spoof.test", {
    searchEntry: { engine: "Claude", landing: "/about?private" },
    discovery: "unrecognized",
  }));
  assert.equal(invalid.searchEntry, undefined);
  assert.equal(invalid.discovery, undefined);
});

test("a workflow walkthrough keeps the selected task and the visitor's own request off the waitlist", async () => {
  const before = waitlist.length;
  const request = lead("workflow.test", {
    page: "/use-cases",
    workflow: "Shipper Billing",
    message: "Which McLeod loads need a signed POD?",
    searchEntry: { engine: "Google", landing: "/guides/unbilled-loads" },
  });
  const response = await send(submit, request);
  assert.equal(response.status, 200);
  assert.ok((await response.json()).ticket);
  const { body } = notes.at(-1);
  assert.ok(body.includes("Website inquiry · meeting"));
  assert.ok(body.includes("Search referral: Google · /guides/unbilled-loads"));
  assert.ok(body.includes("Workflow: Shipper Billing"));
  assert.ok(body.includes("Request: " + request.message));
  assert.equal(waitlist.length, before);
});

test("parallel confirmations and a lost response never send an extra invitation", async () => {
  const {ticket} = await (await send(submit,lead("response.test"))).json();
  const message = { ticket, action:"confirm", start:slot.start };
  const before = meetings.length;
  lostResponse = true;
  try {
    const responses = await Promise.all([send(schedule,message),send(schedule,message)]);
    assert.deepEqual(responses.map(r=>r.status).sort(),[425,502]);
    assert.equal((await send(schedule,message)).status,425);
    assert.equal(meetings.length,before+1);
  } finally { lostResponse = false; }
});

test("a missing CRM key stops the lead before the first write", async () => {
  const before = accounts.size;
  delete process.env.ENDURANCE_CRM_KEY;
  try {
    assert.equal((await send(submit,lead("unconfigured.test"))).status,503);
    assert.equal(accounts.size,before);
  } finally { process.env.ENDURANCE_CRM_KEY = "fixture"; }
});

test("a production inquiry reaches the CRM without a second copy in the portal database", async () => {
  const prior = process.env.VERCEL_ENV;
  const input = lead("website-only.test", {source: "waitlist-page"});
  const before = waitlist.length;
  process.env.VERCEL_ENV = "production";
  try {
    const origin = "https://endurancelabs.ai";
    const result = await submit(new Request(origin + "/api/waitlist", {
      method: "POST",
      headers: {origin, host: "endurancelabs.ai", "Content-Type": "application/json", "x-real-ip": randomUUID()},
      body: JSON.stringify(input),
    }));
    assert.equal(result.status, 200);
    assert.ok(contacts.has(input.email));
    assert.equal(waitlist.length, before);
  } finally {
    process.env.VERCEL_ENV = prior;
  }
});

async function inEnvironment(env, target, check) {
  const prior = { VERCEL_ENV: process.env.VERCEL_ENV, VERCEL_TARGET_ENV: process.env.VERCEL_TARGET_ENV };
  Object.assign(process.env, { VERCEL_ENV: env, VERCEL_TARGET_ENV: target });
  try {
    await check();
  } finally {
    Object.assign(process.env, prior);
    mailStatus = 200;
  }
}

test("only the first confirmed meeting emails the signed guest, using the CRM link and visitor's time zone", async () => {
  const input = lead("testing.test", { email: "alex+walkthrough@endurancelabs.ai" });
  const { ticket, host } = await (await send(submit, input)).json();
  await inEnvironment("preview", "staging", async () => {
    const message = {
      ticket, action: "confirm", start: slot.start, timeZone: "Asia/Tokyo",
      email: "elsewhere@example.com", host: "bad", meetLink: "https://example.com/replace",
      iCalUID: "forged@example.com", calendarSummary: "Forged meeting",
    };
    assert.equal((await send(schedule, { ticket, action: "slots" })).status, 200);
    conflict = true;
    try { assert.equal((await send(schedule, message)).status, 409); }
    finally { conflict = false; }
    assert.equal(emails.length, 0);
    const before = meetings.length;
    const results = await Promise.all([send(schedule, message), send(schedule, message)]);
    assert.ok(results.some(r => r.status === 200));
    const replay = await send(schedule, message);
    assert.deepEqual(await replay.json(), { ok: true, ...slot });
    assert.equal(meetings.length, before + 1);
    assert.equal(emails.length, 1);
    const { body, key } = emails[0];
    assert.equal(key, "booking-confirmation/" + bookingId);
    checkSentCalendar(body);
    assert.deepEqual(body.to, [input.email]);
    assert.equal(body.reply_to, host + "@endurancelabs.ai");
    assert.match(body.subject, /^\[Staging\] Your Endurance walkthrough is confirmed$/);
    for (const version of [body.html, body.text]) {
      assert.ok(version.includes(meetLink));
      assert.ok(version.includes("UTC+09:00"));
      assert.ok(version.includes("Hi Jamie,"));
      assert.ok(!version.includes("example.com/replace"));
    }
  });
});

test("staging email is restricted to reviewers and branch previews never send", async () => {
  const before = emails.length;
  for (const [target, email] of [["staging", "alex@endurancelabs.ai.example.com"],
    ["staging", "visitor@example.com"], ["preview", "ramzy@endurancelabs.ai"]]) {
    const { ticket } = await (await send(submit, lead("guest.test", { email }))).json();
    await inEnvironment("preview", target, async () => {
      assert.equal((await send(schedule, { ticket, action: "confirm", start: slot.start })).status, 200);
    });
  }
  assert.equal(emails.length, before);
});

test("mail failures leave the confirmed booking intact and only retry mail with the same key", async () => {
  const { ticket } = await (await send(submit, lead("confirmed.test", { source: "advisor" }))).json();
  const before = emails.length, invites = meetings.length;
  await inEnvironment("production", "production", async () => {
    mailStatus = 503;
    const message = { ticket, action: "confirm", start: slot.start };
    assert.deepEqual(await (await send(schedule, message)).json(), { ok: true, ...slot });
    assert.equal((await send(schedule, message)).status, 200);
    assert.equal(meetings.length, invites + 1);
    assert.equal(emails.length, before + 2);
    assert.deepEqual(emails.at(-1), emails.at(-2));
    assert.equal(emails.at(-1).body.subject, "Your meeting with Endurance is confirmed");
    checkSentCalendar(emails.at(-1).body);
  });
});

test("a safe time and invitation fallback survive missing Meet details, overnight meetings and untrusted input", () => {
  const sample = {
    host: "ramzy", name: "<img/onerror=alert(1)>", walkthrough: true,
    timeZone: "Bogus/zone", timezone: "America/New_York", meetLink: "https://meet.google.com.evil.test/",
    startsAt: "2027-01-01T04:45:00Z", endsAt: "2027-01-01T05:15:00Z",
  };
  for (const body of [bookingEmail(sample).text, bookingEmail(sample).html]) {
    assert.match(body, /December 31, 2026/);
    assert.match(body, /January 1, 2027/);
    assert.match(body, /UTC-05:00/);
    assert.match(body, /calendar invitation/);
    assert.doesNotMatch(body, /onerror|evil|Join Google Meet|Bogus/);
  }
  assert.match(bookingEmail({ ...sample, startsAt: "2027-06-01T13:00:00Z", endsAt: "2027-06-01T13:30:00Z" }).text, /UTC-04:00/);
});

test("a calendar copy uses safe CRM fields, handles overnight meetings and never invents a UID", () => {
  const details = {
    name: "Avery", host: "alex", timeZone: "America/New_York",
    startsAt: "2027-01-01T04:45:00Z", endsAt: "2027-01-01T05:15:00Z",
    meetLink: "https://meet.google.com.evil.test/", calendarSummary: "Review\r\nATTENDEE:mailto:fake@example.com",
  };
  for (const uid of [undefined, "", "bad\r\nATTENDEE:mailto:fake@example.com", 123]) {
    const email = bookingEmail({ ...details, iCalUID: uid });
    assert.equal(email.attachments, undefined);
    assert.doesNotMatch(email.text + email.html, /attached|\.ics/);
  }
  const email = bookingEmail({ ...details, iCalUID });
  const raw = email.attachments[0].content.toString("utf8");
  const event = readCalendar(raw);
  assert.equal(event.summary, "Meeting with Alex Sok");
  assert.equal(event.startDate.toJSDate().toISOString(), "2027-01-01T04:45:00.000Z");
  assert.equal(event.endDate.toJSDate().toISOString(), "2027-01-01T05:15:00.000Z");
  assert.doesNotMatch(raw, /evil|fake|Avery|URL:|LOCATION:/);
});

test("only staging serves the read-only sample and downloadable multipart email", async () => {
  const view = query => preview(new Request("https://test.endurancelabs.ai/book/confirmation-preview?" + query));
  const before = [emails.length, meetings.length];
  await inEnvironment("production", "production", async () => assert.equal(view("").status, 404));
  await inEnvironment("preview", "preview", async () => assert.equal(view("").status, 404));
  await inEnvironment("preview", "staging", async () => {
    const response = view("host=alex&email=outsider@example.com");
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    const html = await response.text();
    assert.match(html, /Alex Sok/);
    assert.doesNotMatch(html, /outsider|https:\/\/meet.google.com\/[a-z]/);
    assert.match(await view("format=text").text(), /Ramzy Azar/);
    const message = await view("format=eml").text();
    assert.match(message, /multipart\/mixed/);
    assert.match(message, /multipart\/alternative/);
    assert.match(message, /Reply-To: ramzy@endurancelabs.ai/);
    assert.match(message, /text\/plain/);
    assert.match(message, /text\/html/);
    assert.match(message, /text\/calendar/);
    assert.match(message, /Content-Disposition: attachment; filename="endurance.ics"/);
    const encoded = message.split('filename="endurance.ics"')[1].split("\r\n\r\n")[1].split("\r\n--")[0];
    const copy = readCalendar(Buffer.from(encoded, "base64").toString("utf8"));
    assert.equal(copy.uid, "endurance-preview-ramzy-20270113@example.com");
    assert.match(copy.summary, /\[Preview\].*Ramzy Azar/);
    const file = view("format=ics&host=alex");
    assert.match(file.headers.get("content-type"), /text\/calendar/);
    assert.match(file.headers.get("content-disposition"), /attachment;.*\.ics/);
    const event = readCalendar(await file.text());
    assert.match(event.summary, /\[Preview\].*Alex Sok/);
    assert.notEqual(event.uid, copy.uid);
    assert.equal(event.location, "https://meet.google.com/");
  });
  assert.deepEqual([emails.length, meetings.length], before);
});

test("a missing sender leaves the calendar receipt intact and never tries a fallback provider", async () => {
  const { ticket } = await (await send(submit, lead("missing-sender.test"))).json();
  const before = emails.length, invites = meetings.length;
  await inEnvironment("production", "production", async () => {
    const key = process.env.BOOKING_RESEND_API_KEY;
    delete process.env.BOOKING_RESEND_API_KEY;
    try {
      const result = await send(schedule, { ticket, action: "confirm", start: slot.start });
      assert.deepEqual(await result.json(), { ok: true, ...slot });
      assert.equal(meetings.length, invites + 1);
      assert.equal(emails.length, before);
    } finally {
      process.env.BOOKING_RESEND_API_KEY = key;
    }
  });
});

test("production walkthrough sends the site design and link once, without a preview label", async () => {
  const guest = lead("walkthrough.test", { name: "Casey Rivera" });
  const { ticket, host } = await (await send(submit, guest)).json();
  const before = emails.length;
  await inEnvironment("production", "production", async () => {
    const confirm = { ticket, action: "confirm", start: slot.start, timeZone: "America/Los_Angeles" };
    assert.equal((await send(schedule, confirm)).status, 200);
    assert.equal((await send(schedule, confirm)).status, 200);
    assert.equal(emails.length, before + 1);
    const { body } = emails.at(-1);
    assert.equal(body.from, "Endurance <notifications@endurancelabs.ai>");
    assert.equal(body.subject, "Your Endurance walkthrough is confirmed");
    checkSentCalendar(body);
    assert.equal(body.reply_to, host + "@endurancelabs.ai");
    assert.deepEqual(body.to, [guest.email]);
    for (const path of ["endurance-logo-white.png", "home/waterfront.webp"]) {
      assert.ok(body.html.includes('src="https://endurancelabs.ai/assets/' + path + '"'));
    }
    assert.ok(body.html.includes('href="' + meetLink + '"'));
    for (const part of [body.html, body.text]) {
      assert.ok(part.includes("Hi Casey,"));
      assert.ok(part.includes("Pacific Time"));
      assert.ok(part.includes("Join Google Meet"));
      assert.doesNotMatch(part, /test\.endurancelabs|preview|staging|Jamie/i);
    }
  });
});

test("booking qualification is attached to the contact and stays out of the calendar request", async () => {
  const input = lead("qualified.test", {
    title: " Operations manager ", industry: "Manufacturing", team: "51–200 people",
    message: "Supplier invoices take a day to check.", budget: "$2,500–$4,999",
    timeline: "In 2–3 months", workflow: "Supplier matching", discovery: "A referral",
  });
  const result = await send(submit, input);
  assert.equal(result.status, 200);
  const { ticket } = await result.json();
  const note = notes.at(-1);
  assert.equal(note.targetId, contacts.get(input.email).contactId);
  assert.equal(contacts.get(input.email).title, "Operations manager");
  for (const line of [
    "Role: Operations manager", "Industry: Manufacturing", "Team size: 51–200 people",
    "Monthly budget (USD): $2,500–$4,999", "Preferred start: In 2–3 months",
    "Request: " + input.message, "Workflow: Supplier matching", "Self-reported discovery: A referral",
  ]) assert.ok(note.body.split("\n").includes(line), line);
  assert.equal((await send(schedule, { action: "confirm", ticket, start: slot.start })).status, 200);
  assert.equal(meetings.at(-1).contactId, note.targetId);
  for (const field of ["title", "industry", "team", "budget", "timeline", "message"]) {
    assert.ok(!Object.hasOwn(openTicket(ticket), field));
    assert.ok(!JSON.stringify(meetings.at(-1)).includes(input[field].trim()));
  }
});

test("a custom industry and blank optional answers work on the workflow booking page", async () => {
  const result = await send(submit, lead("other.test", {
    source: "app-store", page: "/book", workflow: "review", title: "Director",
    industry: "Other", otherIndustry: " Veterinary care ", message: "Repeated patient data entry",
    team: "", budget: "", timeline: "", discovery: "",
  }));
  assert.equal(result.status, 200);
  assert.ok((await result.json()).ticket);
  assert.match(notes.at(-1).body, /Industry: Veterinary care\n/);
  assert.doesNotMatch(notes.at(-1).body, /Team size:|Monthly budget|Preferred start:|Self-reported/);
});

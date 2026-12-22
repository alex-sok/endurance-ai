import { createHash, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { z } from "zod";
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { nonProduction } from "@/lib/security-store";
import { runRouting } from "@/lib/routing-db";
import { rateLimit } from "@/lib/rate-limit";
import { publicPages } from "@/lib/seo";
import { discoveryOptions, referralLabel, searchEngines } from "@/lib/search-referral";
import { companySizes, industries, monthlyBudgets, startTimes } from "@/lib/booking-intake";

export const CRM = "https://crm.endurancelabs.ai";
export const hosts = { alex: "Alex Sok", ramzy: "Ramzy Azar" } as const;
export type Host = keyof typeof hosts;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\u0000-\u001f<>]*$/);
export const leadSchema = z.object({
  name: text(120).refine((s) => !!s),
  email: z.string().trim().toLowerCase().max(254).email(),
  company: text(160).refine((s) => !!s),
  title: text(100).optional(),
  industry: z.enum(industries).optional(),
  otherIndustry: text(100).optional(),
  team: z.enum(["", ...companySizes]).optional(),
  budget: z.enum(["", ...monthlyBudgets]).optional(),
  timeline: z.enum(["", ...startTimes]).optional(),
  workflow: text(100).optional(),
  message: z.string().trim().max(1000).optional(),
  source: z.enum([
    "brain-os-business",
    "brain-os-enterprise",
    "waitlist-page",
    "meeting",
    "app-store",
    "advisor",
  ]),
  // Attribution is optional and never determines routing or booking access.
  searchEntry: z.object({
    engine: z.enum(searchEngines),
    landing: z.string().refine((path) => Object.hasOwn(publicPages, path)),
  }).optional().catch(undefined),
  discovery: z.enum(discoveryOptions).optional().catch(undefined),
  page: z
    .string()
    .regex(/^\/[a-zA-Z0-9/_\-.]{0,128}$/)
    .optional(),
}).refine((lead) => {
  // The app store also has a short access request outside the booking page.
  if (lead.source !== "meeting" && !(lead.source === "app-store" && lead.page === "/book")) return true;
  return !!(lead.title && lead.industry && lead.message &&
    (lead.industry !== "Other" || lead.otherIndustry));
});
export type Lead = z.infer<typeof leadSchema>;

export function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (process.env.NODE_ENV !== "production") return new URL(request.url).origin === origin;
  const host = request.headers.get("host");
  return (
    !!host &&
    origin === "https://" + host &&
    (host === "endurancelabs.ai" ||
      host === "www.endurancelabs.ai" ||
      host === "test.endurancelabs.ai" ||
      host === process.env.VERCEL_URL)
  );
}

function secret() {
  if (nonProduction && process.env.VERCEL_TARGET_ENV !== "staging") throw new Error("CRM disabled in previews");
  const key = process.env.ENDURANCE_CRM_KEY;
  if (!key) throw new Error("Missing website CRM key");
  return key;
}
const hash = (input: string) => createHash("sha256").update(input).digest("hex");

// A booking may only reference the contact returned by this submission.
// Neither a contact id nor the guest's details belong in a link or cookie.
function ticketKey() {
  return createHash("sha256").update("website-booking-v1\0").update(secret()).digest();
}
const ticketSchema = z.object({
  host: z.enum(["alex", "ramzy"]),
  contactId: z.string().uuid(),
  name: z.string().max(120),
  email: z.string().email(),
  walkthrough: z.boolean().optional(),
  expires: z.number(),
});
export function makeTicket(host: Host, contactId: string, { name, email, source }: Lead) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", ticketKey(), nonce);
  const value = JSON.stringify({ host, contactId, name, email, walkthrough: source === "meeting", expires: Date.now() + 60 * 60_000 });
  return Buffer.concat([nonce, cipher.update(value), cipher.final(), cipher.getAuthTag()]).toString(
    "base64url",
  );
}
export function openTicket(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 2048) return null;
  try {
    const data = Buffer.from(raw, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", ticketKey(), data.subarray(0, 12));
    decipher.setAuthTag(data.subarray(-16));
    const json = Buffer.concat([decipher.update(data.subarray(12, -16)), decipher.final()]);
    const ticket = ticketSchema.parse(JSON.parse(json.toString("utf8")));
    return ticket.expires > Date.now() ? ticket : null;
  } catch {
    return null;
  }
}

// Shared mail providers are never treated as a customer's corporate domain.
const personal =
  /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|fastmail|hey|gmx|mail|pm|comcast|att|verizon|sbcglobal|qq|163)\./;
export function identity(lead: Lead) {
  const mail = lead.email.split("@")[1];
  const domain = personal.test(mail) ? undefined : mail;
  const company = lead.company
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  const key = hash("website-company-v1:" + (domain || company || lead.email));
  const id = [
    key.slice(0, 8),
    key.slice(8, 12),
    "8" + key.slice(13, 16),
    "b" + key.slice(17, 20),
    key.slice(20, 32),
  ].join("-");
  return { domain, id };
}

export async function allowInquiry(lead: Lead) {
  const {id} = identity(lead);
  const allowed = await Promise.all([
    rateLimit("guest:" + lead.email, 8, 3_600_000),
    rateLimit("company:" + id, 40, 3_600_000),
    rateLimit("inquiries:day", 1000, 86_400_000),
  ]);
  return allowed.every(Boolean);
}

// The database sees a keyed company token, not the contact's identifying fields.
async function reserve(id: string) {
  const key = process.env.WEBSITE_ROUTING_SECRET;
  if (!key || key.length<32) throw new Error("Website routing unavailable");
  const token = createHmac("sha256",key).update(id).digest("hex");
  const [r] = await runRouting(sql`select * from web.reserve(${token})`);
  return {token, ...z.object({ host:z.enum(["alex","ramzy"]),pending:z.boolean(),crm_id:z.string().uuid().nullable() }).parse(r)};
}

type Tool = "crm_create_account" | "crm_create_contact" | "crm_add_note";
async function write(tool: Tool, args: Record<string, unknown>, dedup: string) {
  const send = () =>
    fetch(CRM + "/api/v1/tools/" + tool, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(9000),
      headers: {
        Authorization: "Bearer " + secret(),
        "Content-Type": "application/json",
        "Idempotency-Key": "website:" + hash(tool + ":" + dedup),
      },
      body: JSON.stringify(args),
    });
  let response = await send();
  // A new CRM contact can commit before its audit note fails. Replay the
  // identical write once. The CRM looks up the unique email first, so we
  // recover the original contact ID without duplicating it or its inquiry.
  if (tool === "crm_create_contact" && response.status === 500) {
    const failure = await response.json().catch(() => null);
    if (failure?.error?.code === "tool_failed") response = await send();
  }
  if (!response.ok) throw new Error(tool + " HTTP " + response.status);
  const result = (await response.json())?.data;
  if (!result || result.error || result.needsApproval) throw new Error(tool + " declined");
  return result;
}

export async function recordLead(lead: Lead) {
  secret();
  const { domain, id } = identity(lead);
  const route = await reserve(id);
  const actor = route.host + "@endurancelabs.ai";
  const account = route.crm_id ? {accountId:route.crm_id, created:false} : await write(
    "crm_create_account",
    {
      name: lead.company,
      domain,
      on_behalf_of: actor,
    },
    id + ":" + lead.company,
  );
  const accountId = z.string().uuid().parse(account.accountId);
  if (route.pending) {
    await runRouting(sql`select web.finalize(${route.token},${account.created === true},${accountId})`);
  }

  const [firstName, ...family] = lead.name.split(/\s+/);
  const input = {
    firstName,
    lastName: family.join(" ") || "—",
    email: lead.email,
    title: lead.title || undefined,
    accountId,
    on_behalf_of: actor,
  };
  const contact = await write("crm_create_contact", input, JSON.stringify(input));
  const contactId = z.string().uuid().parse(contact.contactId);
  const industry = lead.industry === "Other" ? lead.otherIndustry : lead.industry;
  const body = [
    "Website inquiry · " + lead.source,
    lead.page && "Page: " + lead.page,
    lead.searchEntry && `${referralLabel(lead.searchEntry.engine)}: ${lead.searchEntry.engine} · ${lead.searchEntry.landing}`,
    lead.discovery && "Self-reported discovery: " + lead.discovery,
    "Company: " + lead.company,
    "Name: " + lead.name,
    lead.title && "Role: " + lead.title,
    industry && "Industry: " + industry,
    lead.team && "Team size: " + lead.team,
    lead.budget && "Monthly budget (USD): " + lead.budget,
    lead.timeline && "Preferred start: " + lead.timeline,
    lead.workflow && "Workflow: " + lead.workflow,
    lead.message && "Request: " + lead.message,
  ]
    .filter(Boolean)
    .join("\n");
  const note = await write(
    "crm_add_note",
    { targetType: "contact", targetId: contactId, body },
    contactId + ":" + body + ":" + Math.floor(Date.now() / 3_600_000),
  );
  if (!note.noteId) throw new Error("Inquiry note not recorded");
  return { host: route.host, ticket: makeTicket(route.host, contactId, lead) };
}

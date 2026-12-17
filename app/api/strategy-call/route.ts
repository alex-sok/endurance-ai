import { after } from "next/server";
import { CALENDLY_URL } from "@/lib/conversation-flows";
import { getIP, rateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { asIndustry, asRevenue, runLeadAgent } from "@/lib/lead-agent/run";
import type { Evaluation, LeadInput } from "@/lib/lead-agent/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED_ORIGINS = ["https://endurancelabs.ai", "https://www.endurancelabs.ai"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}

function allowedOrigin(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  const origin = request.headers.get("origin") ?? "";
  return ALLOWED_ORIGINS.includes(origin) || origin.endsWith(".vercel.app");
}

async function storeLead(lead: LeadInput, evaluation: Evaluation | null, status: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const supabase = await createClient(true);
  const summary = evaluation
    ? [
        `Agent ${status}. Tier ${evaluation.tier}. Score ${evaluation.score}.`,
        `Reasons not to send: ${evaluation.reasonsNotToSend.map((reason) => reason.id).join(", ") || "none"}.`,
        `Subject: ${evaluation.email.subject}`,
        evaluation.email.body,
      ].join("\n").slice(0, 4000)
    : `Agent ${status}.`;

  const { error } = await supabase.from("site_leads").insert({
    type: "strategy-call",
    name: lead.name || null,
    email: lead.email || null,
    company: lead.company || null,
    mission: lead.work || null,
    obstacle: lead.role || null,
    stakes: lead.revenueBand,
    internal_challenges: lead.website || null,
    score: evaluation?.score ?? null,
    score_reasoning: summary,
  });
  if (error) console.error("[strategy-call] insert failed:", error.message);
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) return new Response("forbidden", { status: 403 });
  if (!rateLimit(`strategy-call:${getIP(request)}`, 8, 60_000)) {
    return new Response("too many requests", { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response("bad request", { status: 400 });
  }

  // Honeypot. Real submissions leave this empty, and we do not store or research them.
  if (typeof body.fax === "string" && body.fax.trim()) return new Response("ok", { status: 200 });

  const email = clean(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return new Response("invalid email", { status: 400 });

  const lead: LeadInput = {
    name: clean(body.name, 120),
    email,
    company: clean(body.company, 200),
    website: clean(body.website, 300),
    role: clean(body.role, 120),
    industry: asIndustry(clean(body.industry, 40)),
    revenueBand: asRevenue(clean(body.revenueBand, 20)),
    work: clean(body.work, 2000),
    knownCustomerDomains: [],
  };

  after(async () => {
    let evaluation: Evaluation | null = null;
    let status = "skipped";
    try {
      const result = await runLeadAgent(lead, { bookingUrl: CALENDLY_URL });
      status = result.status;
      evaluation = result.evaluation ?? null;
      if (result.status === "error") console.error("[strategy-call] slack:", result.reason);
    } catch (err) {
      status = "error";
      console.error("[strategy-call] agent failed:", err instanceof Error ? err.message : "error");
    }
    try {
      await storeLead(lead, evaluation, status);
    } catch (err) {
      console.error("[strategy-call] store failed:", err instanceof Error ? err.message : "error");
    }
  });

  return new Response("ok", { status: 200 });
}

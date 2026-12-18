import { readJson } from "@/lib/http-security";
import { getIP, rateLimit } from "@/lib/rate-limit";
import { createClient, hasPortalStore } from "@/lib/supabase/server";
import { allowInquiry, leadSchema, recordLead, sameSite } from "@/lib/website-leads";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

export async function POST(request: Request) {
  if (!sameSite(request)) return new Response("Forbidden", { status: 403 });
  if (!await rateLimit("inquiry:" + getIP(request), 5, 60_000))
    return new Response("Try again shortly", { status: 429 });
  if (!request.headers.get("content-type")?.includes("application/json"))
    return new Response(null, { status: 415 });
  const raw = await readJson(request,16384).catch(() => null);
  if (raw?.website) return Response.json({ ok: true });
  const result = leadSchema.safeParse(raw);
  if (!result.success) return new Response("Check your details", { status: 400 });

  const lead = result.data;
  if (!await allowInquiry(lead)) return new Response(null,{status:429});
  try {
    const booking = await recordLead(lead);
    if (process.env.VERCEL_ENV !== "production" && lead.source !== "meeting" && hasPortalStore()) {
      // Only isolated test environments have the optional waitlist mirror.
      // The CRM remains the confirmation boundary for public submissions.
      try {
        const { email, name, company, source } = lead;
        const { error } = await (
          await createClient(true)
        )
          .from("waitlist")
          .insert({ email, name, company, source });
        if (error && error.code !== "23505") console.error("[inquiry] waitlist copy failed", error.code);
      } catch {
        console.error("[inquiry] waitlist unavailable");
      }
    }
    return Response.json({ ok: true, ...booking }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    console.error("[inquiry] CRM submission incomplete");
    return new Response("Please retry", { status: 503 });
  }
}

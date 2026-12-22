import { readJson } from "@/lib/http-security";
import { claim, finish, receipt } from "@/lib/security-store";
import { z } from "zod";
import { getIP, rateLimit } from "@/lib/rate-limit";
import { CRM, openTicket, sameSite } from "@/lib/website-leads";
import { sendBookingEmail } from "@/lib/send-booking-email";

export const dynamic = "force-dynamic";
export const maxDuration = 45;
const options = { headers: { "Cache-Control": "private, no-store" } };
const availability = z.object({
  slotMinutes: z.number().int().positive(),
  slots: z.array(z.object({ start: z.string().datetime(), end: z.string().datetime() })),
});

// Use the CRM's public scheduler for both actions. A visitor cannot change
// the host or attach a meeting to an arbitrary account or contact.
export async function POST(request: Request) {
  if (!sameSite(request)) return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json"))
    return new Response(null, { status: 415 });
  if (!await rateLimit("booking:" + getIP(request), 24, 60_000)) return new Response(null, { status: 429 });
  const body = await readJson(request,16384).catch(() => null);
  const guest = openTicket(body?.ticket);
  if (!guest) return new Response(null, { status: 401 });
  const url = CRM + "/api/book/" + guest.host;
  try {
    if (body.action === "slots") {
      const res = await fetch(url + "/slots", {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) return new Response(null, { status: 502 });
      return Response.json(availability.parse(await res.json()), options);
    }
    const time = z.string().datetime().safeParse(body.start);
    if (body.action !== "confirm" || !time.success || Date.parse(time.data) <= Date.now()) {
      return new Response(null, { status: 400 });
    }
    if (!await rateLimit("confirm:" + getIP(request), 4, 60_000)) return new Response(null, { status: 429 });
    if (!await rateLimit("confirm-guest:"+guest.email, 6, 3_600_000)) return new Response(null,{status:429});
    // Lock across instances, tabs and re-issued tickets. Release only when the
    // scheduler definitively rejected a slot. Leave uncertain writes pending.
    const id = "booking:" + guest.contactId;
    if (!await claim(id, 3_600_000)) {
      const previous = await receipt(id);
      if (previous && previous !== "pending") {
        const saved = JSON.parse(previous);
        if (saved.requested === time.data) return Response.json(saved.event, options);
      }
      return new Response(null,{status:425,headers:options.headers});
    }
    // The CRM rechecks availability under its per-host booking lock.
    // Never retry this POST automatically, since it sends an invitation.
    const res = await fetch(url, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(27_000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName: guest.name,
        guestEmail: guest.email,
        startsAt: time.data,
        contactId: guest.contactId,
      }),
    });
    if (res.status === 409) {
      await finish(id);
      return new Response(null, { status: 409 });
    }
    if (!res.ok) return new Response(null, { status: 502 });
    const event = await res.json();
    if (!event.ok || !event.bookingId) return new Response(null, { status: 502 });
    const confirmed = { ok: true, start: event.startsAt, end: event.endsAt };
    await finish(id,JSON.stringify({requested:time.data,event:confirmed}));
    // Only the original successful booking reaches this point. A mail error
    // must never ask a guest to book again or cause another calendar invite.
    await sendBookingEmail({
      bookingId: event.bookingId,
      host: guest.host,
      name: guest.name,
      email: guest.email,
      walkthrough: guest.walkthrough,
      startsAt: confirmed.start,
      endsAt: confirmed.end,
      timeZone: body.timeZone,
      timezone: event.timezone,
      meetLink: event.meetLink,
      iCalUID: event.iCalUID,
      calendarSummary: event.calendarSummary,
    });
    return Response.json(confirmed,options);
  } catch {
    return new Response(null, { status: 502 });
  }
}

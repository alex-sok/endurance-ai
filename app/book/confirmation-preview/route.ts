import { bookingEmail } from "@/lib/booking-email";
import { sendBookingEmail, stagingEmail } from "@/lib/send-booking-email";
import { equal } from "@/lib/security-store";

export const dynamic = "force-dynamic";

function exampleFile(message: ReturnType<typeof bookingEmail>) {
  const boundary = "endurance-sample-alternative";
  const part = (type: string, body: string) => [
    "--" + boundary,
    "Content-Type: text/" + type + "; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(body.replace(/\r?\n/g, "\r\n")).toString("base64").match(/.{1,76}/g)!.join("\r\n"),
  ];
  return [
    "From: " + message.from,
    "To: Jamie <jamie@example.com>",
    "Reply-To: " + message.replyTo,
    "Subject: [Preview] " + message.subject,
    "MIME-Version: 1.0",
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    "",
    ...part("plain", message.text),
    ...part("html", message.html),
    "--" + boundary + "--",
    "",
  ].join("\r\n");
}

const example = {
  name: "Jamie", walkthrough: true,
  startsAt: "2027-01-13T22:00:00Z", endsAt: "2027-01-13T22:30:00Z",
  timeZone: "America/Los_Angeles",
};

// Read-only, fixed examples. No CRM, calendar, mail delivery or visitor data.
export function GET(request: Request) {
  if (!stagingEmail() && !(process.env.NODE_ENV === "development" && !process.env.VERCEL)) {
    return new Response(null, { status: 404 });
  }
  const params = new URL(request.url).searchParams;
  const host = params.get("host") === "alex" ? "alex" : "ramzy";
  const format = params.get("format");
  const headers = new Headers({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" });
  const message = bookingEmail({ ...example, host }, format === "eml" ? "email" : "browser");
  if (format === "text") {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    return new Response(message.text, { headers });
  }
  if (format === "eml") {
    headers.set("Content-Type", "message/rfc822");
    headers.set("Content-Disposition", `attachment; filename="endurance-${host}-preview.eml"`);
    return new Response(exampleFile(message), { headers });
  }
  const other = host === "alex" ? "Ramzy" : "Alex";
  const review = `<nav style="padding:1em;text-align:center;font:10.5pt/1.8 Arial,sans-serif">
    <strong>Staging preview · No meeting booked</strong><br>
    ${message.subject}<br>
    <a href="?host=${other.toLowerCase()}">View ${other}’s version</a> ·
    <a href="?host=${host}&amp;format=text">Plain text</a> ·
    <a href="?host=${host}&amp;format=eml">Download email</a>
  </nav>`;
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(message.html.replace(/<body[^>]*>/, tag => tag + review), { headers });
}

// Opt-in delivery check for an operator. A fixed internal recipient, sample
// and idempotency key keep this separate from visitor bookings.
export async function POST(request: Request) {
  const token = process.env.BOOKING_EMAIL_TEST_SECRET;
  if (!stagingEmail() || !token || token.length < 32 ||
      !equal(request.headers.get("authorization") || "", "Bearer " + token)) {
    return new Response(null, { status: 404 });
  }
  const ok = await sendBookingEmail({
    ...example, host: "ramzy", email: "alex@endurancelabs.ai",
    bookingId: "sample-" + process.env.VERCEL_GIT_COMMIT_SHA,
  }, true);
  return new Response(null, { status: ok ? 204 : 502 });
}

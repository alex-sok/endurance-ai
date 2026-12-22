import { Resend } from "resend";
import { bookingEmail, type Booking } from "@/lib/booking-email";

type Confirmation = Booking & { email: string; bookingId: string };

export function stagingEmail() {
  return process.env.VERCEL_TARGET_ENV === "staging" && process.env.VERCEL_ENV !== "production";
}

// No outbound email from local development or arbitrary branch deployments.
// The recipient is the guest from the signed ticket, never a client override.
export async function sendBookingEmail(booking: Confirmation) {
  const staging = stagingEmail();
  if (staging) {
    if (!/^(alex|ramzy)(\+[a-z0-9._-]+)?@endurancelabs\.ai$/i.test(booking.email)) return;
  } else if (process.env.VERCEL_ENV !== "production" || process.env.VERCEL_TARGET_ENV !== "production") {
    return;
  }
  const key = process.env.BOOKING_RESEND_API_KEY;
  if (!key) {
    console.warn("[booking] Confirmation sender is not configured");
    return;
  }
  try {
    const resend = new Resend(key);
    const email = bookingEmail(booking);
    if (!email.attachments) console.warn("[booking] Calendar UID unavailable, sending confirmation only");
    if (staging) email.subject = "[Staging] " + email.subject;
    const idempotencyKey = "booking-confirmation/" + booking.bookingId;
    // Bound the wait, including a single safe retry for a transient failure.
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data, error } = await resend.emails.send(
        { ...email, to: [booking.email] },
        { idempotencyKey, signal: AbortSignal.timeout(2500) },
      );
      if (data?.id) return;
      if (error?.statusCode && error.statusCode < 500) break;
    }
    console.error("[booking] Confirmation email not accepted");
  } catch {
    // Provider errors may include addresses, calendar details or credentials.
    console.error("[booking] Confirmation email unavailable");
  }
}

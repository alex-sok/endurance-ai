import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hosts, type Host } from "@/lib/website-leads";
import { clock, zoneLabel } from "@/app/book/dates";

export type Booking = {
  host: Host;
  name: string;
  walkthrough?: boolean;
  startsAt: string;
  endsAt: string;
  timeZone?: unknown;
  timezone?: unknown; // CRM host time zone, used by clients without a zone picker.
  meetLink?: unknown;
};

// Email clients cannot load the site's stylesheet. Resolve its palette once
// and inline the values in a fluid, single-column email.
let palette: string | undefined;
function brand(token: string, fallback: string) {
  if (palette === undefined) {
    try {
      palette = readFileSync(join(process.cwd(), "public/assets/brand.css"), "utf8");
    } catch {
      palette = "";
    }
  }
  return palette.match(new RegExp(`--brand-${token}:\\s*(#[a-f0-9]+);`, "i"))?.[1] ?? fallback;
}

function validZone(value: unknown) {
  if (typeof value !== "string" || value.length > 80) return;
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return;
  }
}

function timing(booking: Booking) {
  const zone = validZone(booking.timeZone) ?? validZone(booking.timezone) ?? "UTC";
  const start = Date.parse(booking.startsAt);
  const end = Date.parse(booking.endsAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw Error("Invalid booking time");
  const day = new Intl.DateTimeFormat("en-US", { timeZone: zone, dateStyle: "full" });
  const time = clock(zone, true);
  const first = zoneLabel(zone, start), last = zoneLabel(zone, end);
  const until = day.format(start) === day.format(end) ? "" : day.format(end) + ", ";
  const range = `${time.format(start)}${first === last ? "" : " " + first} – ${until}${time.format(end)}`;
  return { day: day.format(start), range, zone: last };
}

export function bookingEmail(booking: Booking, sample?: "browser" | "email") {
  const host = hosts[booking.host];
  const replyTo = booking.host + "@endurancelabs.ai";
  const first = booking.name.trim().split(/\s+/)[0];
  const greeting = /^[\p{L}\p{M}’'-]{1,36}$/u.test(first) ? `Hi ${first},` : "Hello,";
  const subject = booking.walkthrough
    ? "Your Endurance walkthrough is confirmed"
    : "Your meeting with Endurance is confirmed";
  const title = `You’re booked with ${host}.`;
  const { day, range, zone } = timing(booking);
  const meet = sample ? "https://meet.google.com/" : typeof booking.meetLink === "string" &&
    /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(booking.meetLink)
    ? booking.meetLink : null;
  const calendar = meet
    ? "You’ll also find this link in your calendar invitation."
    : "Look for a separate calendar invitation with the meeting details.";
  const paragraphs = booking.walkthrough ? [
    "A finished job gives us a small advantage. We know how it turned out.",
    "Let’s go back to a decision your team made along the way. Given only what you knew then, what could brainOS have done? How would you check its work?",
    "A description is enough. No files or preparation needed.",
  ] : [
    "What’s one thing you’d like to know by the end of our conversation? We’ll start there.",
    "You can tell me when we meet or reply here if you’d like me to think it over first.",
  ];
  const change = "Need a different time? Reply to this email and I’ll help you find one.";
  const signature = "Co-founder, Endurance";
  const text = [
    title, `${day}\n${range}\n${zone}`, meet && "Join Google Meet\n" + meet,
    calendar, greeting, ...paragraphs, host + "\n" + signature, change,
  ].filter(Boolean).join("\n\n");
  const ink = brand("ink", "black"), paper = brand("paper", "white");
  const canvas = brand("canvas", "whitesmoke"), rule = brand("rule", "lightgray");
  const muted = brand("muted", "dimgray"), brown = brand("deep", "saddlebrown");
  const logo = (sample === "browser" ? "" : "https://endurancelabs.ai") + "/assets/endurance-logo-white.png";
  const small = `font-size:0.875em;line-height:1.5;color:${muted}`;
  const inset = "padding:5% 7%";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${subject}</title></head>
<body style="margin:0;background:${canvas};color:${ink};font-family:Arial,Helvetica,sans-serif">
<p style="display:none;max-height:0;overflow:hidden;mso-hide:all">${day} · ${range} · ${zone} with ${host}.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${canvas}"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${paper}" style="max-width:37em;margin:0 auto;text-align:left;font-size:12pt;line-height:1.55;color:${ink}">
<tr><td bgcolor="${ink}" style="${inset};color:${paper}">
<img src="${logo}" alt="Endurance" width="144" height="25" style="display:block;border:0;color:${paper}">
</td></tr>
<tr><td style="${inset}">
<h1 style="font:normal 1.9em/1.15 Georgia,serif;margin:0 0 0.7em">${title}</h1>
<p style="margin:0"><strong>${day}</strong><br>${range}<br><small style="${small}">${zone}</small></p>
${meet ? `<p style="margin:1.3em 0 0"><a href="${meet}" style="display:inline-block;background:${brown};color:${paper};font-weight:bold;text-decoration:none;padding:0.7em 1.25em;border-radius:0.4em">Join Google Meet</a></p>` : ""}
<p style="${small};margin:0.85em 0 0">${calendar}</p>
</td></tr>
<tr><td style="${inset};border-top:1pt solid ${rule}">
<p style="margin:0 0 1em">${greeting}</p>
${paragraphs.map(line => `<p style="margin:0 0 1em">${line}</p>`).join("\n")}
<p style="margin:1.5em 0 0"><strong>${host}</strong><br><small style="${small}">${signature}</small></p>
</td></tr>
<tr><td style="${inset};border-top:1pt solid ${rule}">
<p style="${small};margin:0">${change}</p>
</td></tr>
</table></td></tr></table></body></html>`;
  return { from: "Endurance <notifications@endurancelabs.ai>", replyTo, subject, html, text };
}

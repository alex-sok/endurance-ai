import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hosts, type Host } from "@/lib/website-leads";
import { calendarAttachment } from "@/lib/booking-calendar";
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
  iCalUID?: unknown;
  calendarSummary?: unknown;
};

// Email clients cannot load the site's stylesheet. Resolve its palette once
// and inline the values in a fluid, single-column email.
let palette: string | undefined;
function brand(token: string, fallback: string) {
  if (palette === undefined) {
    try {
      palette = readFileSync(join(process.cwd(), "public/assets/landing.css"), "utf8") +
        readFileSync(join(process.cwd(), "public/assets/product-modules.css"), "utf8");
    } catch {
      palette = "";
    }
  }
  return palette.match(new RegExp(`--${token}:\\s*(#[a-f0-9]{6});`, "i"))?.[1] ?? fallback;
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
  const month = new Intl.DateTimeFormat("en-US", { timeZone: zone, month: "short" }).format(start);
  const date = new Intl.DateTimeFormat("en-US", { timeZone: zone, day: "numeric" }).format(start);
  return { day: day.format(start), range, zone: last, month, date };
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
  const { day, range, zone, month, date } = timing(booking);
  const meet = sample ? "https://meet.google.com/" : typeof booking.meetLink === "string" &&
    /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(booking.meetLink)
    ? booking.meetLink : null;
  const file = calendarAttachment(booking, host, meet);
  const calendar = file
    ? "If the meeting isn’t on your calendar, open the attached .ics file."
    : meet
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
  const page = brand("page", "black"), ink = brand("ink", "white");
  const panel = brand("panel", "black"), sheet = brand("pm-sheet", "dimgray");
  const rule = brand("pm-control", "dimgray"), accent = brand("orange", "lightsalmon");
  const soft = brand("soft", "whitesmoke"), muted = brand("pm-secondary", "silver");
  const assets = (sample === "browser" ? "" : "https://endurancelabs.ai") + "/assets";
  const initials = host.split(" ").map(part => part[0]).join("");
  const font = "Geist,'Helvetica Neue',Helvetica,Arial,sans-serif";
  const small = `font-size:10.5pt;line-height:1.5;color:${muted}`;
  const table = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<title>${subject}</title></head>
<body bgcolor="${panel}" style="margin:0;background-color:${panel};color:${ink};font-family:${font}">
<p style="display:none;max-height:0;overflow:hidden;mso-hide:all">${day} · ${range} · ${zone} with ${host}.</p>
<table ${table} width="100%" bgcolor="${panel}"><tr><td align="center">
<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
<table ${table} width="100%" bgcolor="${page}" style="max-width:37.5em;margin:0 auto;text-align:left;font:12pt/1.55 ${font};color:${ink}">
<tr><td style="padding:5% 7% 0">
<table ${table} width="100%"><tr>
<td valign="middle"><img src="${assets}/endurance-logo-white.png" alt="Endurance" width="126" height="22" style="display:block;border:0;color:${ink}"></td>
<td align="right" valign="middle" style="font:10pt/1.35 ${font};color:${muted}">${booking.walkthrough ? "brainOS walkthrough" : "Meeting confirmation"}</td>
</tr></table></td></tr>
<tr><td style="padding:7% 7% 6%">
<h1 style="font:500 25pt/1.12 ${font};letter-spacing:-0.045em;color:${ink};margin:0 0 0.85em">You’re booked with <strong style="font-weight:inherit;white-space:nowrap">${host}.</strong></h1>
<table ${table} width="100%"><tr>
<td width="62" valign="middle" aria-hidden="true">
<table ${table} width="62" bgcolor="${sheet}" style="border-radius:0.7em"><tr>
<td align="center" height="66" style="font:500 20pt/1.12 ${font};letter-spacing:-0.035em;color:${ink}">
<strong style="display:block;font:600 9pt/1.45 ${font};letter-spacing:0.09em;color:${accent}">${month.toUpperCase()}</strong>${date}
</td></tr></table></td>
<td valign="middle" style="padding-left:4%;font:12pt/1.5 ${font};color:${soft}">
<strong style="display:inline-block;text-wrap:balance;color:${ink};font-weight:600;letter-spacing:-0.02em">${day}</strong><br>${range}<br><small style="${small}">${zone}</small>
</td></tr></table>
${meet ? `<table ${table}><tr><td style="padding-top:1.55em">
<table ${table}><tr><td bgcolor="${ink}" align="center" style="border-radius:3em;mso-padding-alt:11pt 18pt">
<a href="${meet}" style="display:inline-block;white-space:nowrap;padding:0.85em 1.5em;border-radius:3em;background-color:${ink};color:${page};font:600 11.5pt/1.35 ${font};letter-spacing:-0.015em;text-decoration:none">Join Google Meet&nbsp;&nbsp;↗</a>
</td></tr></table></td></tr></table>` : ""}
<p style="${small};margin:1em 0 0">${calendar}</p>
</td></tr>
<tr><td style="padding:0 7%">
<table ${table} width="100%"><tr><td style="padding:6% 0 0;border-top:1pt solid ${rule};font:12pt/1.6 ${font};letter-spacing:-0.01em;color:${soft}">
<p style="margin:0 0 1em;color:${ink}">${greeting}</p>
${paragraphs.map(line => `<p style="margin:0 0 1em;text-wrap:pretty">${line}</p>`).join("\n")}
<table ${table} style="margin-top:1.55em"><tr>
<td aria-hidden="true" width="42" height="42" align="center" bgcolor="${sheet}" style="border-radius:50%;font:500 10pt/1 ${font};color:${ink}">${initials}</td>
<td style="padding-left:0.85em;font:12pt/1.35 ${font};color:${ink}"><strong style="font-weight:600">${host}</strong><br><small style="${small}">${signature}</small></td>
</tr></table>
<p style="${small};margin:1.9em 0 0;padding:1.35em 0;text-wrap:pretty;border-top:1pt solid ${rule}">${change}</p>
</td></tr></table>
</td></tr>
<tr><td style="font-size:0;line-height:0">
<img src="${assets}/home/waterfront.webp" width="600" alt="" style="display:block;width:100%;height:auto;border:0">
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return {
    from: "Endurance <notifications@endurancelabs.ai>", replyTo, subject, html, text,
    attachments: file ? [file] : undefined,
  };
}

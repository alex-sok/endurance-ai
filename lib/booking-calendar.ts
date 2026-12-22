import ICAL from "ical.js";
import type { Booking } from "@/lib/booking-email";

// This is an importable copy of Google's event. Google alone sends the
// invitation and handles RSVPs, so omit METHOD and scheduling participants.
export function calendarAttachment(booking: Booking, host: string, meet: string | null) {
  const uid = booking.iCalUID;
  // Never invent a second identity for a meeting with an existing invitation.
  if (typeof uid !== "string" || !/^[a-z0-9][a-z0-9._+@-]{0,254}$/i.test(uid)) return;
  const title = typeof booking.calendarSummary === "string" &&
    /^[^\u0000-\u001f\u007f<>]{1,512}$/u.test(booking.calendarSummary)
    ? booking.calendarSummary.trim() : "";
  const calendar = new ICAL.Component("vcalendar");
  calendar.updatePropertyWithValue("prodid", "-//Endurance//Website bookings//EN");
  calendar.updatePropertyWithValue("version", "2.0");
  const event = new ICAL.Event();
  calendar.addSubcomponent(event.component);
  event.uid = uid;
  event.summary = title || `Meeting with ${host}`;
  event.component.updatePropertyWithValue("dtstamp", ICAL.Time.fromJSDate(new Date(), true));
  event.startDate = ICAL.Time.fromJSDate(new Date(booking.startsAt), true);
  event.endDate = ICAL.Time.fromJSDate(new Date(booking.endsAt), true);
  event.component.updatePropertyWithValue("status", "CONFIRMED");
  event.description = `Endurance with ${host}`;
  if (meet) {
    event.location = meet;
    event.component.updatePropertyWithValue("url", meet);
    event.description += "\n\nJoin Google Meet\n" + meet;
  }
  return {
    filename: "endurance.ics",
    contentType: "text/calendar",
    content: Buffer.from(calendar.toString() + "\r\n"),
  };
}

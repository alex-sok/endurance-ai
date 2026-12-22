"use client";

import { useEffect, useRef, useState } from "react";
import { trackDiscovery } from "./discovery";
import { DemoCalendar } from "../book/demo-calendar";
import { ArrowUpRight, CalendarDays, Check, ChevronDown, Clock3, Globe2 } from "lucide-react";

export type Meeting = { host: "alex" | "ramzy"; ticket: string };
const names = { alex: "Alex Sok", ramzy: "Ramzy Azar" };
export type Slot = { start: string; end: string };
export type BookingState = "loading" | "ready" | "confirming" | "done" | "unavailable" | "uncertain";

export function Booking({
  meeting,
  onClose,
  dialog,
  expanded,
}: {
  meeting: Meeting;
  onClose?: () => void;
  dialog: boolean;
  expanded: boolean;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [minutes, setMinutes] = useState(30);
  const [day, setDay] = useState("");
  const [selected, select] = useState("");
  const [state, setState] = useState<BookingState>("loading");
  const [refresh, setRefresh] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const name = names[meeting.host];
  const nativeUrl = "https://crm.endurancelabs.ai/book/" + meeting.host;
  const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });
  const timeLabel = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const dayOf = (start: string) => dateLabel.format(new Date(start));
  const times = slots.filter((s) => dayOf(s.start) === day);
  const dates = Array.from(new Set(slots.map((s) => dayOf(s.start))));
  const chosen = slots.find((s) => s.start === selected);
  const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: "long" })
    .formatToParts(selected || times.length ? new Date(selected || times[0].start) : new Date())
    .find((part) => part.type === "timeZoneName")?.value;

  useEffect(() => {
    heading.current?.focus();
    const controller = new AbortController();
    fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ action: "slots", ticket: meeting.ticket }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data: { slots: Slot[]; slotMinutes: number } = await res.json();
        if (controller.signal.aborted) return;
        const available = data.slots.filter((slot) => Date.parse(slot.start) > Date.now());
        if (!available.length) throw new Error();
        setSlots(available);
        setMinutes(data.slotMinutes);
        setDay(
          new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(
            new Date(available[0].start),
          ),
        );
        setState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("unavailable");
      });
    return () => controller.abort();
  }, [meeting.ticket, refresh]);

  async function confirm(timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
    if (!selected || state !== "ready") return;
    setState("confirming");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", ticket: meeting.ticket, start: selected, timeZone }),
      });
      if (res.status === 409) {
        select("");
        setSlots([]);
        setState("loading");
        setRefresh((n) => n + 1);
        return;
      }
      if (res.status === 401 || res.status === 429) {
        setState("unavailable");
        return;
      }
      if (!res.ok || !(await res.json()).ok) throw new Error();
      trackDiscovery("booking-confirmed");
      setState("done");
      heading.current?.focus();
    } catch {
      setState("uncertain");
    }
  }

  if (expanded) {
    return (
      <DemoCalendar
        name={name} nativeUrl={nativeUrl} minutes={minutes} slots={slots}
        state={state} refreshed={refresh > 0} chosen={chosen} select={select}
        confirm={confirm} onClose={onClose}
      />
    );
  }

  const done = state === "done";
  const busy = state === "confirming";
  return (
    <div className="el-inquiry el-calendar">
      <p className="el-kicker">
        <Check size={15} />
        {done ? "Meeting confirmed" : "Request received"}
      </p>
      <h2 id={dialog ? "inquiry-heading" : undefined} ref={heading} tabIndex={-1} aria-live="polite">
        {done ? "You’re booked with " + name + "." : "Book a time with " + name + "."}
      </h2>
      <div className="el-spec">
        <span>
          <Clock3 size={15} />
          {minutes} min
        </span>
        <span>
          <Globe2 size={15} />
          {zone || "Local time"}
        </span>
      </div>
      {done && chosen ? (
        <div role="status" className="el-summary">
          <strong>
            {day} · {timeLabel.format(new Date(chosen.start))} – {timeLabel.format(new Date(chosen.end))}
          </strong>
          <p>Check your email for the Google Calendar invitation.</p>
        </div>
      ) : (
        <>
          {state === "loading" && (
            <p role="status" className="el-message">
              Checking live availability…
            </p>
          )}
          {refresh > 0 && state === "ready" && (
            <p role="status">That time just filled up. Choose another time below.</p>
          )}
          {(state === "ready" || busy) && (
            <>
              <label className="el-day">
                <CalendarDays size={17} />
                <select
                  aria-label="Meeting date"
                  value={day}
                  disabled={busy}
                  onChange={(e) => {
                    setDay(e.target.value);
                    select("");
                  }}
                >
                  {dates.map((date) => (
                    <option value={date} key={date}>
                      {date}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </label>
              <div className="el-times" role="group" aria-label="Meeting times">
                {times.map((slot) => (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={busy}
                    aria-pressed={selected === slot.start}
                    onClick={() => select(slot.start)}
                  >
                    {timeLabel.format(new Date(slot.start))}
                  </button>
                ))}
              </div>
              <button className="el-submit" type="button" disabled={busy || !selected} onClick={() => confirm()}>
                {busy
                  ? "Booking…"
                  : selected
                    ? "Confirm " + timeLabel.format(new Date(selected))
                    : "Choose a time"}
              </button>
            </>
          )}
          {state === "uncertain" && (
            <p className="el-message" role="alert">
              We couldn’t confirm the booking. Check your email for an invitation before choosing another
              time.
            </p>
          )}
          {state === "unavailable" && (
            <p className="el-message" role="status">
              We saved your request. Open {name.split(" ")[0]}’s calendar to check for more times.
            </p>
          )}
          <a className="el-calendar-link" href={nativeUrl} target="_blank" rel="noreferrer">
            Open full calendar <ArrowUpRight size={14} />
          </a>
        </>
      )}
      {onClose ? (
        <button type="button" className="el-skip" disabled={busy} onClick={onClose}>
          {done ? "Done" : "Skip for now"}
        </button>
      ) : (
        <a className="el-skip" href="/demos">
          {done ? "Explore demos" : "Explore demos instead"}
        </a>
      )}
    </div>
  );
}

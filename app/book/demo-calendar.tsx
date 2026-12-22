import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Clock3, LoaderCircle } from "lucide-react";
import type { BookingState, Slot } from "../experience/booking";
import { clock, zoneLabel } from "./dates";
import { TimePicker } from "./time-picker";
import styles from "./demo.module.css";

type Props = {
  name: string;
  minutes: number;
  slots: Slot[];
  chosen?: Slot;
  nativeUrl: string;
  state: BookingState;
  refreshed: boolean;
  select: (start: string) => void;
  confirm: (timeZone: string) => void;
  onClose?: () => void;
};

// Host selection, availability and confirmation stay in the shared CRM flow.
// Use instants for display and pass the original CRM timestamp back unchanged.
export function DemoCalendar({ name, minutes, slots, chosen, nativeUrl, state, refreshed, select, confirm, onClose }: Props) {
  const [zone, setZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [twelveHour, setTwelveHour] = useState(true);
  const [anchor, setAnchor] = useState<number>();
  const heading = useRef<HTMLHeadingElement>(null);
  const starts = useMemo(() => slots.map(slot => Date.parse(slot.start)).sort((a, b) => a - b), [slots]);
  const time = clock(zone, twelveHour);
  const busy = state === "confirming";
  const done = state === "done";
  const showReview = chosen && (state === "ready" || busy || done);
  useEffect(() => {
    if (state !== "confirming") heading.current?.focus();
  }, [state, chosen]);

  return (
    <div className={styles.scheduler}>
      <header className={styles.host}>
        <span className={styles.avatar} aria-hidden>{name.split(" ").map(part => part[0]).join("")}</span>
        <div className={styles.person}>
          <h2 id={onClose ? "inquiry-heading" : undefined} tabIndex={-1} ref={heading}>{name}</h2>
          <span>Co-founder · Endurance</span>
        </div>
        <span className={styles.meta}><Clock3 size={17} aria-hidden />{minutes} min</span>
      </header>
      {state === "loading" && (
        <p className={styles.status} role="status">
          <LoaderCircle className={styles.spin} aria-hidden /> Checking live availability…
        </p>
      )}
      {state === "unavailable" && (
        <p className={styles.status} role="status">
          We saved your request. Open {name.split(" ")[0]}’s calendar to check for more times.
        </p>
      )}
      {state === "uncertain" && (
        <p className={styles.status} role="alert">
          We couldn’t confirm the booking. Check your email for an invitation before choosing another time.
        </p>
      )}
      {showReview ? (
        <div className={styles.details}>
          {done ? <CalendarCheck className={styles.confirmIcon} aria-hidden /> : (
            <button type="button" className={styles.back} disabled={busy} onClick={() => select("")}>
              <ArrowLeft size={16} aria-hidden /> Change time
            </button>
          )}
          <h3 aria-live="polite">{done ? `You’re booked with ${name}.` : "Review your booking"}</h3>
          <p className={styles.summary}>
            {new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: zone }).format(new Date(chosen.start))}
            {" · "}<span>{time.format(new Date(chosen.start))} – {time.format(new Date(chosen.end))}</span>
            <br />{zoneLabel(zone, Date.parse(chosen.start))}
          </p>
          {done ? (
            <p role="status" className={styles.receipt}>Check your email for the Google Calendar invitation.</p>
          ) : (
            <button className={styles.primary} type="button" disabled={busy} onClick={() => confirm(zone)}>
              {busy ? "Booking…" : "Confirm booking"}
              {busy ? <LoaderCircle className={styles.spin} aria-hidden /> : <ArrowRight size={17} aria-hidden />}
            </button>
          )}
        </div>
      ) : state === "ready" && (
        <>
          {refreshed && <p role="status" className={styles.notice}>That time just filled up. Choose another time below.</p>}
          <TimePicker
            starts={starts} zone={zone} changeZone={setZone}
            anchor={anchor && starts.includes(anchor) ? anchor : starts[0]} changeDay={setAnchor}
            twelveHour={twelveHour} changeFormat={setTwelveHour}
            choose={start => {
              const slot = slots.find(slot => Date.parse(slot.start) === start);
              if (slot) select(slot.start);
            }}
          />
        </>
      )}
      <div className={styles.actions}>
        {!done && <a className={styles.direct} href={nativeUrl} target="_blank" rel="noreferrer">
          Open full calendar <ArrowUpRight size={14} aria-hidden />
        </a>}
        {onClose ? (
          <button type="button" disabled={busy} onClick={onClose}>{done ? "Done" : "Skip for now"}</button>
        ) : <a href="/demos">{done ? "Explore demos" : "Explore demos instead"}</a>}
      </div>
    </div>
  );
}

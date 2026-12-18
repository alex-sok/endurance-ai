import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Globe2 } from "lucide-react";
import { useMemo } from "react";
import { calendarLabel, clock, dayGroups, zoneLabel } from "./dates";
import styles from "./demo.module.css";

type PickerProps = {
  starts: number[];
  zone: string;
  changeZone: (zone: string) => void;
  anchor: number;
  changeDay: (time: number) => void;
  twelveHour: boolean;
  changeFormat: (twelveHour: boolean) => void;
  choose: (time: number) => void;
};

export function TimePicker({
  starts, zone, changeZone, anchor, changeDay, twelveHour, changeFormat, choose,
}: PickerProps) {
  const { date, days } = useMemo(() => dayGroups(starts, zone), [starts, zone]);
  const zones = useMemo(() => {
    const supported = Intl.supportedValuesOf?.("timeZone") ?? [
      "America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York",
      "Europe/London", "Europe/Paris", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney",
    ];
    return Array.from(new Set(["UTC", ...supported, zone]));
  }, [zone]);
  const selected = date.format(anchor);
  const month = selected.slice(0, 7);
  const first = new Date(month + "-01");
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const today = date.format(new Date());
  const available = [...days.keys()];
  const previousMonth = available.filter(day => day.slice(0, 7) < month).at(-1);
  const nextMonth = available.find(day => day.slice(0, 7) > month);
  const times = days.get(selected)!;
  const nextDay = times.length <= 2 ? available.find(day => day > selected) : undefined;
  // Keep the second date visible next to all of its preview slots. The link
  // selects the full day without mixing two dates in a scrolling list.
  const preview = nextDay ? days.get(nextDay)!.slice(0, 5 - times.length) : [];
  const time = clock(zone, twelveHour);
  const fullDay = (day: string) => calendarLabel(day, { dateStyle: "full" });
  const shortDay = (day: string) => calendarLabel(day, { weekday: "short", month: "short", day: "numeric" });
  function go(day: string) {
    changeDay(days.get(day)![0]);
  }
  function slotButton(start: number) {
    return (
      <button type="button" key={start} id={`slot-${start}`}
        aria-label={`${time.format(start)}, ${shortDay(date.format(start))}`}
        onClick={() => { changeDay(start); choose(start); }}>
        {time.format(start)} <ArrowRight size={16} aria-hidden />
      </button>
    );
  }

  return (
    <div className={styles.picker}>
      <section className={styles.calendar} aria-label="Choose a date">
        <div className={styles.columnHead}>
          <h2 aria-live="polite">{calendarLabel(month + "-01", { month: "long", year: "numeric" })}</h2>
          <div className={styles.arrows}>
            <button type="button" aria-label="Previous available month" disabled={!previousMonth}
              onClick={() => previousMonth && go(previousMonth)}><ChevronLeft /></button>
            <button type="button" aria-label="Next available month" disabled={!nextMonth}
              onClick={() => nextMonth && go(nextMonth)}><ChevronRight /></button>
          </div>
        </div>
        <div className={styles.dates}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day =>
            <span key={day} aria-hidden>{day}</span>
          )}
          {Array.from({ length: count }, (_, index) => {
            const day = `${month}-${String(index + 1).padStart(2, "0")}`;
            return (
              <button key={day} style={index === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
                type="button" disabled={!days.has(day)} aria-pressed={day === selected}
                aria-current={day === today ? "date" : undefined}
                aria-label={fullDay(day)} onClick={() => go(day)}>
                {index + 1}
              </button>
            );
          })}
        </div>
        <label className={styles.timezone}>
          <Globe2 size={16} aria-hidden />
          <span>{zoneLabel(zone, anchor)}</span>
          <ChevronDown size={14} aria-hidden />
          <select aria-label="Time zone" value={zone} onChange={event => changeZone(event.target.value)}>
            {zones.map(tz => <option key={tz} value={tz}>{tz.replaceAll("_", " ")}</option>)}
          </select>
        </label>
      </section>
      <section className={styles.times} aria-label="Choose a time">
        <div className={styles.columnHead}>
          <h2 aria-live="polite">{shortDay(selected)}</h2>
          <div className={styles.format} role="group" aria-label="Time format">
            {[true, false].map(value =>
              <button type="button" key={String(value)} aria-pressed={value === twelveHour}
                onClick={() => changeFormat(value)}>{value ? "12h" : "24h"}</button>
            )}
          </div>
        </div>
        <div className={styles.list} key={selected + zone}>
          {times.map(slotButton)}
          {nextDay && (
            <>
              <h3>
                <button type="button" onClick={() => go(nextDay)} aria-label={`See all times on ${fullDay(nextDay)}`}>
                  {shortDay(nextDay)}
                  <span>View day <ArrowRight size={14} aria-hidden /></span>
                </button>
              </h3>
              {preview.map(slotButton)}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

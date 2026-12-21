"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Calculator, RotateCcw, X } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { WORKING_DAYS, WORKING_WEEKS, weeklyTaskHours } from "../brain-os/use-cases/time-savings";

const defaults = { people: 10, tasks: 3, minutes: 5, rate: 40 };
const hours = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function estimate({ people, tasks, minutes }: typeof defaults) {
  const weekly = weeklyTaskHours(people, tasks, minutes);
  const totalMinutes = Math.round(weekly * 60);
  return {
    people, daily: tasks * minutes, annual: weekly * WORKING_WEEKS,
    h: Math.floor(totalMinutes / 60), m: totalMinutes % 60,
  };
}

function timeBack({ h, m }: ReturnType<typeof estimate>) {
  if (!h) return `${m} extra minutes`;
  if (m % 15 === 0) {
    const value = h + m / 60;
    return value === 1 ? "one extra hour" : `${value.toLocaleString("en-US")} extra hours`;
  }
  return `${hours.format(h)} extra ${h === 1 ? "hour" : "hours"} and ${m} minutes`;
}

function Walkthrough({ savings, inDialog = false }: { savings: ReturnType<typeof estimate>; inDialog?: boolean }) {
  return (
    <div className="pm-walkthrough">
      <p>{savings.h || savings.m
        ? <>What would your team do with <strong>{timeBack(savings)}</strong> a week?</>
        : "Which tasks take up the most time each week?"}</p>
      <p>We’ll help you check the estimate against a job you’ve finished.</p>
      <a className={inDialog ? "btn" : "inline"} href="/book" data-workflow="Time savings estimate" onClick={event => {
        if (inDialog && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.currentTarget.closest("dialog")?.close();
        }
      }}>Book a walkthrough <ArrowRight aria-hidden="true"/></a>
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, display, onChange }: {
  label: string; value: number; min: number; max: number; step?: number;
  display?: string; onChange: (value: number) => void;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="pm-slider">
      <label htmlFor={id}>{label}</label>
      <span aria-hidden="true">{display ?? value}</span>
      <input type="range" id={id} min={min} max={max} step={step} value={value}
        aria-valuetext={display} onChange={event => onChange(event.currentTarget.valueAsNumber)}
        style={{ backgroundSize: `${fill}% 3px, 100% 3px` }}/>
    </div>
  );
}

function ClockUnit({ value, previous, unit }: { value: number; previous?: number; unit: string }) {
  const digits = String(value).padStart(2, "0");
  const from = previous === undefined ? "" : String(previous).padStart(2, "0");
  const flip = previous === undefined ? "intro" : previous !== value ? "change" : undefined;
  return (
    <span className="pm-clock-unit" data-length={digits.length}>
      {/* The old top folds away, then the new bottom falls over the old bottom. */}
      <span className="pm-flap" key={digits} data-flip={flip}>
        <span>{digits}</span>
        {flip && <>
          <span className="pm-old-top" data-size={from.length} aria-hidden="true" data-digits={from}/>
          <span className="pm-old-bottom" data-size={from.length} aria-hidden="true" data-digits={from}/>
        </>}
        <span aria-hidden="true" data-digits={digits}/>
      </span>
      <span className="pm-unit-label">{unit}</span>
    </span>
  );
}

export function Growth() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [inputs, setInputs] = useState(defaults);
  // The calculator previews edits immediately. The clock commits them on dialog close.
  const preview = estimate(inputs);
  const [clock, setClock] = useState<{ current: typeof preview; previous?: typeof preview }>({ current: preview });
  const { people, daily, h: shownHours, m: shownMinutes } = clock.current;
  const { h, m, annual } = preview;
  const duration = [h && `${hours.format(h)}h`, m && `${m}m`].filter(Boolean).join(" ") || "0m";
  const update = (key: keyof typeof defaults) => (value: number) =>
    setInputs(previous => ({ ...previous, [key]: value }));

  function openCalculator(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget;
    dialog.current?.showModal();
  }

  function closeCalculator() {
    setClock({ previous: clock.current, current: preview });
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <section className="pm-section pm-growth" id="growth" aria-labelledby="growth-title">
      <div className="pm-width">
        <div className="story">
          <h2 id="growth-title">When do you stop the clock?</h2>
          <p className="lead">When the estimate is ready to send. If a ten-minute estimate takes one minute to draft and four to check, you’ve saved five.</p>
          <p className="lead">Our goal is to show a return on one task in 90 days, counting software, setup and review.</p>
          <button type="button" className="quiet pm-estimate" aria-haspopup="dialog" aria-controls="savings-dialog"
            onClick={openCalculator}>
            <Calculator aria-hidden="true"/>Estimate time savings
          </button>
          <GuideLink className="inline" href="/tools/ai-agent-roi">Compare savings with costs <ArrowRight aria-hidden="true"/></GuideLink>
          <GuideLink className="inline" href="/tools">Find your industry calculator</GuideLink>
          <GuideLink className="inline" href="/research/workflow-costs">See four cost examples</GuideLink>
        </div>
        <figure className="pm-weekly">
          <button type="button" className="pm-clock" aria-haspopup="dialog" aria-controls="savings-dialog"
            onClick={openCalculator} title="Open time savings calculator">
            <Stack as="span" className="pm-clock-title" gap={0}>Weekly savings estimate</Stack>
            <span className="pm-clock-face">
              <ClockUnit value={shownHours} previous={clock.previous?.h} unit="Hours"/>
              <span className="pm-clock-dots"/>
              <ClockUnit value={shownMinutes} previous={clock.previous?.m} unit="Minutes"/>
            </span>
          </button>
          <figcaption>
            {clock.previous ? <Walkthrough savings={clock.current}/> : <>
              <strong>{people} {people === 1 ? "person" : "people"}</strong> saving{" "}
              <strong>{daily} {daily === 1 ? "minute" : "minutes"} a day</strong>{people > 1 && " each"} for {WORKING_DAYS} days.
            </>}
          </figcaption>
        </figure>
        <dialog ref={dialog} className="pm-estimator" id="savings-dialog" aria-labelledby="savings-title"
          onClose={closeCalculator}
          onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
          <div className="pm-estimator-body">
            <header>
              <h2 id="savings-title">Estimate time savings</h2>
              <button className="close" type="button" aria-label="Close calculator" onClick={() => dialog.current?.close()}>
                <X aria-hidden="true"/>
              </button>
            </header>
            <dl className="pm-estimate-results" aria-live="polite" aria-atomic="true">
              <div><dt>Time saved per week</dt><dd>{duration}</dd></div>
              <div><dt>Hours saved per year</dt><dd>{hours.format(annual)}</dd></div>
              <div><dt>Annual value of time</dt><dd>{money.format(annual * inputs.rate)}</dd></div>
            </dl>
            <Slider label="Team size" value={inputs.people} min={1} max={200} onChange={update("people")}/>
            <Slider label="Tasks per person per day" value={inputs.tasks} min={1} max={12} onChange={update("tasks")}/>
            <Slider label="Time saved per task" value={inputs.minutes} min={0} max={30} display={`${inputs.minutes} min`} onChange={update("minutes")}/>
            <Slider label="Hourly labor cost" value={inputs.rate} min={10} max={200} step={5} display={money.format(inputs.rate)} onChange={update("rate")}/>
            <footer>
              <p>Use minutes saved after review and rework. The estimate assumes {WORKING_DAYS} workdays a week and {WORKING_WEEKS} working weeks a year, before software costs.</p>
              <button type="button" onClick={() => setInputs(defaults)}><RotateCcw aria-hidden="true"/>Reset</button>
            </footer>
            <Walkthrough savings={preview} inDialog/>
          </div>
        </dialog>
      </div>
    </section>
  );
}

"use client";

import { useId, useRef, useState } from "react";
import { Calculator, RotateCcw, X } from "lucide-react";
import {
  PLAN_MINUTES, WORKING_DAYS, WORKING_WEEKS, weeklyPlanningHours, weeklyTaskHours,
} from "../brain-os/use-cases/time-savings";

const defaults = { people: 10, tasks: 3, minutes: 5, loads: 20, ...PLAN_MINUTES, rate: 40 };
const hours = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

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

export function SavingsDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [freight, setFreight] = useState(false);
  const [inputs, setInputs] = useState(defaults);
  const { people, tasks, minutes, loads, manual, assisted, rate } = inputs;
  const weekly = freight ? weeklyPlanningHours(loads, inputs) : weeklyTaskHours(people, tasks, minutes);
  const showMinutes = weekly > 0 && weekly < 1;
  const annual = weekly * WORKING_WEEKS;
  const update = (key: keyof typeof defaults) => (value: number) =>
    setInputs(previous => ({ ...previous, [key]: value }));

  return (
    <>
      <button type="button" className="quiet pm-estimate" ref={trigger} aria-haspopup="dialog" aria-controls="savings-dialog"
        onClick={() => dialog.current?.showModal()}>
        <Calculator aria-hidden="true"/>Estimate time savings
      </button>
      <dialog ref={dialog} className="pm-estimator" id="savings-dialog" aria-labelledby="savings-title"
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="pm-estimator-body">
          <header>
            <h2 id="savings-title">Estimate time savings</h2>
            <button className="close" type="button" aria-label="Close calculator" onClick={() => dialog.current?.close()}>
              <X aria-hidden="true"/>
            </button>
          </header>
          <div className="pm-estimator-modes" role="group" aria-label="Type of work">
            <button type="button" aria-pressed={!freight} onClick={() => setFreight(false)}>Daily tasks</button>
            <button type="button" aria-pressed={freight} onClick={() => setFreight(true)}>Truckload planning</button>
          </div>
          <dl className="pm-estimate-results" aria-live="polite" aria-atomic="true">
            <div><dt>{showMinutes ? "Minutes" : "Hours"} saved per week</dt><dd>{hours.format(showMinutes ? weekly * 60 : weekly)}</dd></div>
            <div><dt>Hours saved per year</dt><dd>{hours.format(annual)}</dd></div>
            <div><dt>Annual value of time</dt><dd>{money.format(annual * rate)}</dd></div>
          </dl>
          {freight ? <>
            <Slider label="Truckloads per week" value={loads} min={1} max={100} onChange={update("loads")}/>
            <Slider label="Time per plan by hand" value={manual} min={5} max={240} step={5}
              display={`${manual} min`} onChange={value => setInputs({ ...inputs, manual: value, assisted: Math.min(value, assisted) })}/>
            <Slider label="Time per plan with Brain OS" value={assisted} min={0.5} max={Math.min(60, manual)} step={0.5}
              display={assisted === 0.5 ? "30 sec" : `${assisted} min`} onChange={update("assisted")}/>
          </> : <>
            <Slider label="Team size" value={people} min={1} max={200} onChange={update("people")}/>
            <Slider label="Tasks per person per day" value={tasks} min={1} max={12} onChange={update("tasks")}/>
            <Slider label="Time saved per task" value={minutes} min={0} max={30} display={`${minutes} min`} onChange={update("minutes")}/>
          </>}
          <Slider label="Hourly labor cost" value={rate} min={10} max={200} step={5} display={money.format(rate)} onChange={update("rate")}/>
          <footer>
            <p>Estimates assume {freight ? "" : `${WORKING_DAYS} workdays a week and `}{WORKING_WEEKS} working weeks a year.</p>
            <button type="button" onClick={() => setInputs(defaults)}><RotateCcw aria-hidden="true"/>Reset</button>
          </footer>
        </div>
      </dialog>
    </>
  );
}

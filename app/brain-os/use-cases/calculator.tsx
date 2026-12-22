'use client';

import { useId, useState } from 'react';
import { WORKING_DAYS, WORKING_WEEKS, weeklyPlanningHours, weeklyTaskHours } from './time-savings';

const money = (n: number) => `$${(Math.round(n / 100) * 100).toLocaleString('en-US')}`;
const whole = (n: number) => Math.round(n).toLocaleString('en-US');

function Field({ label, note, value, display, min, max, step, onChange }: {
  label: string; note: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="bp-field">
      <div className="bp-field-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display}</output>
      </div>
      <small>{note}</small>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={e => onChange(Number(e.target.value))} />
    </div>
  );
}

export function ImpactCalculator({ booking }: { booking: string }) {
  const [people, setPeople] = useState(33);
  const [perDay, setPerDay] = useState(4.8);
  const [minutes, setMinutes] = useState(5);
  const [plans, setPlans] = useState(20);
  const [rate, setRate] = useState(40);

  const weeklyFromQuestions = weeklyTaskHours(people, perDay, minutes);
  const weeklyFromPlans = weeklyPlanningHours(plans);
  const weekly = weeklyFromQuestions + weeklyFromPlans;
  const yearly = weekly * WORKING_WEEKS;
  const value = yearly * rate;
  return (
    <div className="bp-calc">
      <div className="bp-calc-in">
        <p className="bp-calc-kick">YOUR OPERATION</p>
        <Field label="People who can ask" note="The default is the number of people who asked questions in the week ending September 18, 2026." value={people} display={`${people}`} min={5} max={160} step={1} onChange={setPeople} />
        <Field label="Questions per person, per working day" note="The default uses 791 questions from 33 people in five working days." value={perDay} display={perDay.toFixed(1)} min={0.5} max={15} step={0.1} onChange={setPerDay} />
        <Field label="Minutes each answer saves" note="Estimate how long you spend checking a record, an email or a message." value={minutes} display={`${minutes} min`} min={1} max={20} step={1} onChange={setMinutes} />
        <Field label="Truckload plans per week" note="One customer reported two hours by hand and 30 seconds with brainOS per plan." value={plans} display={`${plans}`} min={0} max={100} step={1} onChange={setPlans} />
        <Field label="Loaded cost per hour" note="Include pay, benefits and overhead for each hour worked." value={rate} display={`$${rate}`} min={20} max={150} step={5} onChange={setRate} />
      </div>
      <div className="bp-calc-out">
        <p className="bp-calc-kick">WHAT THE MODEL SAYS</p>
        <div className="bp-out-hero">
          <p>Hours returned each week</p>
          <p className="bp-out-value" aria-live="polite">{whole(weekly)}<small>hrs</small></p>
        </div>
        <div className="bp-out-grid">
          <div><p>Hours returned each year, over {WORKING_WEEKS} working weeks</p><p>{whole(yearly)}</p></div>
          <div><p>Value of those hours at ${rate} an hour</p><p>{money(value)}</p></div>
        </div>
        <div className="bp-out-bars">
          <p className="bp-calc-kick">WHERE THE HOURS COME FROM</p>
          <div className="bp-stack" role="img" aria-label={`${whole(weeklyFromQuestions)} hours a week from answers and ${whole(weeklyFromPlans)} from truckload plans`}>
            <span style={{ width: `${(weeklyFromQuestions / (weekly || 1)) * 100}%` }} />
            <span style={{ width: `${(weeklyFromPlans / (weekly || 1)) * 100}%` }} />
          </div>
          <div className="bp-legend" aria-hidden="true">
            <span><i style={{ background: 'var(--bp-accent)' }} />Answers, {whole(weeklyFromQuestions)} hrs a week</span>
            <span><i style={{ background: 'var(--bp-accent-light)' }} />Truckload plans, {whole(weeklyFromPlans)} hrs a week</span>
          </div>
        </div>
        <p className="bp-calc-note">
          Weekly hours equal people × questions a day × {WORKING_DAYS} days × minutes saved ÷ 60,
          plus plans × (2 hours − 30 seconds). Annual value uses {WORKING_WEEKS} working weeks.
          This estimates the value of the hours saved before software and implementation costs.
        </p>
        <p>
          <a className="inline" href={booking} data-workflow="Freight dispatch time estimate">
            Book a walkthrough to review your estimate
          </a>
        </p>
      </div>
    </div>
  );
}

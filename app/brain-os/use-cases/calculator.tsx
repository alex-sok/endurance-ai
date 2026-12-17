'use client';

import { useId, useState } from 'react';
import { BRAIN_BANDS } from '@/components/landing/brain-pricing-content';
import { WORKING_DAYS, WORKING_WEEKS, weeklyPlanningHours, weeklyTaskHours } from './time-savings';

/* Time returned, priced. A model the visitor drives: every input is theirs.
   The defaults come from one operation's own usage in September 2026 (33
   people, 791 questions in a week, so 4.8 questions per person per working
   day); the minutes per question and the hourly cost are assumptions and say
   so. The price comes from the published bands, so there is one source. */

type Band = { range: string; annual: number | null; min: number; max: number };

const BANDS: Band[] = BRAIN_BANDS.map(b => {
  const nums = b.range.match(/\d+/g)?.map(Number) ?? [];
  const annual = /^\$/.test(b.annual) ? Number(b.annual.replace(/[^0-9]/g, '')) : null;
  if (/^Up to/i.test(b.range)) return { range: b.range, annual, min: 0, max: nums[0] };
  if (/and up/i.test(b.range)) return { range: b.range, annual, min: nums[0], max: Infinity };
  return { range: b.range, annual, min: nums[0], max: nums[1] };
});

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

export function ImpactCalculator() {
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
  const band = BANDS.find(b => people >= b.min && people <= b.max) ?? BANDS[BANDS.length - 1];
  const price = band.annual;
  // Only the question-answering product has a published price. Custom
  // truckload planning should never inflate the comparison with that fee.
  const answerValue = weeklyFromQuestions * WORKING_WEEKS * rate;
  const multiple = price ? answerValue / price : null;
  const scale = Math.max(answerValue, price ?? 0) || 1;

  return (
    <div className="bp-calc">
      <div className="bp-calc-in">
        <p className="bp-calc-kick">YOUR OPERATION</p>
        <Field label="People who can ask" note="Brain knowledge base users. The default comes from the week ending September 18, 2026." value={people} display={`${people}`} min={5} max={160} step={1} onChange={setPeople} />
        <Field label="Questions per person, per working day" note="The default uses 791 questions from 33 people in five working days." value={perDay} display={perDay.toFixed(1)} min={0.5} max={15} step={0.1} onChange={setPerDay} />
        <Field label="Minutes each answer saves" note="Estimate how long you spend checking a record, an email or a message." value={minutes} display={`${minutes} min`} min={1} max={20} step={1} onChange={setMinutes} />
        <Field label="Truckload plans per week" note="One customer reported two hours by hand and 30 seconds with Brain OS per plan." value={plans} display={`${plans}`} min={0} max={100} step={1} onChange={setPlans} />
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
          <div><p>Annual Brain knowledge base fee ({band.range} people)</p><p>{price ? money(price) : 'Quoted'}</p></div>
          <div><p>Value of time saved on answers ÷ Brain fee</p><p>{multiple ? `${multiple.toFixed(1)}×` : 'Ask us'}</p></div>
        </div>
        <div className="bp-out-bars">
          <p className="bp-calc-kick">KNOWLEDGE BASE ONLY</p>
          <ul className="bp-bars">
            <li title={`Annual value of time saved on answers: ${money(answerValue)}`}>
              <span className="bp-bar-label">Time saved on answers</span>
              <span className="bp-track"><span className="bp-fill" style={{ width: `${Math.max(0.5, (answerValue / scale) * 100)}%` }} /></span>
              <span className="bp-bar-value">{money(answerValue)}</span>
            </li>
            <li title={`Brain knowledge base for the year: ${price ? money(price) : 'quoted'}`}>
              <span className="bp-bar-label">Brain, per year</span>
              <span className="bp-track"><span className="bp-fill is-light" style={{ width: `${price ? Math.max(0.5, (price / scale) * 100) : 0.5}%` }} /></span>
              <span className="bp-bar-value">{price ? money(price) : 'Quoted'}</span>
            </li>
          </ul>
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
          The fee comparison uses only the time saved on answers and the published{" "}
          <a className="inline" href="/brain/pricing">Brain knowledge base pricing</a>.
        </p>
        <p>
          <a className="inline" href="/book" data-workflow="Freight dispatch time estimate">
            Book a walkthrough to review your estimate
          </a>
        </p>
      </div>
    </div>
  );
}

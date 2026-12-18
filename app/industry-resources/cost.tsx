"use client";

import { useRef, useState, type ReactNode } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import { trackDiscovery } from "@/app/experience/discovery";
import { cents, compareCosts, maxCost, variations, type Variation } from "./cost-model";
import styles from "../buyer-resources/resources.module.css";
import ui from "./industry.module.css";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const money = (amount: number) => currency.format(amount / 100);
const costs = ["Setup", "Monthly fees", "Staff cost / month"];
const empty = ["", "", "", "", "", ""];
const initialRange = 20;

export function Cost({ alternative, intro, children, sample }: {
  alternative: string; intro: ReactNode; children: ReactNode; sample: [number, number];
}) {
  const [values, setValues] = useState(empty);
  const [variation, setVariation] = useState<Variation>(initialRange);
  const choices = [alternative, "Brain OS"];
  const result = compareCosts(values, variation);
  const invalid = values.map(v => v !== "" && cents(v) === null);
  // A valid prefix of an unfinished amount should not count as a comparison.
  const editing = useRef(false);
  function finishEdit(trusted: boolean) {
    if (trusted && editing.current && result) trackDiscovery("comparison-complete");
    editing.current = false;
  }
  const message = invalid.some(Boolean)
    ? "Enter amounts from $0 to $1 billion with up to two decimal places."
    : "Enter all six estimates. Use zero for included costs. Calculations stay in this tab.";

  return <>
    <header className={`wrap guide-intro ${styles.hero}`}>
      {intro}
      <div className={`${styles.exercise} ${ui.cost}`} id="costs" data-cost="">
        <header><div><Calculator size={18}/>First-year cost · USD</div>
          <button type="button" aria-label="Reset costs" onClick={() => {
            setValues(empty);
            setVariation(initialRange);
          }}><RotateCcw size={17}/></button>
        </header>
        {children}
        <div className={ui.matrix}>
          <span/>{choices.map(name => <strong key={name}>{name}</strong>)}
          {costs.map((cost, row) => <div key={cost} className={ui.row}>
            <span>{cost}</span>
            {choices.map((name, column) => {
              const index = column * 3 + row;
              return <input key={name} aria-label={name + " " + cost} type="number" step=".01"
                inputMode="decimal" min="0" max={maxCost} value={values[index]} placeholder="USD"
                aria-invalid={invalid[index]} aria-describedby={invalid[index] ? "cost-summary" : undefined}
                onChange={event => {
                  editing.current = event.isTrusted;
                  setValues(values.map((value, i) => i === index ? event.target.value : value));
                }}
                onBlur={event => finishEdit(event.isTrusted)}
                onKeyDown={event => { if (event.key === "Enter") finishEdit(event.isTrusted); }}/>;
            })}
          </div>)}
        </div>
        <button className={ui.estimate} type="button" disabled={!!(values[2] || values[5])}
          onClick={event => {
            const next = values.map((value, i) => i === 2 ? String(sample[0]) : i === 5 ? String(sample[1]) : value);
            setValues(next);
            if (event.isTrusted && compareCosts(next, variation)) trackDiscovery("comparison-complete");
          }}>
          Use fictional staff costs · {currency.format(sample[0])} / {currency.format(sample[1])}
        </button>
        <div id="cost-summary" className={styles.result} aria-live="polite">
          <span>Setup plus 12 months of fees and staff time</span>
          {!result ? <p>{message}</p> : <>
            <p>{alternative} · {money(result.current)}<br/>Brain OS · {money(result.base.total)}</p>
            <p>{result.base.net === 0 ? "Both estimates are equal." :
              choices[result.base.net < 0 ? 0 : 1] + " costs " + money(Math.abs(result.base.net)) + " less in this estimate."}</p>
            <a className="inline" href="#payback">See break-even and payback</a>
          </>}
        </div>
      </div>
    </header>
    <section className={`wrap chapter ${ui.returns}`} id="payback" aria-labelledby="payback-title">
      <p className="eyebrow">First-year comparison · USD</p>
      <h2 id="payback-title">When would Brain OS pay for itself?</h2>
      <div className={ui.assumptions}>
        <p>Compare Brain OS with your current method over twelve months. Only the monthly cost of staff time for Brain OS changes between scenarios. Setup, fees and workload stay fixed.</p>
        <label>Staff cost range
          <select value={variation} onChange={event => {
            const next = variations.find(v => v === Number(event.target.value));
            if (!next || next === variation) return;
            setVariation(next);
            if (event.isTrusted && result) trackDiscovery("scenario-change");
          }}>
            {variations.map(v => <option key={v} value={v}>±{v}%</option>)}
          </select>
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {!result ? <p className={ui.empty}>
          <a className="inline" href="#costs">Enter your costs</a> to compare conservative, estimated and optimistic outcomes. Use a written quote for setup and recurring fees.
        </p> : <>
          <div className={ui.projections}>
            {result.cases.map(item => <div key={item.label} data-projection={item.label}>
              <h3>{item.label}</h3>
              <p>{item.change === 0 ? "Staff cost as entered" : Math.abs(item.change) + "% " + (item.change > 0 ? "higher" : "lower") + " staff cost"}</p>
              <strong>{money(item.net)}</strong>
              <p>First-year net {item.net < 0 ? "loss" : "savings"}</p>
              <dl>
                <div><dt>Staff / month</dt><dd>{money(item.monthlyStaff)}</dd></div>
                <div><dt>Net savings / month</dt><dd>{money(item.monthlySavings)}</dd></div>
                <div><dt>Break-even fee / month</dt><dd>{item.maxMonthlyFee === null ? "Over budget at $0" : money(item.maxMonthlyFee)}</dd></div>
                <div><dt>Setup payback</dt><dd>{item.payback}</dd></div>
                <div><dt>First-year ROI</dt><dd>{item.roi === null ? "Not applicable" : percent.format(item.roi)}</dd></div>
              </dl>
            </div>)}
          </div>
          <p className={ui.explain}>{result.investment > 0
            ? "The added first-year investment in setup and fees is " + money(result.investment) + "."
            : "ROI does not apply because Brain OS adds no first-year spending on setup and fees combined."} A negative net value means Brain OS costs more. Staff time saved may free capacity without reducing payroll.</p>
        </>}
      </div>
      <details>
        <summary>How break-even, payback and ROI work</summary>
        <p><b>Break-even fee.</b> Subtract Brain OS setup and a year of its staff costs from the other option’s first-year total. Divide by twelve and round down to the cent. This is the highest monthly fee that keeps Brain OS within the same first-year budget.</p>
        <p><b>Setup payback.</b> Divide any extra setup cost by monthly savings on fees and staff, rounding up to a full month. With higher monthly costs, an initial advantage can run out. A projection beyond month twelve assumes unchanged costs.</p>
        <p><b>First-year ROI.</b> Subtract the full Brain OS cost from the other option’s cost. Divide this net saving by the extra setup and subscription spending over twelve months. The percentage applies only when the extra spending is positive.</p>
      </details>
    </section>
  </>;
}

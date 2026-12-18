"use client";

import { useState, type ReactNode } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import styles from "../buyer-resources/resources.module.css";
import ui from "./industry.module.css";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const costs = ["Setup", "Monthly fees", "Staff cost / month"];
const empty = ["", "", "", "", "", ""];

export function Cost({ alternative, children, sample }: {
  alternative: string; children: ReactNode; sample: [number, number];
}) {
  const [values, setValues] = useState(empty);
  const choices = [alternative, "Brain OS"];
  function annual(start: number) {
    const entries = values.slice(start, start + 3);
    if (entries.some(entry => !entry || !Number.isFinite(+entry) || +entry < 0 || +entry > 1e9)) return null;
    return Math.round((+entries[0] + 12 * (+entries[1] + +entries[2])) * 100);
  }
  const left = annual(0), right = annual(3);
  return <div className={`${styles.exercise} ${ui.cost}`} id="costs" data-cost="">
    <header><div><Calculator size={18}/>First-year cost · USD</div>
      <button type="button" aria-label="Reset costs" onClick={() => setValues(empty)}><RotateCcw size={17}/></button>
    </header>
    {children}
    <div className={ui.matrix}>
      <span/>{choices.map(name => <strong key={name}>{name}</strong>)}
      {costs.map((cost, row) => <div key={cost} className={ui.row}>
        <span>{cost}</span>
        {choices.map((name, column) => {
          const index = column * 3 + row;
          return <input key={name} aria-label={name + " " + cost} type="number" step=".01"
            inputMode="decimal" min="0" max="1000000000" value={values[index]} placeholder="USD"
            onChange={event => setValues(values.map((value, i) => i === index ? event.target.value : value))}/>;
        })}
      </div>)}
    </div>
    <button className={ui.estimate} type="button" disabled={!!(values[2] || values[5])}
      onClick={() => setValues(values.map((value, i) => i === 2 ? String(sample[0]) : i === 5 ? String(sample[1]) : value))}>
      Use fictional staff costs · {money.format(sample[0])} / {money.format(sample[1])}
    </button>
    <div className={styles.result} aria-live="polite">
      <span>Setup plus 12 months of fees and staff time</span>
      {left === null || right === null
        ? <p>Enter all six estimates. Use zero for included costs. Calculations stay in this tab.</p>
        : <><p>{alternative} · {money.format(left / 100)}<br/>Brain OS · {money.format(right / 100)}</p>
          <p>{left === right ? "Both estimates are equal." :
            choices[left < right ? 0 : 1] + " costs " + money.format(Math.abs(left - right) / 100) + " less in this estimate."}</p></>}
    </div>
  </div>;
}

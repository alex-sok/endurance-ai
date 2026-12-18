"use client";

import { useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import { maxCost } from "@/app/industry-resources/cost-model";
import { estimate, example, validField } from "./estimate";
import ui from "../../evidence/pages.module.css";
import styles from "./calculator.module.css";

const methods = [["current", "Current"], ["pilot", "AI pilot"]] as const;
const fields = [
  ["setup", "One-time setup"], ["fees", "Monthly fees"],
  ["staff", "Monthly staff cost"], ["verified", "Verified tasks per month"],
] as const;
const metrics = [
  ["perTask", "Cost per verified task"], ["annual", "First-year cost"], ["threeYears", "Three-year cost"],
] as const;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const money = (cents: number | null) => cents === null ? "N/A" : cents > 0 && cents < 1 ? "<$0.01" : usd.format(cents / 100);

export function WorkflowCalculator() {
  const [inputs, setInputs] = useState(example);
  const result = estimate(inputs);
  const sample = methods.every(([method]) => fields.every(([key]) => inputs[method][key] === example[method][key]));

  return <section className={ui.calculator} aria-label="Compare workflow costs in USD" data-calculator="ai-agent-roi">
    <header>
      <span><Calculator size={18} aria-hidden="true"/>{sample ? "Fictional example" : "Your estimates"}</span>
      <button type="button" onClick={() => setInputs(example)}><RotateCcw size={15} aria-hidden="true"/>Reset</button>
    </header>
    <table className={styles.matrix}>
      <thead><tr>
        <th scope="col">USD</th>
        {methods.map(([method, name]) => <th key={method} scope="col">{name}</th>)}
      </tr></thead>
      <tbody>
        {fields.map(([key, label]) => <tr key={key}>
          <th scope="row">{label}</th>
          {methods.map(([method, name]) => <td key={method}>
            <input type="number" aria-label={name + " " + label} min={0} max={maxCost}
              step={key === "verified" ? 1 : 0.01} inputMode={key === "verified" ? "numeric" : "decimal"}
              value={inputs[method][key]} aria-invalid={!validField(key, inputs[method][key])}
              onChange={event => setInputs({
                ...inputs, [method]: { ...inputs[method], [key]: event.currentTarget.value },
              })}/>
          </td>)}
        </tr>)}
      </tbody>
      {result && <tbody className={styles.totals}>
        {metrics.map(([key, label]) => <tr key={key}>
          <th scope="row">{label}</th>
          {methods.map(([method]) => <td key={method}>{money(result[method][key])}</td>)}
        </tr>)}
      </tbody>}
    </table>
    <div className={ui.output} role="status" aria-atomic="true">
      {!result ? <p>Fill in all eight fields. Use whole task counts and nonnegative dollar amounts with up to two decimals. The maximum per field is one billion.</p>
        : result.net === null ? <p>Compare the same number of verified tasks to see savings and ROI. With zero completions, cost per task is unavailable.</p>
        : <>
          <span>{result.net < 0 ? "Extra cost in year one" : "Estimated first-year savings"}</span>
          <strong>{money(Math.abs(result.net))}</strong>
          <p>{result.roi === null ? "ROI needs a positive increase in setup and fees." : "First-year ROI is " + percent.format(result.roi) + "."}</p>
        </>}
    </div>
    <footer>Calculated in this tab. Your figures stay in this browser.</footer>
  </section>;
}

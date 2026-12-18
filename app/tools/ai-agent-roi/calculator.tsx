"use client";

import { useState } from "react";
import { Calculator, Download, RotateCcw } from "lucide-react";
import { maxCost } from "@/app/industry-resources/cost-model";
import { estimate, example, validField, type Field } from "./estimate";
import ui from "../../evidence/pages.module.css";
import styles from "./calculator.module.css";

const methods = [["current", "Current"], ["pilot", "AI pilot"]] as const;
const labels = {
  setup: "One-time setup", fees: "Monthly fees", staff: "Monthly staff cost",
  work: "Processing hours", review: "Review hours", rework: "Rework hours",
  rate: "Cost per hour", verified: "Verified tasks per month",
};
const metrics = [
  ["perTask", "Cost per verified task"], ["annual", "First-year cost"], ["threeYears", "Three-year cost"],
] as const;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const money = (cents: number | null) => cents === null ? "N/A" : cents > 0 && cents < 1 ? "<$0.01" : usd.format(cents / 100);

export function WorkflowCalculator() {
  const [inputs, setInputs] = useState(example);
  const [hours, setHours] = useState(false);
  const fields: Field[] = hours
    ? ["setup", "fees", "work", "review", "rework", "rate", "verified"]
    : ["setup", "fees", "staff", "verified"];
  const result = estimate(inputs, hours);
  const sample = methods.every(([method]) => fields.every(key => inputs[method][key] === example[method][key]));

  function download() {
    if (!result) return;
    const dollars = (value: number | null) => {
      if (value === null) return "";
      return value > 0 && value < 1 ? value / 100 : (value / 100).toFixed(2);
    };
    const rows = [
      ["Endurance AI Labs", "https://endurancelabs.ai/tools/ai-agent-roi", sample ? "Fictional example" : "User estimates"],
      ["Workflow comparison (USD except counts and hours)", "Current", "AI pilot"],
      ...fields.map(key => [labels[key], ...methods.map(([m]) => Number(inputs[m][key]))]),
      ...(hours ? [[labels.staff, ...methods.map(([m]) => dollars(result[m].monthlyStaff))]] : []),
      ...metrics.map(([key, label]) => [label, ...methods.map(([m]) => dollars(result[m][key]))]),
      ["First-year savings (negative means extra cost)", "", dollars(result.net)],
      ["First-year ROI", "", result.roi === null ? "" : (100 * result.roi).toFixed(2) + "%"],
      ["Setup payback", "", result.payback],
      ["Break-even monthly staff cost", "", dollars(result.staffLimit)],
      ["Blank result cells indicate an unavailable comparison.", "", ""],
    ];
    const content = rows.map(row => row.join(",")).join("\r\n") + "\r\n";
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    link.download = "ai-agent-roi.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <section className={ui.calculator} aria-label="Compare workflow costs in USD" id="calculator" data-calculator="ai-agent-roi">
    <header>
      <span><Calculator size={18} aria-hidden="true"/>{sample ? "Fictional example" : "Your estimates"}</span>
      <button type="button" onClick={() => { setInputs(example); setHours(false); }}><RotateCcw size={15} aria-hidden="true"/>Reset</button>
    </header>
    <div role="group" aria-label="Staff cost method" className={styles.mode}>
      <button type="button" aria-pressed={!hours} onClick={() => setHours(false)}>Monthly totals</button>
      <button type="button" aria-pressed={hours} onClick={() => setHours(true)}>Hours and rates</button>
    </div>
    {hours && <p className={styles.hint}>Enter team hours per month. Count each hour once. These hours and rates replace the monthly staff totals.</p>}
    <table className={styles.matrix}>
      <thead><tr>
        <th scope="col">USD</th>
        {methods.map(([method, name]) => <th key={method} scope="col">{name}</th>)}
      </tr></thead>
      <tbody>
        {fields.map(key => <tr key={key}>
          <th scope="row">{labels[key]}</th>
          {methods.map(([method, name]) => <td key={method}>
            <input type="number" aria-label={name + " " + labels[key]} min={0} max={maxCost}
              step={key === "verified" ? 1 : 0.01} inputMode={key === "verified" ? "numeric" : "decimal"}
              value={inputs[method][key]} aria-invalid={!validField(key, inputs[method][key])}
              onChange={event => setInputs({
                ...inputs, [method]: { ...inputs[method], [key]: event.currentTarget.value },
              })}/>
          </td>)}
        </tr>)}
        {hours && result && <tr>
          <th scope="row">{labels.staff}</th>
          {methods.map(([method]) => <td key={method}>{money(result[method].monthlyStaff)}</td>)}
        </tr>}
      </tbody>
      {result && <tbody className={styles.totals}>
        {metrics.map(([key, label]) => <tr key={key}>
          <th scope="row">{label}</th>
          {methods.map(([method]) => <td key={method}>{money(result[method][key])}</td>)}
        </tr>)}
      </tbody>}
    </table>
    <div className={ui.output} role="status" aria-atomic="true">
      {!result ? <p>Fill in all fields. Use whole task counts and nonnegative amounts with up to two decimals. Each input and monthly staff cost must be at most one billion.</p>
        : result.net === null ? <p>Compare the same number of verified tasks to see savings and ROI. With zero completions, cost per task is unavailable.</p>
        : <>
          <span>{result.net < 0 ? "Extra cost in year one" : "Estimated first-year savings"}</span>
          <strong>{money(Math.abs(result.net))}</strong>
          <p>{result.roi === null ? "ROI needs a positive increase in setup and fees." : "First-year ROI is " + percent.format(result.roi) + "."}</p>
          <dl className={styles.limits}>
            <div><dt>Setup payback</dt><dd>{result.payback}</dd></div>
            {result.staffLimit !== null && <div><dt>Break-even staff cost</dt><dd>{money(result.staffLimit) + "/mo"}</dd></div>}
          </dl>
          {result.staffLimit === null && <p>Setup and fees alone exceed the current first-year budget.</p>}
        </>}
    </div>
    <footer className={styles.save}>
      <span>Your figures stay in this browser.</span>
      <button type="button" disabled={!result} onClick={download}><Download size={15} aria-hidden="true"/>Save CSV</button>
    </footer>
  </section>;
}

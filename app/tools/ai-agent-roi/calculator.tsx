"use client";

import { useState, type ReactNode } from "react";
import { Calculator, Download, RotateCcw } from "lucide-react";
import { maxCost } from "@/app/industry-resources/cost-model";
import { Button } from "@astryxdesign/core/Button";
import { estimate, example, rateComparison, validField, type Field } from "./estimate";
import { QuoteReview } from "./quote-review";
import { secondBid } from "./quotes";
import { RolloutReview } from "./rollout-review";
import { assumptions } from "./rollout";
import ui from "../../evidence/pages.module.css";
import styles from "./calculator.module.css";

const methods = [["current", "Current"], ["pilot", "AI pilot"]] as const;
const labels = {
  setup: "One-time setup", fees: "Monthly fees", staff: "Monthly staff cost",
  work: "Processing hours", review: "Review hours", rework: "Rework hours",
  reviewPct: "Tasks reviewed (%)", reviewMins: "Minutes per review",
  redoPct: "Reviewed tasks redone (%)", redoMins: "Minutes per redo",
  rate: "Cost per hour", verified: "Verified tasks per month",
};
const metrics = [
  ["perTask", "Cost per verified task"], ["annual", "First-year cost"], ["threeYears", "Three-year cost"],
] as const;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const money = (cents: number | null) => cents === null ? "N/A" : cents > 0 && cents < 1 ? "<$0.01" : usd.format(cents / 100);

export function WorkflowCalculator({ children, hero }: { children: ReactNode; hero: string }) {
  const [other, changeBid] = useState(secondBid);
  const [values, change] = useState(assumptions);
  const [inputs, setInputs] = useState(example);
  const [mode, setMode] = useState<"totals" | "hours" | "rates">("totals");
  const hours = mode === "hours";
  const rates = mode === "rates";
  const fields: Field[] = rates
    ? ["setup", "fees", "verified", "work", "rate", "reviewPct", "reviewMins", "redoPct", "redoMins"]
    : hours
    ? ["setup", "fees", "work", "review", "rework", "rate", "verified"]
    : ["setup", "fees", "staff", "verified"];
  const model = rates ? rateComparison(inputs) : null;
  const result = rates ? model?.estimate : estimate(inputs, hours);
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
      ...(hours || rates ? [[labels.staff, ...methods.map(([m]) => dollars(result[m].monthlyStaff))]] : []),
      ...(model ? [
        ["Expected reviews", model.current.reviewed, model.pilot.reviewed],
        ["Expected reworks", model.current.redone, model.pilot.redone],
        ["Review and rework hours", model.current.hours, model.pilot.hours],
        ["Highest affordable review rate (%)", "", model.limit ?? ""],
      ] : []),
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

  return <>
    <header className={hero}>
    {children}
    <section className={ui.calculator} aria-label="Compare workflow costs in USD" id="calculator" data-calculator="ai-agent-roi">
    <header>
      <span><Calculator size={18} aria-hidden="true"/>{sample ? "Fictional example" : "Your estimates"}</span>
      <button type="button" onClick={() => { setInputs(example); setMode("totals"); change(assumptions); changeBid(secondBid); }}><RotateCcw size={15} aria-hidden="true"/>Reset</button>
    </header>
    <div role="group" aria-label="Staff cost method" className={styles.mode}>
      <button type="button" aria-pressed={mode === "totals"} onClick={() => setMode("totals")}>Monthly totals</button>
      <button type="button" aria-pressed={hours} onClick={() => setMode("hours")}>Hours and rates</button>
      <Button label="Review rates" size="sm" variant="ghost" aria-pressed={rates} onClick={() => setMode("rates")}/>
    </div>
    {rates && <p className={styles.hint}>Enter total monthly processing hours before review. Enter 30 for 30%. The redo percentage applies only to reviewed tasks.</p>}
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
            <input type="number" aria-label={name + " " + labels[key]} min={0} max={key.endsWith("Pct") ? 100 : maxCost}
              step={key === "verified" ? 1 : 0.01} inputMode={key === "verified" ? "numeric" : "decimal"}
              value={inputs[method][key]} aria-invalid={!validField(key, inputs[method][key])}
              onChange={event => setInputs({
                ...inputs, [method]: { ...inputs[method], [key]: event.currentTarget.value },
              })}/>
          </td>)}
        </tr>)}
        {model && <tr>
          <th scope="row">Review and rework hours</th>
          {methods.map(([method]) => <td key={method}>{model[method].hours.toLocaleString("en-US", {maximumFractionDigits: 2})}</td>)}
        </tr>}
        {(hours || rates) && result && <tr>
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
      {!result ? <p>Fill in all fields. Use whole task counts and nonnegative amounts with up to two decimals. Percentages must be between 0 and 100. Other inputs and monthly staff cost cannot exceed one billion.</p>
        : result.net === null ? <p>Compare the same number of verified tasks to see savings and ROI. With zero completions, cost per task is unavailable.</p>
        : <>
          <span>{result.net < 0 ? "Extra cost in year one" : "Estimated first-year savings"}</span>
          <strong>{money(Math.abs(result.net))}</strong>
          <p>{result.roi === null ? "ROI needs a positive increase in setup and fees." : "First-year ROI is " + percent.format(result.roi) + "."}</p>
          <dl className={styles.limits}>
            <div><dt>Setup payback</dt><dd>{result.payback}</dd></div>
            {result.staffLimit !== null && <div><dt>Break-even staff cost</dt><dd>{money(result.staffLimit) + "/mo"}</dd></div>}
          </dl>
          {model && result.staffLimit !== null && <p>{model.limit === null
            ? "Processing alone exceeds the staff budget, even at zero reviews."
            : "At these costs, reviewing up to " + model.limit + "% of pilot tasks fits the first-year budget. Keep required checks in place."}</p>}
          {result.staffLimit === null && <p>Setup and fees alone exceed the current first-year budget.</p>}
        </>}
    </div>
    <footer className={styles.save}>
      <span>Your figures stay in this browser.</span>
      <button type="button" disabled={!result} onClick={download}><Download size={15} aria-hidden="true"/>Save CSV</button>
    </footer>
    </section>
    </header>
    <RolloutReview inputs={inputs} result={result ?? null} mode={mode} sample={sample} values={values} change={change}/>
    <QuoteReview inputs={inputs} result={result ?? null} values={values} other={other} change={changeBid} sample={sample}/>
  </>;
}

"use client";

import { useState } from "react";
import { Calculator as Icon, RotateCcw } from "lucide-react";
import type { Tool } from "@/lib/operations-tools";
import { worksheets, calculate } from "./calculations";
import ui from "../evidence/pages.module.css";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function Calculator({ tool }: { tool: Tool }) {
  const sheet = worksheets[tool];
  const example = sheet.fields.map(([, , initial]) => String(initial));
  const [inputs, setInputs] = useState(example);
  const result = calculate(tool, inputs);
  const sample = inputs.every((v, i) => v === example[i]);
  return <section aria-label={sheet.tab + " calculator"} className={ui.calculator} data-calculator={tool}>
    <header>
      <span><Icon size={18} aria-hidden="true"/>{sample ? "Fictional example" : "Your figures"}</span>
      <button type="button" onClick={() => setInputs(example)}><RotateCcw size={15}/>Reset</button>
    </header>
    {sheet.fields.map(([label, unit], i) => <label key={label}>
      <span>{label}<small>{unit}</small></span>
      <input type="number" inputMode={unit === "units" ? "numeric" : "decimal"} aria-label={label}
        min={0} max={unit === "%" ? 100 : unit === "units" ? 1000000 : 999999999} step={unit === "units" ? 1 : .01}
        value={inputs[i]} onChange={event => setInputs(inputs.map((input, j) => i === j ? event.target.value : input))}/>
    </label>)}
    <div role="status" aria-atomic="true" className={ui.output}>
      {"error" in result ? <p>{result.error}</p> : <>
        <div>{sheet.detail}<span>{sheet.detailUnit === "units" ? result.detail.toLocaleString("en-US") : usd.format(result.detail)}</span></div>
        <span>{result.label}</span>
        <strong>{usd.format(Math.abs(result.signed))}</strong>
        <p>{result.advice}</p>
      </>}
    </div>
    <footer>Calculated in this tab. Your figures stay in this browser.</footer>
  </section>;
}

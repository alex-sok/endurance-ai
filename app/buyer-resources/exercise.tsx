"use client";

import { useState } from "react";
import { FileText, RotateCcw } from "lucide-react";
import type { WorkflowPath } from "./types";
import styles from "./resources.module.css";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (dollars: number) => usd.format(dollars);
type Result = [label: string, value: string, note: string];
type Example = {
  facts: [string, string][];
  question: string;
  choices: string[];
  slider?: { title: string; units: string; start: number; max: number; step: number };
  result: (choice: number, amount: number) => Result;
};

// The records are fictional. The controls only change local component state.
const examples: Record<WorkflowPath, Example> = {
  "/workflows/carrier-invoice-audit": {
    facts: [["Carrier bill", "$3,310"], ["Signed rate", "$3,180"], ["Unloading", "$130"]],
    question: "Which receipt is on file?",
    choices: ["Missing", "Matching load", "Different load"],
    result: choice => choice === 1
      ? ["Supported for review", "$3,310", "The $130 receipt matches this shipment. Confirm the invoice has not already been paid."]
      : ["Supported for review", "$3,180", (choice === 2 ? "This receipt belongs to another load. " : "") + "Hold the $130 fee and request matching proof."],
  },
  "/workflows/detention-recovery": {
    facts: [["Free time", "120 min"], ["Hourly rate", "$75"], ["Contract cap", "$300"]],
    question: "Signed timestamps",
    choices: ["On file", "Missing"],
    slider: { title: "Time on site", units: " min", start: 195, max: 480, step: 5 },
    result: (choice, elapsed) => {
      const minutes = Math.max(0, elapsed - 120);
      const amount = Math.min(300, minutes * 75 / 60);
      if (!minutes) return ["Draft charge", "$0.00", "The entire stop falls within the free time."];
      if (choice) return ["Claim on hold", "Need proof", "Request signed gate times before including the " + money(amount) + " estimate."];
      return ["Draft charge", money(amount), minutes + " minutes beyond free time." +
        (minutes > 240 ? " The $300 contract cap applies." : " Confirm the notice deadline before submitting.")];
    },
  },
  "/workflows/proof-of-delivery": {
    facts: [["Status", "Delivered"], ["POD required", "Signed"], ["Invoice", "Open draft"]],
    question: "What did the carrier send?",
    choices: ["Page one only", "Signed copy", "Wrong load"],
    result: choice => [
      ["Next step", "Request page two", "The signature page is missing. Keep the paperwork task open."],
      ["Next step", "Review billing", "Load 611 matches and the receiver signed. Check for prior billing and extra charges."],
      ["Next step", "Check the load ID", "The file names another shipment. Ask the carrier for the signed copy for load 611."],
    ][choice] as Result,
  },
  "/workflows/rate-confirmation": {
    facts: [["Current rate", "$2,410"], ["Extra stop", "$150"], ["Proposed", "$2,560"]],
    question: "What supports revision B?",
    choices: ["Email only", "Signed revision", "Other trip"],
    result: choice => choice === 1
      ? ["Ready for review", "$2,560", "The signed revision matches the stop. Ask dispatch to approve the $150 increase before saving."]
      : ["Keep the current rate", "$2,410", choice === 0 ? "Request a signed revision before changing the rate." : "This revision refers to another trip. Verify the reference with dispatch."],
  },
  "/workflows/commission-reconciliation": {
    facts: [["Revenue", "$4,100"], ["Original cost", "$3,180"], ["Already paid", "$184"]],
    question: "What changed on the carrier bill?",
    choices: ["Cost increased", "Identical bill", "Cost decreased"],
    slider: { title: "Cost difference", units: " dollars", start: 130, max: 400, step: 5 },
    result: (choice, amount) => {
      if (choice === 1 || !amount) return ["Duplicate blocked", "$0.00", "This load and earner already received $184. No change is due."];
      const adjustment = amount * (choice === 0 ? -1 : 1) * 0.2;
      return ["Adjustment to review", money(adjustment), "20% of the revised margin gives " +
        money(184 + adjustment) + ". Review only the difference from the $184 already paid."];
    },
  },
};

export function Exercise({ path, record }: { path: WorkflowPath; record: string }) {
  const { facts, question, choices, slider, result } = examples[path];
  const [choice, setChoice] = useState(0);
  const [amount, setAmount] = useState(slider?.start ?? 0);
  const [label, value, note] = result(choice, amount);
  const unchanged = path === "/workflows/commission-reconciliation" && choice === 1;
  return (
    <section className={styles.exercise} id="sample" aria-label={"Interactive sample for " + record}>
      <header>
        <div><FileText size={19} aria-hidden="true"/><span>Sample · {record}</span></div>
        <button type="button" aria-label="Reset example" title="Reset example" onClick={() => {
          setChoice(0);
          setAmount(slider?.start ?? 0);
        }}><RotateCcw size={16}/></button>
      </header>
      <dl>{facts.map(([key, fact]) => <div key={key}><dt>{key}</dt><dd>{fact}</dd></div>)}</dl>
      {slider && <label className={styles.range}>
        <span>{slider.title}<strong>{unchanged ? 0 : amount}{slider.units}</strong></span>
        <input type="range" aria-label={slider.title} min="0" max={slider.max} step={slider.step}
          value={unchanged ? 0 : amount} disabled={unchanged} onChange={e => setAmount(e.currentTarget.valueAsNumber)}/>
      </label>}
      <fieldset>
        <legend>{question}</legend>
        <div>{choices.map((item, i) => (
          <label key={item}>
            <input type="radio" name="scenario" value={i} checked={choice === i} onChange={() => setChoice(i)}/>
            <span>{item}</span>
          </label>
        ))}</div>
      </fieldset>
      <div role="status" aria-atomic="true" className={styles.result}>
        <span>{label}</span><strong>{value}</strong><p>{note}</p>
      </div>
    </section>
  );
}

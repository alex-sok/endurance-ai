"use client";

import { useState } from "react";
import ui from "./pilots.module.css";

export function Checklist({ checks, rule }: { checks: string[][]; rule: string }) {
  const [answers, setAnswers] = useState(() => checks.map(() => ""));
  const passed = answers.filter(value => value === "pass").length;
  const hold = answers.includes("hold");
  return <div className={ui.review}>
    <p>{rule}</p>
    {checks.map(([title, body], i) => <label key={title}>
      <span><strong>{title}</strong>{body}</span>
      <select aria-label={title} value={answers[i]} onChange={event => {
        const value = event.target.value;
        setAnswers(current => current.map((answer, n) => i === n ? value : answer));
      }}>
        <option value="">Untested</option>
        <option value="pass">Pass</option>
        <option value="hold">Hold</option>
      </select>
    </label>)}
    <div role="status" aria-live="polite">
      <strong>{passed} of {checks.length} passed</strong>
      {hold ? "Pause and resolve the failed check before retesting." :
        passed === checks.length ? "Ready for owner review. Keep live access disabled." : "Complete every check before owner review."}
    </div>
    <div className="actions">
      <button type="button" className="btn ghost" onClick={() => window.print()}>Print review</button>
      <button type="button" className="inline" onClick={() => setAnswers(checks.map(() => ""))}>Reset checks</button>
    </div>
    <small>These choices stay in this tab. Print your results before leaving.</small>
  </div>;
}

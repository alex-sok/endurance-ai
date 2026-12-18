"use client";

import { useRef, useState } from "react";
import { Check, Mail, RotateCcw, Sparkles } from "lucide-react";
import styles from "./previews.module.css";

const original = "Prepare a quote for one site.";
const suggestion = "Send Jules the one-site and two-site quotes by Thursday.";

// Both interactions are local to the example. There is no CRM or email connection.
export function SuggestedChange() {
  const [decision, setDecision] = useState<"accepted" | "dismissed" | null>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const accepted = decision === "accepted";
  return (
    <>
      <div className={styles.label}><Sparkles size={16} aria-hidden="true" />Deal update <span>Proposal</span></div>
      <dl className={styles.changes}>
        <dt>{accepted ? "Previous next step" : "Current next step"}</dt>
        <dd>{original}</dd>
        <dt>{accepted ? "Updated next step" : decision ? "Dismissed suggestion" : "Suggested next step"}</dt>
        <dd>{suggestion}</dd>
      </dl>
      <div className={styles.choices}>
        <button
          ref={primary}
          type="button"
          className={decision ? styles.reset : styles.accept}
          onClick={() => setDecision(decision ? null : "accepted")}
        >
          {decision ? <><RotateCcw size={13} aria-hidden="true" />Reset</> : <><Check size={14} aria-hidden="true" />Accept</>}
        </button>
        {decision ? (
          <span role="status">{accepted ? "Next step updated" : "Original kept"}</span>
        ) : (
          <button type="button" onClick={() => {
            primary.current?.focus({ preventScroll: true });
            setDecision("dismissed");
          }}>Dismiss</button>
        )}
      </div>
    </>
  );
}

const email = "Hi Jules,\n\nI’ll send separate quotes for one site and two sites by Thursday so you have both options for Friday’s budget meeting.\n\nBest,\nSam";

export function DraftReply() {
  const [body, setBody] = useState(email);
  return (
    <>
      <div className={styles.label}><Mail size={16} aria-hidden="true" />To Jules Chen <span>Draft</span></div>
      <div className={styles.subject}>Pilot pricing for Friday</div>
      <textarea
        aria-label="Edit the sample follow-up email"
        className={styles.message}
        value={body}
        onChange={event => setBody(event.target.value)}
        rows={8}
      />
      <div className={styles.choices}>
        <button className={styles.reset} type="button" disabled={body === email} onClick={() => setBody(email)}>
          <RotateCcw size={13} aria-hidden="true" />Reset draft
        </button>
        <span>Unsent</span>
      </div>
    </>
  );
}

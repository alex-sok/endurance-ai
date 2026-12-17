"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, ChevronDown, X } from "lucide-react";
import { Booking, type Meeting } from "./booking";
import { discoveryOptions, rememberSearchEntry, searchEntry } from "@/lib/search-referral";

const modes = {
  "brain-os-business": ["Brain OS", "Get early access", "Request access"],
  "brain-os-enterprise": ["Brain OS · Enterprise", "Request pricing", "Request pricing"],
  "waitlist-page": ["Multiplayer Developer Tool", "Join the waitlist", "Join the waitlist"],
  "app-store": ["Brain OS · App Store", "Try this workflow", "Request access"],
  advisor: ["Meet Endurance", "Talk to the team", "Send request"],
  meeting: ["Meet Endurance", "Book a time", "Choose a time"],
} as const;
type Context = {
  source: keyof typeof modes;
  workflow?: string;
  messages?: { role: string; content: string }[];
};

export function ContactForm({ source, workflow, messages, onClose }: Context & { onClose?: () => void }) {
  const [meeting, setMeeting] = useState<Meeting>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [label, title, action] = modes[source];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      const response = await fetch(source === "advisor" ? "/api/notify" : "/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          source,
          workflow,
          page: location.pathname,
          searchEntry: searchEntry(),
          ...(source === "advisor" ? { type: "lead-capture", messages: messages?.slice(-8).map(m => ({role:m.role,content:m.content.slice(0,2000)})) } : {}),
        }),
      });
      if (response.status === 400) return setError("Check your name, company and work email.");
      if (response.status === 429) return setError("Too many attempts. Please try again in a minute.");
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!result.ticket) throw new Error();
      setMeeting(result);
    } catch {
      setError("We couldn’t confirm your request. Try again or email hello@endurancelabs.ai.");
    } finally {
      setBusy(false);
    }
  }
  if (meeting)
    return <Booking meeting={meeting} onClose={onClose} dialog={!!onClose && source !== "advisor"} />;
  return (
    <div className="el-inquiry">
      <p className="el-kicker">{label}</p>
      <h2 id={onClose && source !== "advisor" ? "inquiry-heading" : undefined}>{title}</h2>
      <p className="el-help">
        {source === "meeting"
          ? "Share a few details, then pick a time with Alex or Ramzy."
          : "Tell us about your team. You can pick a time to talk next."}
      </p>
      <form onSubmit={submit}>
        <div className="el-pair">
          <label>
            Full name
            <input name="name" autoComplete="name" required maxLength={120} placeholder="Jordan Lee" />
          </label>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@work.com"
            />
          </label>
        </div>
        <div className="el-pair">
          <label>
            Company
            <input
              name="company"
              autoComplete="organization"
              required
              maxLength={160}
              placeholder="Company name"
            />
          </label>
          <label>
            <span>
              Your role <em>Optional</em>
            </span>
            <input
              name="title"
              autoComplete="organization-title"
              maxLength={100}
              placeholder="Operations"
            />
          </label>
        </div>
        <div className="el-pair">
          <label>
            <span>Company size <em>Optional</em></span>
            <span className="el-select">
              <select name="team" defaultValue="">
                <option value="">Select a range</option>
                {["1–10", "11–50", "51–200", "201–1,000", "1,001+"].map((size) => (
                  <option key={size}>{size} people</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </span>
          </label>
          <label>
            <span>How did you find us? <em>Optional</em></span>
            <span className="el-select">
              <select name="discovery" defaultValue="">
                <option value="">Select a source</option>
                {discoveryOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
              <ChevronDown size={16} />
            </span>
          </label>
        </div>
        <label>
          <span>
            What would you like to improve? <em>Optional</em>
          </span>
          <textarea
            maxLength={1000}
            rows={2}
            name="message"
            placeholder="A workflow, a bottleneck, or a question for our team…"
          />
        </label>
        <input hidden aria-hidden="true" name="website" autoComplete="off" tabIndex={-1} />
        {error && (
          <p role="alert" className="el-error">
            {error}
          </p>
        )}
        <button className="el-submit" type="submit" disabled={busy}>
          {busy ? "Saving your request…" : action}
          {!busy && <ArrowRight size={16} />}
        </button>
        <small>
          <CalendarDays size={14} />
          {source === "meeting"
            ? "30 minutes. We’ll send an invite after you confirm."
            : "Book 30 minutes or get a reply by email."}
        </small>
      </form>
      {source === "advisor" && onClose && (
        <button type="button" className="el-skip" onClick={onClose}>
          Skip for now
        </button>
      )}
    </div>
  );
}

export function ContactDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [context, setContext] = useState<Context>();
  useEffect(() => {
    rememberSearchEntry();
    function open(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const trigger =
        event.target instanceof Element &&
        event.target.closest<HTMLElement>('[data-signup], a[href="/book"]');
      if (!trigger || !dialog.current) return;
      event.preventDefault();
      const workflow = trigger.dataset.signup;
      const source = trigger.matches("a")
        ? "meeting"
        : workflow
          ? "app-store"
          : trigger.dataset.plan === "Enterprise"
            ? "brain-os-enterprise"
            : "brain-os-business";
      setContext({ source, workflow });
    }
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);
  useEffect(() => {
    if (context && !dialog.current?.open) dialog.current?.showModal();
  }, [context]);
  const close = () => dialog.current?.close();
  return (
    <dialog
      id="contact-dialog"
      ref={dialog}
      aria-labelledby={context && "inquiry-heading"}
      onClose={() => setContext(undefined)}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      {context && <ContactForm {...context} onClose={close} />}
      <button className="el-close" type="button" aria-label="Close contact form" onClick={close}>
        <X size={17} />
      </button>
    </dialog>
  );
}

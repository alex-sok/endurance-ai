"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight, CalendarDays, ChevronDown, X } from "lucide-react";
import { Booking, type Meeting } from "./booking";
import { reviewPlan, type Plan, type MeetingFocus } from "../book/review-plan";
import { DemoAgenda } from "../book/demo-agenda";
import styles from "../book/demo.module.css";
import { discoveryOptions, rememberSearchEntry, searchEntry } from "@/lib/search-referral";
import { companySizes, industries, monthlyBudgets, startTimes } from "@/lib/booking-intake";
import { HStack, Stack } from "@astryxdesign/core/Stack";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { agendaSuggestion, selectedWorkflow } from "./assessment";
import { analyticsEnabled, watchDiscovery, trackDiscovery } from "./discovery";

const modes = {
  "brain-os-business": ["brainOS", "Get early access", "Request access"],
  "brain-os-enterprise": ["brainOS · Enterprise", "Request pricing", "Request pricing"],
  "waitlist-page": ["Multiplayer Developer Tool", "Join the waitlist", "Join the waitlist"],
  "app-store": ["brainOS · App Store", "Try this workflow", "Request access"],
  advisor: ["Meet Endurance", "Talk to the team", "Send request"],
  meeting: ["brainOS", "Book a walkthrough", "Choose a time"],
} as const;
// The booking page is server-rendered. Only enable submission once the
// JSON handler can run, even on a slow connection.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

const meetingTopics: Record<string, string> = {
  "/brain-os/technical": "brainOS integrations and access",
  "/brain-os/use-cases": "Freight dispatch",
  "/pricing": "brainOS pricing",
  "/brain-os": "brainOS",
  "/margins": "Margins",
  "/margins/proof": "Margins",
  "/margins/pricing": "Margins",
  "/financial-ops": "Financial Ops",
  "/crm": "Endurance CRM",
  "/looking-glass": "Looking Glass",
  "/use-cases/freight-brokerage": "Freight brokerage",
  "/guides/mcleod-order-entry": "McLeod order entry",
  "/guides/unbilled-loads": "Freight billing",
  "/guides/freight-commission-audit": "Margins commissions",
};

type Context = {
  source: keyof typeof modes;
  workflow?: string;
  plan?: Plan;
  messages?: { role: string; content: string }[];
};

export function ContactForm({ source, workflow, messages, onClose, plan: agenda }: Context & { onClose?: () => void }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const demo = source === "meeting";
  const booking = demo || (source === "app-store" && !onClose);
  const [choices, setChoices] = useState({ industry: "", team: "", budget: "", timeline: "", discovery: "" });
  const [selected, setSelected] = useState("");
  const suggestion = useSyncExternalStore(subscribe,
    () => demo ? agendaSuggestion(analyticsEnabled(), workflow) : "", () => "");
  const [meeting, setMeeting] = useState<Meeting>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [label, title, action] = modes[source];
  const plan = demo ? agenda ?? reviewPlan(workflow) : undefined;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || busy) return;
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
          workflow: demo ? selectedWorkflow(analyticsEnabled(), workflow, selected) : workflow,
          page: location.pathname,
          searchEntry: searchEntry(),
          ...(source === "advisor" ? { type: "lead-capture", messages: messages?.slice(-8).map(m => ({role:m.role,content:m.content.slice(0,2000)})) } : {}),
        }),
      });
      if (response.status === 400) return setError(booking
        ? "Check your contact details, industry, role and description."
        : "Check your name, company and work email.");
      if (response.status === 429) return setError("Too many attempts. Please try again in a minute.");
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!result.ticket) throw new Error();
      trackDiscovery("booking-start");
      setMeeting(result);
    } catch {
      setError("We couldn’t confirm your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (meeting)
    return <Booking meeting={meeting} onClose={onClose} dialog={!!onClose && source !== "advisor"}
      expanded={booking} />;

  function selectField(name: keyof typeof choices, label: string, placeholder: string, options: readonly string[]) {
    const required = name === "industry";
    return (
      <label>
        <HStack as="span" className={styles.caption} vAlign="center" wrap="wrap" gap={1.5}>
          {label}{!required && <em>Optional</em>}
        </HStack>
        <Stack as="span" className="el-select" gap={0}>
          <select name={name} required={required} value={choices[name]}
            onChange={event => setChoices({ ...choices, [name]: event.target.value })}>
            <option value="">{placeholder}</option>
            {options.map(option => <option key={option}>{option}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden />
        </Stack>
      </label>
    );
  }
  const size = selectField("team", "Company size", "Select a range", companySizes);
  const discovery = selectField("discovery", "How did you find us?", "Select a source", discoveryOptions);
  return (
    <Stack className="el-inquiry" gap={0}>
      {(!demo || onClose) && <p className="el-kicker">{demo && workflow ? workflow : label}</p>}
      <h2 id={onClose && source !== "advisor" ? "inquiry-heading" : undefined}>
        {demo && !onClose ? "Your details" : plan?.title ?? title}
      </h2>
      <p className="el-help">
        {demo
          ? "In 30 minutes, Alex or Ramzy will show you how to test AI on one task your team knows well."
          : "Tell us about your team. You can pick a time to talk next."}
      </p>
      <noscript>
        <p>To schedule without JavaScript, email <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a>.</p>
      </noscript>
      <form method="post" onSubmit={submit}>
        <Stack className="el-pair" gap={0}>
          <label>
            Full name
            <input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={120} placeholder="Jordan Lee" />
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
        </Stack>
        <Stack className="el-pair" gap={0}>
          <label>
            Company
            <input
              name="company"
              autoComplete="organization"
              pattern=".*\S.*"
              required
              maxLength={160}
              placeholder="Company name"
            />
          </label>
          <label>
            <HStack as="span" vAlign="center" gap={1.5}>
              Your role{!booking && <em>Optional</em>}
            </HStack>
            <input name="title" autoComplete="organization-title" required={booking}
              pattern=".*\S.*" maxLength={100} placeholder="Operations manager" />
          </label>
        </Stack>
        <Stack className="el-pair" gap={0}>
          {booking ? selectField("industry", "Industry", "Select your industry", industries) : size}
          {booking ? size : discovery}
        </Stack>
        {booking && choices.industry === "Other" && (
          <label>
            Which industry are you in?
            <input name="otherIndustry" required pattern=".*\S.*" maxLength={100} placeholder="Industry name" />
          </label>
        )}
        <label>
          <HStack as="span" vAlign="center" wrap="wrap" gap={1.5}>
            {booking ? "Where does the work slow down?" : "What would you like to improve?"}
            {!booking && <em>Optional</em>}
          </HStack>
          <textarea
            maxLength={1000}
            rows={2}
            name="message"
            required={booking}
            onChange={({ currentTarget }) => currentTarget.setCustomValidity(
              booking && !currentTarget.value.trim() ? "Briefly describe the problem you’d like to solve." : ""
            )}
            placeholder={plan?.prompt ?? "A workflow, a bottleneck, or a question for our team…"}
          />
        </label>
        {booking && (
          <Stack className={"el-pair " + styles.planning} gap={0}>
            {selectField("budget", "Monthly budget (USD)", "Select a range", monthlyBudgets)}
            {selectField("timeline", "Project start", "Select timing", startTimes)}
            {discovery}
          </Stack>
        )}
        {suggestion && <CheckboxInput label={"Add to my meeting request · " + suggestion}
          description="Only the topic names will be shared. Your figures stay in this tab."
          value={selected === suggestion} onChange={checked => setSelected(checked ? suggestion : "")}/>}
        <input hidden aria-hidden="true" name="website" autoComplete="off" tabIndex={-1} />
        {error && (
          <p role="alert" className="el-error">
            {error} You can also <a href="mailto:hello@endurancelabs.ai">email our team</a>.
          </p>
        )}
        <button className="el-submit" type="submit" disabled={!ready || busy}>
          {busy ? "Saving your request…" : action}
          {!busy && <ArrowRight size={16} />}
        </button>
        <small>
          <CalendarDays size={14} />
          {source === "meeting"
            ? "We’ll send an invite after you confirm a time."
            : "Book 30 minutes or get a reply by email."}
        </small>
      </form>
      {source === "advisor" && onClose && (
        <button type="button" className="el-skip" onClick={onClose}>
          Skip for now
        </button>
      )}
    </Stack>
  );
}

export function ContactDialog({ focus, choices }: { focus?: MeetingFocus; choices?: MeetingFocus[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [context, setContext] = useState<Context>();
  useEffect(() => {
    rememberSearchEntry();
    const dispose = watchDiscovery();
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
        event.target.closest<HTMLElement>('[data-signup], a[href="/book"], a[href^="/book?assessment="]');
      if (!trigger || !dialog.current) return;
      const href = trigger.getAttribute("href");
      const target = focus?.href === href ? focus : choices?.find(item => item.href === href);
      // Let the browser handle other deep links, including modified clicks.
      if (href?.startsWith("/book?") && !target) return;
      event.preventDefault();
      const workflow = trigger.dataset.signup;
      const source = trigger.matches("a")
        ? "meeting"
        : workflow
          ? "app-store"
          : trigger.dataset.plan === "Enterprise"
            ? "brain-os-enterprise"
            : "brain-os-business";
      setContext({
        source,
        workflow: source === "meeting"
          ? target?.workflow || trigger.dataset.workflow || meetingTopics[location.pathname]
          : workflow,
        plan: target?.plan,
      });
    }
    document.addEventListener("click", open);
    return () => {
      dispose();
      document.removeEventListener("click", open);
    };
  }, [focus, choices]);
  useEffect(() => {
    if (context && !dialog.current?.open) dialog.current?.showModal();
  }, [context]);
  const close = () => dialog.current?.close();
  return (
    <dialog
      id="contact-dialog"
      className={context?.source === "meeting" ? styles.demoDialog : undefined}
      ref={dialog}
      aria-labelledby={context && "inquiry-heading"}
      onClose={() => setContext(undefined)}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      {context?.source === "meeting" ? (
        <div className={styles.layout}>
          <div className={styles.panel}><ContactForm {...context} onClose={close} /></div>
          <DemoAgenda workflow={context.workflow} plan={context.plan} />
        </div>
      ) : context && <ContactForm {...context} onClose={close} />}
      <button className="el-close" type="button" aria-label="Close contact form" onClick={close}>
        <X size={17} />
      </button>
    </dialog>
  );
}

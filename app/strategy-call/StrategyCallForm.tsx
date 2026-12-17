"use client";

import { useState } from "react";

const INDUSTRIES = [
  ["unknown", "Not sure"],
  ["logistics-carrier", "Freight carrier"],
  ["logistics-broker", "Freight broker"],
  ["auto-dealerships", "Auto dealerships"],
  ["construction", "Construction"],
  ["manufacturing", "Manufacturing"],
  ["real-estate", "Real estate"],
  ["energy", "Energy"],
  ["facilities", "Facilities"],
  ["architecture", "Architecture"],
  ["golf", "Golf"],
  ["other", "Something else"],
] as const;

const REVENUE = [
  ["unknown", "Not sure"],
  ["under-10", "Under $10 million"],
  ["10-50", "$10 million to $50 million"],
  ["50-150", "$50 million to $150 million"],
  ["150-300", "$150 million to $300 million"],
  ["over-300", "Over $300 million"],
] as const;

export function StrategyCallForm() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [email, setEmail] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "loading") return;
    const form = new FormData(event.currentTarget);
    const nextEmail = String(form.get("email") ?? "");
    setState("loading");
    try {
      const response = await fetch("/api/strategy-call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: nextEmail,
          company: form.get("company"),
          website: form.get("website"),
          role: form.get("role"),
          industry: form.get("industry"),
          revenueBand: form.get("revenueBand"),
          work: form.get("work"),
          fax: form.get("fax"),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setEmail(nextEmail.trim());
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className="sc-done" role="status">
        Got it. We will follow up at {email}.
      </p>
    );
  }

  return (
    <form className="sc-form" onSubmit={onSubmit}>
      <label>
        <span>Name</span>
        <input name="name" type="text" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        <span>Work email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        <span>Company</span>
        <input name="company" type="text" autoComplete="organization" required maxLength={200} />
      </label>
      <label>
        <span>Company website</span>
        <input name="website" type="url" autoComplete="url" placeholder="https://" maxLength={300} />
      </label>
      <label>
        <span>Your role</span>
        <input name="role" type="text" autoComplete="organization-title" maxLength={120} />
      </label>
      <label>
        <span>Industry</span>
        <select name="industry" defaultValue="unknown">
          {INDUSTRIES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Revenue</span>
        <select name="revenueBand" defaultValue="unknown">
          {REVENUE.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        <span>What is getting stuck?</span>
        <textarea name="work" rows={5} maxLength={2000} />
      </label>
      <label className="sc-fax" aria-hidden="true">
        Fax
        <input name="fax" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      {state === "error" ? (
        <p className="sc-error" role="alert">Something went wrong. Email hello@endurancelabs.ai.</p>
      ) : null}
      <button type="submit" disabled={state === "loading"}>
        {state === "loading" ? "Sending..." : "Request the call"}
      </button>
    </form>
  );
}

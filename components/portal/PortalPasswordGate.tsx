"use client";

import Image from "next/image";
import { useState } from "react";
import { Btn } from "@/components/ui/Btn";
import { UnderlineField } from "@/components/ui/UnderlineField";

interface Props {
  slug: string;
}

export function PortalPasswordGate({ slug }: Props) {
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [setup,setSetup] = useState(false);
  const [replacement,setReplacement] = useState("");
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/portal/${slug}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password, replacement:setup ? replacement : undefined }),
      });
      if (res.ok) {
        window.location.reload();
      } else if (res.status === 428) {
        setSetup(true);
      } else if (res.status === 422) {
        setError("Use a different password of at least 12 characters and at most 72 bytes.");
      } else if (res.status === 409 || res.status === 410) {
        setSetup(false);
        setPassword("");
        setReplacement("");
        setError("The setup code has expired or was already used. Sign in or request a fresh code.");
      } else if (res.status === 401) {
        setSetup(false);
        setReplacement("");
        setError("Incorrect access code. Try again.");
        setPassword("");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-bone px-6 py-12 text-ink">
      <section className="w-full max-w-sm">
        <Image unoptimized width={811} height={117} src="/logo-endurance.svg" alt="Endurance AI Labs" className="mb-8 h-5 w-auto" />
        <h1 className="text-4xl font-medium tracking-tight">Private briefing</h1>
        <p className="mb-8 mt-2 text-base text-muted-ash">
          {setup ? "Choose a password for future visits. Save it in your password manager." : "Enter your email and password or one-time setup code."}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <UnderlineField
            label="Name (optional)"
            autoComplete="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <UnderlineField
            label="Email"
            autoComplete="email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null); }}
            required
          />
          {setup ? (
            <UnderlineField
              key="new-password"
              label="New password"
              type="password"
              autoComplete="new-password"
              value={replacement}
              onChange={(e) => { setReplacement(e.target.value); setError(null); }}
              required
              minLength={12}
              maxLength={72}
              autoFocus
              hint="Use at least 12 characters and at most 72 bytes."
              error={error ?? undefined}
            />
          ) : (
            <UnderlineField
              key="current-password"
              label="Password or setup code"
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(null); }}
              required
              error={error ?? undefined}
            />
          )}

          <Btn
            type="submit"
            disabled={!email.trim() || !password.trim() || (setup && !replacement) || loading}
            className="w-full py-2.5"
          >
            {loading ? "Verifying…" : setup ? "Set password and enter" : "Open briefing"}
          </Btn>
        </form>
        <p className="mt-6 text-sm text-muted-ash">
          Need access?{" "}
          <a href="mailto:hello@endurancelabs.ai" className="text-ink underline underline-offset-4">
            hello@endurancelabs.ai
          </a>
        </p>
      </section>
    </main>
  );
}

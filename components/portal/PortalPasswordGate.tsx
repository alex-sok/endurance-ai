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
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      if (res.ok) {
        window.location.reload();
      } else if (res.status === 401) {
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
        <p className="mb-8 mt-2 text-base text-muted-ash">Enter your email and the access code you received.</p>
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
          <UnderlineField
            label="Access code"
            autoComplete="current-password"
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(null); }}
            required
            error={error ?? undefined}
          />

          <Btn
            type="submit"
            disabled={!email.trim() || !password.trim() || loading}
            className="w-full py-2.5"
          >
            {loading ? "Verifying…" : "Open briefing"}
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

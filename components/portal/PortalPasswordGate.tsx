"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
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
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: "#f7f7f4", fontFamily: "var(--font-figtree)" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        {/* Wordmark */}
        <div className="flex justify-center mb-10">
          <Image unoptimized width={811} height={117} src="/logo-endurance.svg" alt="Endurance AI Labs" className="h-4 w-auto opacity-50" />
        </div>

        {/* Card */}
        <div
          className="px-8 py-10"
          style={{
            background: "#f7f7f4",
            border: "1px solid #e6e5e0",
            borderRadius: "4px",
            boxShadow: "rgba(0,0,0,0.08) 0px 0px 0px 1px, rgba(0,0,0,0.06) 0px 4px 16px -4px",
          }}
        >
          <h1 className="text-xl font-semibold text-ink mb-1" style={{ letterSpacing: "-0.35px" }}>
            Private Briefing
          </h1>
          <p className="text-sm mb-8 text-muted-ash">
            {setup ? "Choose a password for future visits. Save it in your password manager." : "Enter your email and password or one-time setup code."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <UnderlineField
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (optional)"
            />
            <UnderlineField
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null); }}
              placeholder="Your email"
              required
              autoFocus
            />
            {!setup && <UnderlineField
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(null); }}
              placeholder="Access code"
              required
            />}
            {setup && <UnderlineField
              type="password" autoComplete="new-password" value={replacement}
              required minLength={12} maxLength={72} autoFocus
              onChange={e=>{setReplacement(e.target.value);setError(null);}}
              placeholder="New password, at least 12 characters"
            />}
            {error && <p role="alert" className="text-sm">{error}</p>}

            <div className="pt-2">
              <Btn
                type="submit"
                disabled={!email.trim() || !password.trim() || loading}
                className="w-full py-2.5"
              >
                {loading ? "Verifying…" : setup ? "Set password and enter" : "Enter →"}
              </Btn>
            </div>
          </form>
        </div>

        <p className="text-xs text-center mt-6 text-subtle">
          Need access?{" "}
          <a href="mailto:hello@endurancelabs.ai" className="text-muted-ash hover:text-ink transition-colors">
            hello@endurancelabs.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}

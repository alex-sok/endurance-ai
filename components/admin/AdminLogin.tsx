"use client";

import { useState } from "react";
import { Btn } from "@/components/ui/Btn";
import { UnderlineField } from "@/components/ui/UnderlineField";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, code }),
    });

    if (res.ok) {
      window.location.reload();
    } else {
      const data = await res.json();
      setError(data.error ?? "Invalid password");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <UnderlineField label="Work email" type="email" value={email} autoComplete="username" autoFocus required onChange={e => setEmail(e.target.value)} />
      <UnderlineField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter password"
        error={error}
        autoComplete="current-password"
      />
      <UnderlineField label="Authenticator code" inputMode="numeric" autoComplete="one-time-code" value={code} required pattern="[0-9]{6}" onChange={e => setCode(e.target.value)} />
      <Btn type="submit" disabled={loading || !password || !email || code.length !== 6} className="w-full py-2.5">
        {loading ? "Authenticating…" : "Access Mission Control →"}
      </Btn>
    </form>
  );
}

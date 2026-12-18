"use client";

import { useState } from "react";
import { Btn } from "@/components/ui/Btn";
import { UnderlineField } from "@/components/ui/UnderlineField";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      });

      if (res.ok) {
        window.location.reload();
        return;
      }
      setError(res.status === 429 ? "Too many attempts. Please try again later." : "Sign-in failed.");
    } catch {
      setError("Couldn’t reach the sign-in service. Try again.");
    }
    setPassword("");
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <UnderlineField
        label="Admin password"
        autoComplete="current-password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter password"
        error={error}
      />
      <Btn type="submit" disabled={loading || !password} className="w-full py-2.5">
        {loading ? "Authenticating…" : "Sign in"}
      </Btn>
    </form>
  );
}

"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function ProposalAccess({ slug }: { slug: string }) {
  const [code, setCode] = useState(""),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const router = useRouter();
  return (
    <main className="mission-access">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          setError("");
          try {
            const r = await fetch(`/api/proposals/${slug}/auth`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ code }),
            });
            if (!r.ok) {
              setError(await r.text());
              return;
            }
            router.refresh();
          } catch {
            setError("Could not connect. Please try again.");
          } finally {
            setPending(false);
          }
        }}
      >
        <Image
          src="/logo-endurance.svg"
          alt="Endurance"
          width={180}
          height={26}
          unoptimized
        />
        <h1>Private mission briefing</h1>
        <p>Enter the access code your Endurance team shared with you.</p>
        <label>
          Access code
          <input
            type="password"
            autoComplete="current-password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "access-error" : undefined}
            required
            minLength={8}
            maxLength={100}
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Opening…" : "Open briefing"}
        </button>
        {error && <p role="alert" id="access-error">{error}</p>}
        <p>
          Need a hand?{" "}
          <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a>
        </p>
      </form>
    </main>
  );
}

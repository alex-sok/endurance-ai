"use client";

import { useState } from "react";

export function AdminSignOut() {
  const [state, setState] = useState<"idle" | "pending" | "error">("idle");

  async function signOut() {
    setState("pending");
    try {
      // A native form on a no-referrer document can send a null Origin.
      // Fetch keeps the same-origin check and the private referrer policy.
      const response = await fetch("/api/logout", {
        method: "POST",
        headers: { Accept: "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status !== 204) throw new Error();
      // Drop the client cache and let the server recheck the current route.
      window.location.reload();
    } catch {
      setState("error");
    }
  }

  return (
    <div>
      <button type="button" className="p-4" onClick={signOut} disabled={state === "pending"}>
        {state === "pending" ? "Signing out…" : "Sign out"}
      </button>
      {state === "error" && <span role="alert">Couldn’t confirm sign-out. Try again.</span>}
    </div>
  );
}

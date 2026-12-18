import { equal } from "@/lib/security-store";
import { createHmac } from "crypto";

// Include the password hash so changing the password invalidates all sessions.
export function computeAuthToken(slug: string, passwordHash: string): string {
  const secret = process.env.PORTAL_SESSION_SECRET;
  if (!secret) throw new Error("Portal session secret is not configured.");
  return createHmac("sha256", secret).update(`${slug}:${passwordHash}`).digest("hex");
}

export function portalAuthorized(slug: string, hash: string, token: string | undefined) {
  return !!hash && !!token && equal(token, computeAuthToken(slug, hash));
}

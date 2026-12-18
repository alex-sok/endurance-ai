import { createHash } from "node:crypto";
import { equal, nonProduction } from "@/lib/security-store";

export const gates = ["logistics","investments","copperline"] as const;
type Gate = typeof gates[number];
export function gateKey(gate: Gate) {
  if (gate === "copperline") return process.env.COPPERLINE_PASSWORD;
  if (gate === "logistics") return nonProduction ? process.env.STAGING_LOGISTICS_PASSWORD : process.env.LOGISTICS_PASSWORD;
  return nonProduction ? process.env.STAGING_INVESTMENTS_PASSWORD : process.env.INVESTMENTS_PASSWORD;
}
export const gateCookie = (gate: Gate) => "endurance-" + gate + "-access";
// Match the domain-specific cookie issued by each production access form.
export function allowed(gate: Gate, id: string | undefined) {
  const key = gateKey(gate);
  if (!key || !id) return false;
  const expected = createHash("sha256").update(`${key}:${gate}-access-v1`).digest("base64url");
  return equal(expected, id);
}

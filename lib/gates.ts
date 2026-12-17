import { issueSession, cookieOptions, verifySession } from "@/lib/sessions";
import { equal, nonProduction } from "@/lib/security-store";
import { rateLimit, getIP } from "@/lib/rate-limit";
import { sameOrigin, readJson, privateHeaders } from "@/lib/http-security";
import { NextResponse } from "next/server";

export const gates = ["logistics","investments","copperline"] as const;
type Gate = typeof gates[number];
export function gateKey(gate: Gate) {
  if (gate === "copperline") return process.env.COPPERLINE_PASSWORD;
  if (gate === "logistics") return nonProduction ? process.env.STAGING_LOGISTICS_PASSWORD : process.env.LOGISTICS_PASSWORD;
  return nonProduction ? process.env.STAGING_INVESTMENTS_PASSWORD : process.env.INVESTMENTS_PASSWORD;
}
export const gateCookie = (gate: Gate) => "endurance-" + gate + "-access";
export async function allowed(gate: Gate, id: string | undefined) {
  const key = gateKey(gate);
  return !!key && !!await verifySession(id,"gate:"+gate,key);
}

export async function unlock(gate: Gate, request: Request) {
  const deny = (status: number) => NextResponse.json({ok:false}, {status,headers:privateHeaders});
  if (!sameOrigin(request)) return deny(403);
  if (!await rateLimit(gate + "-access:" + getIP(request), 5, 300_000)) return deny(429);
  const key = gateKey(gate);
  if (!key) return deny(503);
  const body = await readJson(request,1024).catch(() => null);
  if (typeof body?.password !== "string" || !equal(body.password,key)) return deny(401);
  const id = await issueSession("gate:" + gate, key, 8 * 3600);
  const response = NextResponse.json({ok:true},{headers:privateHeaders});
  response.cookies.set(gateCookie(gate),id,cookieOptions(8 * 3600));
  return response;
}

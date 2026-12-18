import { createHmac } from "node:crypto";
import { readJson, readRaw } from "@/lib/http-security";
import { equal, claim, nonProduction } from "@/lib/security-store";

// Sign the exact UTF-8 body, including its destination, timestamp and event ID.
// The signing key is independent of session credentials and environment.
export async function signedEvent(request: Request) {
  const key = nonProduction ? process.env.STAGING_WEBHOOK_SIGNING_KEY : process.env.WEBSITE_WEBHOOK_SIGNING_KEY;
  if (!key || key.length < 32) return null;
  const timestamp = request.headers.get("x-webhook-timestamp") ?? "";
  const id = request.headers.get("x-webhook-id") ?? "";
  const provided = request.headers.get("x-webhook-signature") ?? "";
  if (!/^\d{10}$/.test(timestamp) || Math.abs(Date.now()/1000-Number(timestamp))>300 ||
      !/^[a-zA-Z0-9_-]{8,128}$/.test(id) || !/^[0-9a-f]{64}$/.test(provided)) return null;
  try {
    const raw = request.body ? await readRaw(request,65_536) : "";
    const path = new URL(request.url).pathname;
    const expected = createHmac("sha256",key).update([path,timestamp,id,raw].join("\n")).digest("hex");
    if (!equal(provided,expected)) return null;
    const data = JSON.parse(raw || "{}");
    if (!data || typeof data !== "object" || Array.isArray(data) || !await claim("hook:"+path+":"+id, 86400_000)) return null;
    return data;
  } catch { return null; }
}

// The current production sender uses a different header on each route.
// Retire this compatibility path when the sender switches to signed events.
// Signed requests always require full validation, even with both credentials.
export async function portalEvent(request: Request, header: "x-webhook-secret" | "x-sync-secret") {
  const signed = ["x-webhook-id", "x-webhook-timestamp", "x-webhook-signature"].some(name => request.headers.has(name));
  if (nonProduction || signed) return signedEvent(request);
  const secret = process.env.SUPABASE_WEBHOOK_SECRET;
  if (!secret || !equal(request.headers.get(header) ?? "", secret)) return null;
  if (header === "x-sync-secret") return {};
  return readJson(request, 65_536).catch(() => null);
}

// Webhook credentials are never accepted from the incoming request.
export function slackDestination() {
  const value = nonProduction ? process.env.STAGING_SLACK_WEBHOOK : process.env.SLACK_WEBHOOK_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://hooks.slack.com" || url.username || url.password || url.search || url.hash ||
        !/^\/services\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/.test(url.pathname)) return null;
    return url.href;
  } catch {return null;}
}

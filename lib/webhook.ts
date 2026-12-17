import { createHmac } from "node:crypto";
import { readRaw } from "@/lib/http-security";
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

import { createHash } from "node:crypto";

// Only for trusted build output. Never derive a policy from request data or
// dynamic HTML. Browsers normalize newlines before hashing inline scripts.
export function staticScripts(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\ssrc\s*=/.test(attrs) || !body.trim()) continue;
    const digest = createHash("sha256").update(body.replace(/\r\n?/g,"\n")).digest("base64");
    hashes.add("'sha256-" + digest + "'");
  }
  return "script-src 'self'" + [...hashes].map(h => " " + h).join("");
}

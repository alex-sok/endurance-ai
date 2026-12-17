import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { PageFacts } from "./types.ts";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "0.0.0.0",
  "[::]",
  "[::1]",
]);

function isPrivateIp(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (normalized.includes(":")) {
    return (
      normalized === "::1" ||
      normalized === "::" ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("::ffff:127.") ||
      normalized.startsWith("::ffff:10.") ||
      normalized.startsWith("::ffff:0.") ||
      normalized.startsWith("::ffff:192.168.") ||
      normalized.startsWith("::ffff:169.254.")
    );
  }
  const parts = normalized.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return true;
  }
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Rejects non-public targets before any request. Throws on a blocked URL. */
export async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("invalid url");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("unsupported protocol");
  if (url.username || url.password) throw new Error("credentials");
  const host = url.hostname.replace(/\.+$/, "").toLowerCase();
  if (
    !host ||
    BLOCKED_HOSTS.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    throw new Error("blocked host");
  }
  if (isIP(host)) {
    if (isPrivateIp(host)) throw new Error("private ip");
    return url;
  }
  const records = await lookup(host, { all: true });
  if (records.length === 0 || records.some((record) => isPrivateIp(record.address))) {
    throw new Error("private resolution");
  }
  return url;
}

function decode(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function parsePublicPage(html: string, url: string | null): PageFacts {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const description =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i)?.[1] ??
    html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i)?.[1] ??
    "";
  const text = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);

  return {
    fetched: true,
    url,
    title: decode(title).replace(/\s+/g, " ").trim() || null,
    description: decode(description).replace(/\s+/g, " ").trim() || null,
    excerpt: text,
    error: null,
  };
}

export function emptyPage(error: string | null = null): PageFacts {
  return { fetched: false, url: null, title: null, description: null, excerpt: "", error };
}

async function readLimited(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    const slice = value.byteLength + total > maxBytes ? value.slice(0, maxBytes - total) : value;
    chunks.push(slice);
    total += slice.byteLength;
    if (slice.byteLength < value.byteLength) break;
  }
  reader.cancel().catch(() => undefined);
  return new TextDecoder().decode(Buffer.concat(chunks));
}

/** Fetches a public company page. Failures become an empty page with an error string. */
export async function fetchPublicPage(rawUrl: string, fetchImpl: typeof fetch = fetch): Promise<PageFacts> {
  let current: string;
  try {
    current = (await assertPublicUrl(rawUrl)).toString();
  } catch (err) {
    return emptyPage(err instanceof Error ? err.message : "blocked url");
  }

  for (let hop = 0; hop < 3; hop++) {
    let response: Response;
    try {
      response = await fetchImpl(current, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        headers: {
          accept: "text/html,text/plain;q=0.9",
          "user-agent": "endurance-lead-agent/0.1 (public page research; +https://endurancelabs.ai)",
        },
      });
    } catch (err) {
      return emptyPage(err instanceof Error ? err.message : "fetch failed");
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) return emptyPage("redirect missing location");
      try {
        current = (await assertPublicUrl(new URL(location, current).toString())).toString();
      } catch (err) {
        return emptyPage(err instanceof Error ? err.message : "blocked redirect");
      }
      continue;
    }

    if (!response.ok) return emptyPage(`http ${response.status}`);
    const type = response.headers.get("content-type") ?? "";
    if (type && !/text\/html|text\/plain|application\/xhtml/i.test(type)) {
      return emptyPage("not an html page");
    }
    const html = await readLimited(response, 200_000);
    return parsePublicPage(html, current);
  }

  return emptyPage("too many redirects");
}

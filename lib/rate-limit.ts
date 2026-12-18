import { consume } from "@/lib/security-store";

export async function rateLimit(key: string, limit = 20, windowMs = 60_000) {
  try {
    return await consume(key, limit, windowMs);
  } catch {
    console.error("[quota] Shared limiter unavailable");
    return false;
  }
}

export function getIP(request: Request): string {
  return (request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown").slice(0, 64);
}

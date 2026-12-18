import { allowed, parseEvent } from "@/lib/discovery-events";
import { privateHeaders, readBytes, sameOrigin } from "@/lib/http-security";

// Only 204 responses to the allowlisted paths count in the host's aggregate
// request metrics. No visitor table, request payload or referral URL is needed.
export async function POST(request: Request) {
  const headers = request.headers;
  const url = new URL(request.url);
  const respond = (status: number) => new Response(null, {status, headers: privateHeaders});
  if (!sameOrigin(request) || !allowed(headers.get("cookie") ?? "", headers.get("dnt"), headers.get("sec-gpc") === "1")) {
    return respond(403);
  }
  if (url.search || !parseEvent(url.pathname)) return respond(400);
  // The Next adapter can expose an empty POST as a readable stream.
  if (request.body) {
    try {
      await readBytes(request, 0);
    } catch {
      return respond(400);
    }
  }
  return respond(204);
}

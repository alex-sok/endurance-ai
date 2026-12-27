import { aerialConfig, buildAerialMap, licensedPrintImagery } from "@/lib/aerial-enrich";
import { findPreset } from "@/lib/aerial-presets";
import { getIP, rateLimit } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/http-security";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

function allowed(request: Request) {
  if (sameOrigin(request)) return true;
  const site = request.headers.get("sec-fetch-site");
  return site === "same-origin" || site === "none";
}

function bad() {
  return new Response(null, { status: 400 });
}

export async function GET(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 403 });
  if (!await rateLimit("aerial:" + getIP(request), 30, 60_000)) return new Response(null, { status: 429 });

  const url = new URL(request.url);
  if (url.searchParams.get("config") === "1") {
    return Response.json(aerialConfig(), { headers: { "Cache-Control": "private, no-store" } });
  }

  if (url.searchParams.get("print") === "1") {
    const lat = Number(url.searchParams.get("lat"));
    const lon = Number(url.searchParams.get("lon"));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return bad();
    const img = await licensedPrintImagery(lat, lon);
    if (!img) return new Response(null, { status: 404 });
    return new Response(img.body, {
      headers: {
        "Content-Type": img.headers.get("content-type") || "image/jpeg",
        "Cache-Control": "private, no-store",
      },
    });
  }

  const address = (url.searchParams.get("address") || url.searchParams.get("id") || "").trim();
  if (!address || address.length > 200) return bad();
  const data = await buildAerialMap(address);
  return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 403 });
  if (!await rateLimit("aerial:" + getIP(request), 20, 60_000)) return new Response(null, { status: 429 });
  const body = await request.json().catch(() => null);
  const address = String(body?.address || body?.id || "").trim();
  if (!address || address.length > 200) return bad();
  const preset = findPreset(address);
  const data = await buildAerialMap(preset?.id || address);
  return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

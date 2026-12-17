import { readJson } from "@/lib/http-security";
import { fingerprint } from "@/lib/security-store";
import { sameOrigin, safeReferrer } from "@/lib/http-security";
import bcrypt from "bcryptjs";
import { createClient, hasPortalStore } from "@/lib/supabase/server";
import { rateLimit, getIP } from "@/lib/rate-limit";
import { issueSession } from "@/lib/sessions";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!sameOrigin(request) || !hasPortalStore() || !/^[a-z0-9-]{1,100}$/.test(slug)) return new Response(null,{status:403});

  // ── Rate limit: 10 attempts per minute per IP ─────────────────────────────
  const ip = getIP(request);
  if (!await rateLimit(`auth:${ip}`, 10, 60_000)) {
    return new Response("Too many requests", { status: 429 });
  }

  let password: string;
  let replacement: string;
  let email: string;
  let name: string;
  try {
    const body = await readJson(request,16384);
    replacement = typeof body.replacement === "string" ? body.replacement : "";
    password = typeof body.password === "string" ? body.password.trim() : "";
    email    = typeof body.email    === "string" ? body.email.trim().toLowerCase() : "";
    name     = typeof body.name     === "string" ? body.name.trim() : "";
    if (Buffer.byteLength(password)>72 || email.length>254 || name.length>120) return new Response(null,{status:400});
    if (!password) return new Response("Password required", { status: 400 });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return new Response("Email required",    { status: 400 });
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const supabase = await createClient(true);
  const { data: portal, error } = await supabase
    .from("portals")
    .select("id, password_hash, credential_epoch, enroll_until")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !portal?.password_hash || !portal.credential_epoch) {
    await new Promise((r) => setTimeout(r, 200));
    return new Response("Unauthorized", { status: 401 });
  }

  if (!await rateLimit("portal-auth:" + portal.id, 30, 900_000)) {
    return new Response(null, {status:429});
  }
  if (!await bcrypt.compare(password, portal.password_hash)) {
    return new Response("Unauthorized", {status:401});
  }

  let epoch = portal.credential_epoch;
  if (portal.enroll_until) {
    if (!(Date.parse(portal.enroll_until)>Date.now())) return new Response(null,{status:410});
    if (!replacement) return new Response(null,{status:428});
    if (replacement === password || replacement.trim() !== replacement || replacement.length < 12 ||
        Buffer.byteLength(replacement)>72) return new Response(null,{status:422});
    // The database rotates the epoch on password changes. Only one concurrent
    // exchange can match the original epoch and the unexpired setup window.
    const hash = await bcrypt.hash(replacement,12);
    const {data:exchanged} = await supabase.from("portals")
      .update({password_hash:hash,enroll_until:null}).eq("id",portal.id)
      .eq("is_published",true).eq("credential_epoch",epoch)
      .gt("enroll_until",new Date().toISOString()).select("credential_epoch").single();
    if (!exchanged?.credential_epoch || exchanged.credential_epoch===epoch) {
      return new Response(null,{status:409});
    }
    epoch = exchanged.credential_epoch;
  }

  // ── Create analytics session ──────────────────────────────────────────────
  const userAgent = request.headers.get("user-agent")?.slice(0,256);
  const { data: session } = await supabase
    .from("portal_sessions")
    .insert({
      portal_id:  portal.id,
      email,
      name:       name || null,
      referrer:   safeReferrer(request),
      user_agent: userAgent,
      ip_hash:    ip ? fingerprint("ip:" + ip).slice(0, 16) : null,
    })
    .select("id")
    .single();

  // ── Set cookies ───────────────────────────────────────────────────────────
  if (!session) return new Response(null,{status:503});
  const authToken = await issueSession("portal:" + slug,epoch, 86400,session.id);
  const sessionId  = session?.id ?? "";
  const isProd     = process.env.NODE_ENV === "production";
  const maxAge     = 86400;

  const authCookie = [
    `portal_auth_${slug}=${authToken}`,
    "Path=/", "HttpOnly", "SameSite=Strict",
    `Max-Age=${maxAge}`,
    ...(isProd ? ["Secure"] : []),
  ].join("; ");

  // sid is NOT HttpOnly — the analytics hook reads it via document.cookie
  const sidCookie = [
    `portal_sid_${slug}=${sessionId}`,
    "Path=/", "SameSite=Strict",
    `Max-Age=${maxAge}`,
    ...(isProd ? ["Secure"] : []),
  ].join("; ");

  const headers = new Headers({"Cache-Control":"private, no-store"});
  headers.append("Set-Cookie", authCookie);
  headers.append("Set-Cookie", sidCookie);

  return new Response("ok", { status: 200, headers });
}

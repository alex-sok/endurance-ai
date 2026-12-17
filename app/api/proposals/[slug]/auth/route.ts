import { readJson } from "@/lib/http-security";
import { issueSession } from "@/lib/sessions";
import { sameOrigin } from "@/lib/http-security";
import bcrypt from "bcryptjs";
import {
  findPublishedProposal,
} from "@/lib/mission-proposals/server";
import { rateLimit, getIP } from "@/lib/rate-limit";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!sameOrigin(request)) return new Response(null, { status:403 });
  if (!await rateLimit(`proposal-auth:${getIP(request)}`, 10, 60000))
    return new Response("Please try again shortly.", { status: 429 });
  const { slug } = await params;
  let code: string;
  try {
    const v = await readJson(request,16384);
    code = typeof v.code === "string" ? v.code.trim() : "";
  } catch {
    return new Response("Invalid request", { status: 400 });
  }
  if (code.length < 8 || Buffer.byteLength(code) > 72)
    return new Response("Check your access code.", { status: 401 });
  const p = await findPublishedProposal(slug);
  if (!p || !(await bcrypt.compare(code, p.password_hash)))
    return new Response("Check your access code.", { status: 401 });
  const cookie = `proposal_auth_${slug}=${await issueSession("proposal:" + slug, p.password_hash, 604800)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  return new Response("ok", {
    headers: { "Set-Cookie": cookie, "Cache-Control": "no-store" },
  });
}

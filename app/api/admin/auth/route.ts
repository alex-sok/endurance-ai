import { cookies } from "next/headers";
import { z } from "zod";
import { allowedAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, getIP } from "@/lib/rate-limit";
import { readJson, sameOrigin, privateHeaders } from "@/lib/http-security";
import { issueSession, cookieOptions, revoke } from "@/lib/sessions";

const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(1).max(256),
  code: z.string().regex(/^\d{6}$/),
});

export async function POST(request: Request) {
  const denied = () => Response.json({ error: "Sign-in failed." }, { status: 401, headers: privateHeaders });
  if (!sameOrigin(request)) return denied();
  if (!await rateLimit("admin-auth:" + getIP(request),5,60_000)) {
    return Response.json({ error: "Please try again later." },{ status:429 });
  }
  const input = credentials.safeParse(await readJson(request,2048).catch(() => null));
  if (!input.success || !allowedAdmin(input.data.email)) return denied();
  const { email, password, code } = input.data;
  if (!await rateLimit("admin-account:" + email,8,900_000)) return denied();
  try {
    const { auth } = await createClient();
    const result = await auth.signInWithPassword({email,password});
    if (result.error || !result.data.user?.email_confirmed_at) return denied();
    try {
      const factors = await auth.mfa.listFactors();
      const factor = factors.data?.totp.find(f => f.status === "verified");
      if (!factor) return denied();
      const check = await auth.mfa.challengeAndVerify({factorId:factor.id,code});
      if (check.error || !check.data) return denied();
      const jar = await cookies();
      await revoke(jar.get("admin_auth")?.value);
      jar.set("admin_auth", await issueSession("admin","mfa-v1",3600,email),cookieOptions(3600));
      return Response.json({ok:true},{headers: privateHeaders});
    } finally { await auth.signOut({scope:"local"}).catch(() => {}); }
  } catch { return denied(); }
}

import { verifySession } from "@/lib/sessions";
import { hasPortalStore } from "@/lib/supabase/server";
export function allowedAdmin(email: string) {
  const entries = process.env.WEBSITE_ADMIN_EMAILS?.split(",").map(x => x.trim().toLowerCase());
  return !!email && entries?.includes(email) && hasPortalStore();
}
export async function adminAuthorized(token: string | undefined) {
  const session = await verifySession(token,"admin","mfa-v1");
  return Boolean(session && allowedAdmin(session.subject));
}

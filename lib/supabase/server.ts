import { createClient as supabase } from "@supabase/supabase-js";
import { nonProduction } from "@/lib/security-store";

// Never substitute production portal credentials in a preview or on staging.
function settings() {
  return nonProduction ? {
    url: process.env.STAGING_SUPABASE_URL,
    publicKey: process.env.STAGING_SUPABASE_ANON_KEY,
    service: process.env.STAGING_SUPABASE_SERVICE_KEY,
  } : {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publicKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    service: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export function hasPortalStore() {
  const c = settings();
  return Boolean(c.url && c.service);
}

export async function createClient(serviceRole = false) {
  const c = settings();
  const key = serviceRole ? c.service : c.publicKey;
  if (!c.url || !key) throw new Error("Portal service unavailable");
  return supabase(c.url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

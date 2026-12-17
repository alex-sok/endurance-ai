// Staging release check. Read site metadata and public availability only.
// An empty account body checks the credential and is rejected before creation.
import { createClient } from "@supabase/supabase-js";

const {
  NEXT_PUBLIC_SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: serviceKey,
  ENDURANCE_CRM_KEY: crmKey,
} = process.env;
if (!url || !serviceKey || !crmKey) throw new Error("Missing website routing or CRM configuration");

const db = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = new Date().toISOString();
const prior =
  "created_at.lt." + now + ",and(created_at.eq." + now + ",id.lt.00000000-0000-0000-0000-000000000000)";
const crm = "https://crm.endurancelabs.ai";

const leads = await db
  .from("site_leads")
  .select("id,type,created_at,company,email,name,mission", { head: true, count: "exact" })
  .in("type", ["web:alex", "web:ramzy", "web:pending", "pending:alex", "pending:ramzy"])
  .or(prior);
const list = await db.from("waitlist").select("email,name,company,source", { head: true }).limit(1);
if (leads.error || leads.count === null || list.error) {
  throw new Error(
    "Website tables unavailable. Routing status " + leads.status + ", waitlist status " + list.status,
  );
}
console.log("Verified private routing and waitlist tables");

const response = await fetch(crm + "/api/v1/tools/crm_create_account", {
  method: "POST",
  redirect: "error",
  signal: AbortSignal.timeout(15000),
  headers: { Authorization: "Bearer " + crmKey, "Content-Type": "application/json" },
  body: "{}",
});
if (response.status !== 400 || !(await response.text()).includes("invalid_arguments")) {
  throw new Error("Website CRM credential validation failed. HTTP " + response.status);
}
console.log("Verified CRM write scope without creating a record");
for (const [slug, name] of [
  ["alex", "Alex Sok"],
  ["ramzy", "Ramzy Azar"],
]) {
  const res = await fetch(crm + "/api/book/" + slug + "/slots", {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error("CRM scheduling unavailable for " + slug);
  const data = await res.json();
  if (data.hostName !== name || data.slotMinutes !== 30 || !Array.isArray(data.slots)) {
    throw new Error("Unexpected CRM calendar for " + slug);
  }
  console.log("Verified " + slug + " calendar, " + data.slots.length + " openings");
}

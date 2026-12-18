// Staging release check. Use the restricted staging login. No leads or
// invitations are created. Never fall back to a production service role.
import postgres from "postgres";

const {
  WEBSITE_DATABASE_URL: url,
  WEBSITE_ROUTING_SECRET: routing,
  WEBSITE_SESSION_SECRET: sessions,
  ENDURANCE_CRM_KEY: crmKey,
} = process.env;
if (process.env.VERCEL_TARGET_ENV !== "staging" || !url || !crmKey ||
    !routing || routing.length < 32 || !sessions || sessions.length < 32)
  throw new Error("Missing staging website configuration");

const db = postgres(url,{ssl:"verify-full",prepare:false,max:1,connect_timeout:8});
try {
  const [row] = await db`select current_user = 'website_runtime'
    and has_function_privilege(current_user,'web.reserve(text)','execute')
    and has_function_privilege(current_user,'web.finalize(text,boolean,uuid)','execute')
    and not has_table_privilege(current_user,'web.companies','select')
    and not has_schema_privilege(current_user,'web','create') as ok`;
  if (!row.ok) throw new Error("Unexpected role");
} catch {
  throw new Error("Website storage unavailable or misconfigured");
} finally { await db.end({timeout:1}); }
console.log("Verified restricted staging routing role");

const crm = "https://crm.endurancelabs.ai";
// An empty account body must be rejected before creation.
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

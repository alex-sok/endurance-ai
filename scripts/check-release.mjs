// Authenticated GETs only. Never request decryption or log API responses.
import {execFileSync} from "node:child_process";
const website = ["WEBSITE_DATABASE_URL","WEBSITE_SESSION_SECRET","WEBSITE_ROUTING_SECRET","ENDURANCE_CRM_KEY"];
const portal = ["WEBSITE_ADMIN_EMAILS","PORTAL_SESSION_SECRET","SUPABASE_WEBHOOK_SECRET","NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY"];
const project = "/projects/endurance-ai";
const read = path => JSON.parse(execFileSync("vercel",["api",path,"--method","GET","--scope","endurance-ai-labs-17c7b906"],
  {encoding:"utf8",stdio:["ignore","pipe","pipe"],timeout:30000}));
const issues = [];
try {
  const settings = read("/v9"+project);
  const staging = settings.customEnvironments?.find(e => e.slug==="staging" && e.branchMatcher?.pattern==="staging");
  if (!staging || settings.link?.productionBranch!=="main") issues.push("Check staging and main branch mappings");
  if (settings.ssoProtection?.deploymentType !== "preview") issues.push("Verify preview access protection");
  const rows = read("/v10"+project+"/env").envs;
  const prod = rows.filter(r=>r.target?.includes("production"));
  const stage = rows.filter(r=>staging && r.customEnvironmentIds?.includes(staging.id));
  for (const key of website) {
    const entry = stage.find(r=>r.key===key);
    if (!entry || entry.target?.length || entry.customEnvironmentIds.length!==1)
      issues.push("Missing or shared staging setting " + key);
  }
  for (const key of [...website,...portal]) {
    if (!prod.some(r=>r.key===key && !r.gitBranch)) issues.push("Missing production setting " + key);
  }
  for (const r of prod) {
    if (r.key.startsWith("NEXT_PUBLIC_")) continue;
    if (r.target.length !== 1 || r.customEnvironmentIds?.length) issues.push("Shared production binding " + r.key);
  }
  for (const r of rows) {
    if (!r.key.startsWith("NEXT_PUBLIC_") && r.target?.includes("preview") && !r.gitBranch)
      issues.push("Unrestricted preview credential " + r.key);
  }
  if (!prod.some(r=>r.key==="INVESTMENTS_PASSWORD"))
    console.log("Optional investments access stays disabled unless configured separately.");
  console.log("Metadata checks only. Verify enrollment, MFA and integration behavior independently.");
  issues.forEach(issue=>console.error(issue));
  if (issues.length) process.exitCode=1;
  else console.log("Required bindings and environment scopes present.");
} catch {
  console.error("Unable to read Vercel metadata. Check the CLI installation and authorized team access.");
  process.exitCode=2;
}

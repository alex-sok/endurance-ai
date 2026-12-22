// Local CLI sessions only. No credential is passed to the other service.
import { execFileSync } from "node:child_process";
import postgres from "postgres";

function cli(command,args,input) {
  try {
    return execFileSync(command,args,{
      input, encoding:"utf8", stdio:["pipe","pipe","pipe"], timeout:30000, maxBuffer:8000000,
    }).trim();
  } catch {
    throw new Error("Traffic source unavailable");
  }
}

export function api(path, query) {
  const result = cli("vercel", [
    "api", path, "--scope", "endurance-ai-labs-17c7b906", "--raw",
    ...(query ? ["--method","POST","--header","Content-Type: application/json","--input","-"] : []),
  ], JSON.stringify(query));
  try { return JSON.parse(result); }
  catch { throw new Error("Invalid metrics response"); }
}

export function websiteScope() {
  const project = api("/v9/projects/endurance-ai");
  if (project.name !== "endurance-ai" || !project.accountId || !project.id) throw new Error("Website project required");
  return { ownerId:project.accountId, projectIds:[project.id] };
}

export function websiteDB(project) {
  if (!project || !/^[a-z0-9-]+$/.test(project)) throw new Error("Project required");
  const uri = cli("neonctl", ["connection-string","main","--project-id",project,
    "--role-name","website_runtime","--database-name","neondb"]);
  return postgres(uri, { ssl:"verify-full", max:1, connect_timeout:9, prepare:false,
    connection:{statement_timeout:5000} });
}

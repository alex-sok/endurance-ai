// Read-only local preview using the website's Vercel CLI session. Never posts.
import { execFileSync } from "node:child_process";
import { projectReport, trafficReport } from "../lib/website-traffic.ts";

function api(path, query) {
  return JSON.parse(execFileSync("vercel", [
    "api", path, "--scope", "endurance-ai-labs-17c7b906", "--raw",
    ...(query ? ["--method", "POST", "--input", "-"] : []),
  ], {input: JSON.stringify(query), encoding:"utf8", timeout:30000, maxBuffer:8000000}));
}
const project = api("/v9/projects/endurance-ai");
const scope = {ownerId:project.accountId, projectIds:[project.id]};
const report = process.argv.includes("--requests")
  ? await trafficReport(new Date(),scope,async query => api("/v1/observability/metrics",query))
  : await projectReport(new Date(),scope,async url => api(url.pathname+url.search));
console.log(report.text);

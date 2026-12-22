// Read-only local preview using the website's Vercel CLI session. Never posts.
import { execFileSync } from "node:child_process";
import { trafficReport } from "../lib/website-traffic.ts";

function api(path, query) {
  return JSON.parse(execFileSync("vercel", [
    "api", path, "--scope", "endurance-ai-labs-17c7b906", "--raw",
    ...(query ? ["--method", "POST", "--input", "-"] : []),
  ], {input: JSON.stringify(query), encoding:"utf8", timeout:30000, maxBuffer:8000000}));
}
const project = api("/v9/projects/endurance-ai");
const report = await trafficReport(new Date(), {ownerId:project.accountId, projectIds:[project.id]},
  async query => api("/v1/observability/metrics", query));
console.log(report.text);

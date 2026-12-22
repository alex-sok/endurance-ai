// Read-only local preview using the website's Vercel CLI session. Never posts.
import { api, websiteScope } from "./traffic-sources.mjs";
import { projectReport, trafficReport } from "../lib/website-traffic.ts";

const scope = websiteScope();
const report = process.argv.includes("--requests")
  ? await trafficReport(new Date(),scope,async query => api("/v1/observability/metrics",query))
  : await projectReport(new Date(),scope,async url => api(url.pathname+url.search));
console.log(report.text);

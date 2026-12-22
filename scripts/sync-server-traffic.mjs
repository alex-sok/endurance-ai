// Refresh yesterday's aggregate counts independently of Search Console.
// A preview and a publish both use fixed production scope and never post.
import { isDeepStrictEqual, parseArgs } from "node:util";
import { reportDay } from "../lib/website-traffic.ts";
import {
  collectServerTraffic, readServerTraffic, renderServerTraffic, serverTrafficId, validateServerTraffic,
} from "../lib/server-traffic.ts";
import { api, websiteDB, websiteScope } from "./traffic-sources.mjs";

export async function saveServerTraffic(sql,input,day) {
  const value = validateServerTraffic(input,day);
  await sql`insert into web.receipts (id,payload,expires)
    values (${serverTrafficId(day)},${JSON.stringify(value)},now() + interval '2 days')
    on conflict (id) do update set payload=excluded.payload, expires=excluded.expires`;
  const stored = await readServerTraffic(sql,day);
  if (!isDeepStrictEqual(stored,value)) throw new Error("Readback mismatch");
}

async function run() {
  const {values} = parseArgs({options:{ project:{type:"string"}, publish:{type:"boolean"} }});
  const now = new Date(), day = reportDay(now).day;
  const data = await collectServerTraffic(now,websiteScope(),async q => api("/v1/observability/metrics",q));
  console.log("Server traffic",day,"PT");
  console.log(renderServerTraffic(data));
  if (!values.publish) return;
  const sql = websiteDB(values.project);
  try {
    await saveServerTraffic(sql,data,day);
    console.log("Verified server traffic",day);
  } finally { await sql.end({timeout:5}); }
}

if (import.meta.main) {
  run().catch(() => {
    console.error("Server traffic refresh failed. Check the CLI sessions, reporting window and aggregate readback.");
    process.exitCode = 1;
  });
}

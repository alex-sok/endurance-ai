// Local publisher only. No webhook, new credentials or public ingestion route.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import postgres from "postgres";
import { rankingId, readRankings, renderRankings, validRanking } from "../lib/traffic-rankings.ts";
import { reportDay } from "../lib/website-traffic.ts";

function google(kind, input) {
  const fields = input.split(",");
  const [start,asOf,impressions,clicks,position] = fields;
  if (fields.length !== (kind === "web" ? 5 : 4) ||
      !/^\d+$/.test(impressions) || !/^\d+$/.test(clicks)) return;
  const data = { kind, start, asOf, impressions: Number(impressions), clicks: Number(clicks) };
  if (kind === "googleAI") return data;
  if (position !== "-" && !/^\d+(\.\d+)?$/.test(position)) return;
  return { ...data, position: position === "-" ? null : Number(position) };
}

export function collect({ outputs, web, ai }, today) {
  const items = [];
  if (web) items.push(google("web",web));
  if (ai) items.push(google("googleAI",ai));
  if (outputs) {
    try {
      const script = fileURLToPath(new URL("traffic-reviews.py", import.meta.url));
      items.push(...JSON.parse(execFileSync("python3", ["-I",script,outputs],
        { encoding: "utf8", stdio: ["ignore","pipe","pipe"], timeout: 10000 })));
    } catch { /* Google can still be refreshed. */ }
  }
  return items.map(x => validRanking(x,today)).filter(Boolean);
}

export async function saveRanking(sql, input, today) {
  const value = validRanking(input,today);
  if (!value) throw new Error("Invalid ranking");
  // A delayed run cannot roll back a newer review. Re-reading an unchanged
  // weekly file also must not extend the lifetime of its measurements.
  await sql`insert into web.receipts as r (id, payload, expires)
    values (${rankingId(value.kind)}, ${JSON.stringify(value)}, now() + interval '28 days')
    on conflict (id) do update set payload = excluded.payload, expires = excluded.expires
    where r.payload <> excluded.payload
      and (r.payload::jsonb ->> 'asOf') <= (excluded.payload::jsonb ->> 'asOf')`;
}

async function run() {
  const { values } = parseArgs({ options: {
    outputs: {type:"string"}, web: {type:"string"}, ai: {type:"string"},
    project: {type:"string"}, publish: {type:"boolean"},
  }});
  const today = reportDay(new Date(),0).day;
  const items = collect(values,today);
  if (!items.length) throw new Error("No valid sources");
  if (!values.publish) {
    console.log(renderRankings(items,today));
    return;
  }
  if (!values.project || !/^[a-z0-9-]+$/.test(values.project)) throw new Error("Project required");
  const uri = execFileSync("neonctl", ["connection-string","main","--project-id",values.project,
    "--role-name","website_runtime","--database-name","neondb"],
    { encoding:"utf8", stdio:["ignore","pipe","pipe"], timeout: 20000 }).trim();
  const sql = postgres(uri, { ssl:"verify-full", max:1, connect_timeout:9, prepare:false,
    connection:{statement_timeout:5000} });
  try {
    for (const item of items) await saveRanking(sql,item,today);
    const stored = await readRankings(sql,today);
    for (const item of items) {
      const result = stored.find(x => x.kind === item.kind);
      if (!isDeepStrictEqual(item,result)) throw new Error("Readback mismatch");
      console.log("Verified",item.kind,item.asOf);
    }
    console.log(renderRankings(stored,today));
  } finally { await sql.end({timeout:5}); }
  if (items.length < 4) {
    console.warn("Partial refresh. Check missing inputs. Existing dated values were preserved.");
    process.exitCode = 2;
  }
}

if (import.meta.main) {
  run().catch(() => {
    // Never surface command output or connection errors containing credentials.
    console.error("Ranking refresh failed. Check inputs, project access and readback.");
    process.exitCode = 1;
  });
}

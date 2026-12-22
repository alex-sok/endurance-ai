import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { rankingId, readRankings, renderRankings, validRanking } from "../lib/traffic-rankings.ts";
import { collect, saveRanking } from "./sync-traffic-rankings.mjs";
import { saveServerTraffic } from "./sync-server-traffic.mjs";
import { readServerTraffic, serverTrafficId } from "../lib/server-traffic.ts";

const today = "2026-05-09";
const web = "2026-05-01,2026-05-07,80,4,6.3";
const ai = "2026-05-04,2026-05-06,12,0";

test("Google reports have independent dates, measured zeros and no combined total", () => {
  const rows = collect({ web, ai },today);
  assert.equal(rows.length,2);
  const text = renderRankings(rows,today);
  assert.match(text,/Google Search.*May 1–7\nAvg. position \*6.3\* · 80 impressions · 4 clicks · 5.0% CTR/);
  assert.match(text,/Google AI features.*May 4–6 · 12 impressions · 0 clicks/);
  assert.doesNotMatch(text,/92 impressions|overdue|0\/0/);
  assert.match(text,/Citations unavailable/);
  const empty = collect({web:"2026-05-05,2026-05-05,0,0,-"},today);
  assert.match(renderRankings(empty,today),/Position unavailable · 0 impressions · 0 clicks/);
});

test("bad inputs, extended ranges and future dates never replace a good result", () => {
  for (const invalid of ["",web + ",extra",web.replace("01","00"),web.replace("07","08"),
    web.replace("05-07","05-10"),web.replace("80","-3"),web.replace("6.3","0"),
    web.replace("6.3","<!channel>"),web.replace(",4,",",,")]) {
    assert.deepEqual(collect({web:invalid,ai},today).map(x=>x.kind),["googleAI"]);
  }
  const [value] = collect({web},today);
  assert.equal(validRanking({...value,notes:"private"},today),undefined);
  assert.equal(validRanking(value,"2026-06-04"),undefined);
  assert.match(renderRankings([value],"2026-05-12"),/update overdue/);
});

function samples(t) {
  const outputs = mkdtempSync(join(tmpdir(),"ranking-test-"));
  t.after(() => rmSync(outputs,{recursive:true,force:true}));
  const reviews = join(outputs,"seo/production/live-discovery");
  const recs = join(outputs,"workflow-proof/recommendations");
  for (const dir of [reviews,recs]) mkdirSync(dir,{recursive:true});
  const citations = ["\ufeffdate_pacific,service,question_id,status,citation,notes"];
  for (const name of ["ChatGPT Temporary Chat","Bing Copilot Search","Perplexity Incognito Search"]) {
    for (let i = 1; i <= 10; i++) {
      const result = i === 1 ? "unverified," : "completed with web sources," + Number(i === 2);
      citations.push([today,name,i,result,'"private, <!channel>\nnotes"'].join(","));
    }
  }
  const path = join(reviews,today+"-visibility.csv");
  writeFileSync(path,citations.join("\r\n"));
  const scores = ["date_pacific,service,question_id,status,recommendation,rank"];
  for (const name of ["ChatGPT","Grok","Perplexity"]) {
    const results = {planning:"complete,1,2",commissions:"complete,1,",pod:"blocked,,",roi:"complete,0,"};
    for (const [id,score] of Object.entries(results)) scores.push(["2026-05-05",name,id,score].join(","));
  }
  const recPath = join(recs,"2026-05-05.csv");
  writeFileSync(recPath,scores.join("\n"));
  return { outputs,path,citations,recPath,scores };
}

test("only eligible answers contribute, with separate question sets and unranked recommendations", t => {
  const {outputs} = samples(t);
  const items = collect({outputs},today);
  const text = renderRankings(items,today);
  assert.match(text,/May 9 · Cited in \*3\/27\* answers · 3 excluded/);
  assert.match(text,/ChatGPT 1\/9 · Perplexity 1\/9 · Copilot 1\/9/);
  assert.match(text,/May 5 · Recommendation checks/);
  assert.match(text,/Freight · recommended in \*6\/6\* · #2 in 3 · 3 without a rank/);
  assert.match(text,/ROI calculator · recommended in \*0\/3\*/);
  assert.doesNotMatch(text+JSON.stringify(items),/private|!channel|notes|question_id|overdue/);
  assert.match(renderRankings(items,"2026-05-15"),/May 5 · update overdue/);
});

test("partial files, repeated pairs, invalid ranks and missing reviews are isolated", t => {
  const { outputs,path,citations,recPath,scores } = samples(t);
  writeFileSync(path,citations.slice(0,-1).join("\n"));
  assert.deepEqual(collect({outputs,web},today).map(x=>x.kind),["web","recommendations"]);
  writeFileSync(path,[...citations.slice(0,-1),citations[1]].join("\n"));
  writeFileSync(recPath,scores.join("\n").replace("complete,0,","complete,0,1"));
  assert.deepEqual(collect({outputs},today),[]);
  assert.equal(collect({outputs:join(outputs,"missing"),ai},today).length,1);
});

test("runtime SQL isolates the four ranking slots, daily server counts and delivery receipts", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec("create role website_runtime");
  await db.exec(readFileSync(new URL("../db/001_website.sql",import.meta.url),"utf8"));
  await db.exec("set role website_runtime");
  // Bind postgres.js tagged statements against an isolated Postgres instance.
  function sql(parts,...args) {
    if (!parts.raw) return parts;
    const params = [];
    const bind = v => "$" + params.push(v);
    const query = args.reduce((s,v,i) => s + (Array.isArray(v) ?
      "(" + v.map(bind).join(",") + ")" : bind(v)) + parts[i+1],parts[0]);
    return db.query(query,params).then(result => result.rows);
  }
  const {outputs} = samples(t);
  const items = collect({outputs,web,ai},today);
  const other = "a".repeat(64);
  await sql`insert into web.receipts values (${other}, 'sent', now()+interval '1 day')`;
  for (const x of items) await saveRanking(sql,x,today);
  const server = {current:{day:today,requests:9,addresses:2},previous:null};
  await saveServerTraffic(sql,server,today);
  assert.deepEqual(await readServerTraffic(sql,today),server);
  const full = {...server,pages:[["/demos",6],["/",3]],
    sources:{direct:4,internal:3,external:[["Google",2]]}};
  await saveServerTraffic(sql,full,today);
  assert.deepEqual(await saveServerTraffic(sql,server,today),full);
  const revised = {...server,current:{...server.current,requests:11}};
  assert.deepEqual(await saveServerTraffic(sql,revised,today),revised);
  assert.equal(await readServerTraffic(sql,"2026-05-10"),null);
  await assert.rejects(saveServerTraffic(sql,{...server,private:"hidden"},today));
  await sql`update web.receipts set expires=now() where id=${serverTrafficId(today)}`;
  assert.equal(await readServerTraffic(sql,today),null);
  const [first] = items;
  await saveRanking(sql,{...first,asOf:"2026-05-06"},today);
  const sorted = values => values.toSorted((a,b)=>a.kind.localeCompare(b.kind));
  assert.deepEqual(sorted(await readRankings(sql,today)),sorted(items));
  await saveRanking(sql,{...first,clicks:5},today);
  assert.equal((await readRankings(sql,today)).find(x=>x.kind==="web").clicks,5);
  await sql`update web.receipts set payload='not JSON' where id=${rankingId("web")}`;
  await sql`update web.receipts set payload=${JSON.stringify(first)} where id=${rankingId("googleAI")}`;
  await sql`update web.receipts set expires=now() where id=${rankingId("recommendations")}`;
  assert.deepEqual((await readRankings(sql,today)).map(x=>x.kind),["citations"]);
  assert.deepEqual(await sql`select payload from web.receipts where id=${other}`,[{payload:"sent"}]);
});

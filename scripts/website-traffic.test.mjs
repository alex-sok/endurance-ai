import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isReportTime, trafficReport, reportDay, metricsReader, scheduledTraffic, zone } from "../lib/website-traffic.ts";
import { postTraffic } from "../lib/traffic-delivery.ts";

const scope = { ownerId:"team_example", projectIds:["prj_example"] };
const now = new Date("2026-12-21T16:00:00Z");
const row = (requestPath,botCategory,referrerHostname,total) => ({
  dimensions:{requestPath,botCategory,referrerHostname}, values:{total},
});
const sample = [row("/","","www.google.com",51),row("/book","","chatgpt.com",2),
  row("/","unknown","",40),row("/","ai_crawler","chatgpt.com",48),
  row("/mission/client","","",270),row("/about","","<!channel>",1),row("/?private","","",3)];
const answer = (q,summary) => ({meta:{effectiveTimeRange:q.timeRange},pagination:{hasMore:false},summary});

test("private schedule uses Pacific calendar days, including both DST transitions", () => {
  const settings = JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
  assert.deepEqual(settings.schedules["website-traffic"],{schedule:"0 8 * * *",timezone:zone,function:"api/website-traffic"});
  assert.equal(settings.functions["app/api/website-traffic/route.ts"].experimentalTriggers[0].type,"schedule/v1beta");
  assert.deepEqual(reportDay(new Date("2026-03-09T15:00Z")).timeRange,
    {start:"2026-03-08T08:00:00.000Z",end:"2026-03-09T07:00:00.000Z"});
  assert.deepEqual(reportDay(new Date("2026-11-02T16:00Z")).timeRange,
    {start:"2026-11-01T07:00:00.000Z",end:"2026-11-02T08:00:00.000Z"});
  assert.equal(reportDay(new Date("2027-01-01T16:00Z")).day,"2026-12-31");
  assert.equal(isReportTime(new Date("2026-07-12T15:00:00Z")),true);
  assert.equal(isReportTime(now),true);
  assert.equal(isReportTime(new Date("2026-12-21T15:00:00Z")),false);
  assert.equal(reportDay(now,8).day,"2026-12-13");
});

test("report filters private pages, compares weekdays and separates visitors, automation and referrals", async () => {
  const report = await trafficReport(now, scope, async q => {
    assert.deepEqual(q.scope,scope);
    assert.match(q.filter,/environment:production/);
    const prior = q.timeRange.start.startsWith("2026-12-13");
    if (q.metrics.visitors) return answer(q,[{dimensions:{},values:{visitors:prior?4:6,total:11}}]);
    if (q.groupBy.includes("eventName")) {
      return answer(q,[{dimensions:{eventName:"booking-confirmed"},values:{total:2}}]);
    }
    return answer(q,prior?[row("/","","",71)]:sample);
  });
  assert.equal(report.day,"2026-12-20");
  assert.match(report.text,/6 opted-in visitors.*11 views.*vs 4 last week \(\+50%\)/);
  assert.match(report.text,/2 booking confirmations/);
  assert.match(report.text,/142 vs 71 last week \(\+100%\)/);
  assert.match(report.text,/48 known bots · 40 unknown · 54 without a bot label/);
  assert.match(report.text,/Google \(51\).*ChatGPT \(2\).*2 from AI tools/);
  assert.doesNotMatch(report.text,/client|mission|private|!channel/);
});

test("empty browser data is unavailable, truncated or failed request data is never zero", async () => {
  const {text} = await trafficReport(now,scope,async q => answer(q,q.groupBy.includes("requestPath") ? sample : []));
  assert.match(text,/Visitor count unavailable/);
  assert.doesNotMatch(text,/0 opted-in|0 booking confirmations/);
  await assert.rejects(trafficReport(now,scope,async () => null),/Incomplete/);
  await assert.rejects(trafficReport(now,scope,async q => ({...answer(q,[]),pagination:{hasMore:true}})),/truncated/);
  await assert.rejects(trafficReport(now,scope,async q => answer(q,[row("/","","",null)])),/Incomplete/);
});

test("reader only uses the Vercel metrics API and keeps credentials out of errors", async t => {
  t.mock.method(globalThis,"fetch",async (url,options) => {
    assert.equal(url.origin+url.pathname,"https://api.vercel.com/v1/observability/metrics");
    assert.equal(options.redirect,"error");
    assert.equal(options.headers.Authorization,"Bearer test");
    return new Response("private error",{status:403});
  });
  await assert.rejects(metricsReader("test")({scope}),/^Error: Metrics rejected query \(403\)$/);
});

test("a website token without team metrics uses the production Web Analytics API", async t => {
  const requests = [];
  t.mock.method(globalThis,"fetch",async (url,options) => {
    requests.push([url,options]);
    if (options.method === "POST") return new Response("restricted",{status:403});
    const {by,since,until} = Object.fromEntries(url.searchParams);
    const old = since.startsWith("2026-12-13");
    const data = {
      environment:[{environment:"production",visitors:old?4:6,pageviews:9}],
      requestPath:[{requestPath:"/book",pageviews:4,visitors:3},{requestPath:"/mission/private",pageviews:5,visitors:4}],
      referrerHostname:[{referrerHostname:"chatgpt.com",pageviews:3,visitors:2},
        {referrerHostname:"<!channel>",pageviews:1,visitors:1}],
      eventName:[{eventName:"demo-use",count:2}],
    }[by];
    return Response.json({version:1,query:{since,until:new Date(Date.parse(until)+1),groupBy:[by]},data});
  });
  const {text} = await scheduledTraffic(now,scope,"fixture");
  assert.match(text,/6 opted-in visitors.*9 page views.*vs 4 last week \(\+50%\)/);
  assert.match(text,/\/book \(4\)/);
  assert.match(text,/ChatGPT \(3\).*3 views from AI tools/);
  assert.match(text,/2 demo interactions/);
  assert.doesNotMatch(text,/private|mission|!channel|fixture/);
  const gets = requests.filter(([,options])=>options.method==="GET");
  assert.equal(gets.length,5);
  for (const [url,options] of requests) {
    assert.equal(url.origin,"https://api.vercel.com");
    assert.equal(url.searchParams.get("projectId"),scope.projectIds[0]);
    assert.equal(url.searchParams.get("teamId"),scope.ownerId);
    assert.equal(options.redirect,"error");
    if (options.method === "GET") {
      assert.match(url.pathname,/^\/v1\/query\/web-analytics\/(visits|events)\/aggregate$/);
      assert.equal(url.searchParams.get("filter"),"environment eq 'production'");
      assert.match(url.searchParams.get("until"),/T07:59:59.999Z$/);
    }
  }
});

test("do not post false zeroes on missing opt-ins, incomplete days or rejected credentials", async t => {
  let mode = "empty";
  t.mock.method(globalThis,"fetch",async (url,options) => {
    if (options.method === "POST") return Response.json({error:{message:"Bad parameter: secret details"}},{status:400});
    if (mode === "denied") return Response.json({error:{message:"Permission denied: secret details"}},{status:403});
    const {by,since,until} = Object.fromEntries(url.searchParams);
    return Response.json({version:1,query:{since,until:mode==="partial"?since:new Date(Date.parse(until)+1),groupBy:[by]},data:[]});
  });
  const {text} = await scheduledTraffic(now,scope,"fixture");
  assert.match(text,/No opted-in page views recorded/);
  assert.doesNotMatch(text,/0 visitors|0 demo|0 booking|secret details/);
  mode = "partial";
  await assert.rejects(scheduledTraffic(now,scope,"fixture"),/Incomplete Web Analytics day/);
  mode = "denied";
  await assert.rejects(scheduledTraffic(now,scope,"fixture"),/^Error: Web Analytics rejected query \(403\) access$/);
});

test("Slack gets a single post per date and no fallback to lead alerts", async t => {
  const hook = "https://hooks.slack.com/services/test/team/example";
  const report = {day:"2026-12-17",text:"aggregate report"};
  const calls = t.mock.method(globalThis,"fetch",async (url,options) => {
    assert.equal(url,hook);
    assert.equal(options.redirect,"error");
    assert.deepEqual(JSON.parse(options.body),{text:report.text,unfurl_links:false,unfurl_media:false});
    return new Response("ok");
  });
  await assert.rejects(postTraffic(report,hook+".evil"),/Dedicated/);
  const results = await Promise.all([postTraffic(report,hook),postTraffic(report,hook)]);
  assert.deepEqual(results.sort(),["already claimed","sent"]);
  assert.equal(calls.mock.callCount(),1);
});

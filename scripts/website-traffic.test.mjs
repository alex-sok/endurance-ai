import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isReportTime, trafficReport, reportDay, metricsReader, zone } from "../lib/website-traffic.ts";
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

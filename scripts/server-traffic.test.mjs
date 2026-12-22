import assert from "node:assert/strict";
import { test } from "node:test";
import { publicPages } from "../lib/seo.ts";
import { projectReport } from "../lib/website-traffic.ts";
import { collectServerTraffic, renderServerTraffic, validateServerTraffic } from "../lib/server-traffic.ts";

const now = new Date("2026-03-09T14:00Z");
const scope = {ownerId:"team_example", projectIds:["prj_example"]};
const row = (requests=12,addresses=5,all=80) => ({dimensions:{},values:{all,requests,addresses}});
const result = (q,...summary) => ({meta:{effectiveTimeRange:q.timeRange},pagination:{hasMore:false},summary});

test("server traffic is restricted to one project and daily public HTML totals with identical bot filters", async () => {
  const queries = [];
  const data = await collectServerTraffic(now,scope,async q => {
    queries.push(q);
    return result(q,queries.length === 1 ? row() : row(6,4));
  });
  assert.equal(queries.length,2);
  assert.deepEqual(queries[0].timeRange,{start:"2026-03-08T08:00:00.000Z",end:"2026-03-09T07:00:00.000Z"});
  assert.deepEqual(queries[1].timeRange,{start:"2026-03-01T08:00:00.000Z",end:"2026-03-02T08:00:00.000Z"});
  for (const q of queries) {
    assert.deepEqual(q.scope,scope);
    assert.deepEqual(q.groupBy,[]);
    assert.equal(q.rowLimit,1);
    assert.match(q.filter,/requestHostname:endurancelabs\.ai and environment:production and requestMethod:GET and httpStatus:200 and contentType:text\/html\*/);
    assert.deepEqual([...q.filter.matchAll(/"([^"]+)"/g)].map(x=>x[1]),Object.keys(publicPages));
    const {requests,addresses} = q.metrics;
    assert.equal(requests.metric,"vercel.cdn_request.count");
    assert.equal(addresses.metric,requests.metric);
    assert.equal(requests.aggregation,"count");
    assert.equal(addresses.aggregation,"unique");
    assert.deepEqual(addresses.dimensions,["clientIp"]);
    assert.equal(addresses.filter,requests.filter);
    for (const required of ['botCategory:""','botVerified:""','botName:""','isPrefetchRequest:',
      "httpAccept:*text/html*","not clientUserAgent:","Endurance*","*bot*","*Headless*"]) {
      assert.ok(requests.filter.includes(required));
    }
  }
  assert.deepEqual(data,{current:{day:"2026-03-08",requests:12,addresses:5},
    previous:{day:"2026-03-01",requests:6,addresses:4}});
  const text = renderServerTraffic(data);
  assert.match(text,/12 public page requests.*vs 6 last week \(\+100%\)/);
  assert.match(text,/5 distinct IP addresses.*vs 4 last week \(\+25%\)/);
  assert.doesNotMatch(text,/visitors|clientIp|80/);
  await assert.rejects(collectServerTraffic(now,{...scope,projectIds:[]},async () => null),/project required/);
});

test("a confirmed filtered zero is separate from missing data or a missing comparison", async () => {
  const data = await collectServerTraffic(now,scope,async q =>
    q.timeRange.start.startsWith("2026-03-08") ? result(q,row(0,0)) : null);
  assert.equal(data.previous,null);
  assert.match(renderServerTraffic(data),/0 public page requests.*no baseline/);
  assert.match(renderServerTraffic(null),/unavailable/);
  assert.doesNotMatch(renderServerTraffic(null),/0/);
});

test("partial, grouped, mismatched and impossible results never become a daily summary", async () => {
  for (const read of [
    q=>result(q), q=>result(q,row(),row()), q=>result(q,row(0,0,0)), q=>result(q,row(5,6)),
    q=>result(q,row(9,2,3)), q=>result(q,row(1,0)), q=>result(q,row(1,null)),
    q=>result(q,{...row(),dimensions:{private:"hidden"}}),
    q=>({...result(q,row()),pagination:{hasMore:true}}),
    q=>({...result(q,row()),meta:{effectiveTimeRange:q.timeRange,excludedIntervals:[{}]}}),
    q=>({...result(q,row()),meta:{effectiveTimeRange:{...q.timeRange,end:now.toISOString()}}}),
  ]) await assert.rejects(collectServerTraffic(now,scope,read));
  const data = await collectServerTraffic(now,scope,async q => result(q,row()));
  assert.throws(()=>validateServerTraffic(data,"2026-03-09"));
  assert.throws(()=>validateServerTraffic({...data,previous:data.current},data.current.day));
  assert.throws(()=>validateServerTraffic({...data,current:{...data.current,userAgent:"<!channel>"}},data.current.day));
});

test("server counts remain visible and distinct from an empty opt-in day", async () => {
  const data = await collectServerTraffic(now,scope,async q => result(q,row(1,1)));
  const report = await projectReport(now,scope,async url => {
    const {by,since,until} = Object.fromEntries(url.searchParams);
    return {version:1,query:{since,until:new Date(Date.parse(until)+1),groupBy:[by]},data:[]};
  },renderServerTraffic(data));
  assert.match(report.text,/1 public page request\*/);
  assert.match(report.text,/1 distinct IP address\*/);
  assert.match(report.text,/Opted-in Web Analytics\*\nNo opted-in page views recorded/);
  assert.doesNotMatch(report.text,/0 visitors|Total site traffic is unknown/);
});

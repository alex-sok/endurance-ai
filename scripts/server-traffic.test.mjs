import assert from "node:assert/strict";
import { test } from "node:test";
import { publicPages } from "../lib/seo.ts";
import { projectReport } from "../lib/website-traffic.ts";
import { collectServerTraffic, renderServerTraffic, validateServerTraffic } from "../lib/server-traffic.ts";

const now = new Date("2026-03-09T14:00Z");
const scope = {ownerId:"team_example", projectIds:["prj_example"]};
const row = (requests=12,addresses=5,all=80) => ({dimensions:{},values:{all,requests,addresses}});
const result = (q,...summary) => ({meta:{effectiveTimeRange:q.timeRange},pagination:{hasMore:false},summary});
const page = (requestPath,requests) => ({dimensions:{requestPath},values:{requests}});
function sources(q,values) {
  const zero = Object.fromEntries(Object.keys(q.metrics).map(key => [key,0]));
  return result(q,{dimensions:{},values:{...zero,...values}});
}

test("server traffic is restricted to one project and daily public HTML totals with identical bot filters", async () => {
  const queries = [];
  const data = await collectServerTraffic(now,scope,async q => {
    queries.push(q);
    if (q.groupBy.includes("requestPath")) return result(q,page("/",8),page("/demos",4));
    if (q.metrics.direct) return sources(q,{requests:12,internal:5,direct:3,google:2,chatgpt:1});
    return result(q,queries.length === 1 ? row() : row(6,4));
  });
  assert.equal(queries.length,4);
  assert.deepEqual(queries[0].timeRange,{start:"2026-03-08T08:00:00.000Z",end:"2026-03-09T07:00:00.000Z"});
  assert.deepEqual(queries[1].timeRange,{start:"2026-03-01T08:00:00.000Z",end:"2026-03-02T08:00:00.000Z"});
  for (const q of queries.slice(0,2)) {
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
  const [day,,pages,refs] = queries;
  for (const q of [pages,refs]) {
    assert.deepEqual(q.timeRange,day.timeRange);
    assert.deepEqual(q.scope,day.scope);
    assert.equal(q.filter,day.filter+" and "+day.metrics.requests.filter);
    assert.ok(Object.values(q.metrics).every(x=>x.aggregation==="count" && !x.dimensions));
    assert.doesNotMatch(JSON.stringify(q),/referrerUrl|clientIp|visitorId|requestId/);
  }
  assert.deepEqual(pages.groupBy,["requestPath"]);
  assert.deepEqual(refs.groupBy,[]);
  assert.match(refs.metrics.internal.filter,/\*\.endurancelabs\.ai/);
  assert.equal(refs.metrics.direct.filter,'referrerHostname:""');
  assert.match(refs.metrics.chatgpt.filter,/chatgpt\.com/);
  assert.match(refs.metrics.google.filter,/www\.google\.com/);
  assert.deepEqual(data,{current:{day:"2026-03-08",requests:12,addresses:5},
    previous:{day:"2026-03-01",requests:6,addresses:4},
    pages:[["/",8],["/demos",4]],sources:{direct:3,internal:5,
      external:[["Google",2],["ChatGPT",1],["Other sites",1]]}});
  const text = renderServerTraffic(data);
  assert.match(text,/12 public page requests.*vs 6 last week \(\+100%\)/);
  assert.match(text,/5 distinct IP addresses.*vs 4 last week \(\+25%\)/);
  assert.match(text,/Home \(8\).*\/demos \(4\)/);
  assert.match(text,/4 external · 3 direct or unknown · 5 internal/);
  assert.match(text,/Google \(2\).*ChatGPT \(1\).*Other sites \(1\)/);
  assert.doesNotMatch(text,/visitors|clientIp|80/);
  await assert.rejects(collectServerTraffic(now,{...scope,projectIds:[]},async () => null),/project required/);
});

test("a confirmed filtered zero is separate from missing data or a missing comparison", async () => {
  const data = await collectServerTraffic(now,scope,async q =>
    q.timeRange.start.startsWith("2026-03-08") ? result(q,row(0,0)) : null);
  assert.equal(data.previous,null);
  assert.deepEqual(data.pages,[]);
  assert.deepEqual(data.sources,{internal:0,direct:0,external:[]});
  assert.match(renderServerTraffic(data),/0 public page requests.*no baseline/);
  assert.match(renderServerTraffic(null),/unavailable/);
  assert.doesNotMatch(renderServerTraffic(null),/0/);
});

test("sort the complete page inventory before limiting it and keep totals independent of page ranks", async () => {
  const data = await collectServerTraffic(now,scope,async q => {
    if (q.metrics.addresses) return result(q,row());
    if (q.metrics.direct) return sources(q,{requests:12,internal:10,direct:2});
    if (q.cursor === "next") return result(q,page("/",5),page("/products",1),page("/brain-os",2));
    return {...result(q,page("/about",1),page("/book",1),page("/demos",2)),
      pagination:{hasMore:true,nextCursor:"next"}};
  });
  assert.deepEqual(data.pages,[["/",5],["/brain-os",2],["/demos",2],["/about",1],["/book",1]]);
  assert.match(renderServerTraffic(data),/0 external · 2 direct or unknown · 10 internal/);
  assert.doesNotMatch(renderServerTraffic(data),/Top external referrers/);
});

test("untrusted paths, duplicate pages and missing data suppress only the incomplete breakdown", async () => {
  for (const invalid of [[page("/book?raw",12)],[page("/mission/private",12)],[page("/<!channel>",12)],
    [page("/",6),page("/",6)],[page("/",11)]]) {
    const data = await collectServerTraffic(now,scope,async q => {
      if (q.metrics.addresses) return result(q,row());
      if (q.metrics.direct) return sources(q,{requests:12,linkedin:8,direct:4});
      return result(q,...invalid);
    });
    const text = renderServerTraffic(data);
    assert.match(text,/Top pages by requests\* · unavailable/);
    assert.match(text,/LinkedIn \(8\)/);
    assert.doesNotMatch(JSON.stringify(data)+text,/private|mission|raw|!channel/);
  }
});

test("reject inconsistent attribution, unsafe cache entries and arbitrary source names", async () => {
  for (const source of [{requests:13},{requests:12,internal:10,direct:3},{requests:12,google:null}]) {
    const data = await collectServerTraffic(now,scope,async q => {
      if (q.metrics.addresses) return result(q,row());
      if (q.metrics.direct) return sources(q,source);
      return result(q,page("/",12));
    });
    const text = renderServerTraffic(data);
    assert.match(text,/Home \(12\)/);
    assert.match(text,/Traffic sources\* · unavailable/);
    for (const fields of [{pages:[["/private",12]]},{pages:[["/",13]]},
      {sources:{internal:0,direct:0,external:[["<!here>",12]]}},
      {sources:{internal:0,direct:0,external:[["Google",6],["Google",6]]}},
      {sources:{internal:1,direct:0,external:[]}}]) {
      assert.throws(()=>validateServerTraffic({...data,...fields},data.current.day));
    }
  }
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

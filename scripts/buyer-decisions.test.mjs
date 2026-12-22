import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exampleLinks, homeChoices } from "../app/landing/example-links.ts";
import { commercialMeeting, commercialForKey, quoteChoices } from "../app/book/commercial-meetings.ts";
import { meetingForKey } from "../app/book/industry-meetings.ts";
import { estimate, example, rateComparison } from "../app/tools/ai-agent-roi/estimate.ts";
import { assumptions } from "../app/tools/ai-agent-roi/rollout.ts";
import { compareBids, bidMemo, secondBid } from "../app/tools/ai-agent-roi/quotes.ts";
import { backwardSchedule, defaults, planMemo } from "../app/enterprise/calendar.ts";
import { allPlans } from "../app/pilots/plan.ts";
import { pilotMeeting, scopes } from "../app/pilots/purchasing.ts";

test("all five scene agendas, four quotes and 31 page defaults are safe to forward", () => {
  const pages = ["/",
    "/products",
    "/about",
    "/values",
    "/demos",
    "/compatibility",
    "/use-cases",
    "/brain-os",
    "/brain-os/technical",
    "/brain-os/use-cases",
    "/crm",
    "/looking-glass",
    "/case-studies",
    "/case-studies/freight-load-planning",
    "/use-cases/freight-brokerage",
    "/workflows",
    "/workflows/commission-reconciliation",
    "/workflows/carrier-invoice-audit",
    "/workflows/detention-recovery",
    "/workflows/proof-of-delivery",
    "/workflows/rate-confirmation",
    "/financial-ops",
    "/financial-ops/accounts-payable",
    "/financial-ops/duplicate-invoices",
    "/financial-ops/collections",
    "/financial-ops/bank-reconciliation",
    "/financial-ops/month-end-close",
    "/walkthroughs/late-load",
    "/walkthroughs/construction-wip",
    "/walkthroughs/property-screening",
    "/walkthroughs/deal-funding"];
  assert.equal(new Set(pages).size,31);
  assert.equal(new Set(exampleLinks.map(x=>x.focus.href)).size,5);
  assert.equal(new Set(quoteChoices.map(x=>x.href)).size,4);
  for (const f of [...pages.map(commercialMeeting), ...quoteChoices, ...exampleLinks.map(x=>x.focus)]) {
    assert.match(f.href, /^\/book\?assessment=[.a-z0-9-]+$/);
    const k = f.href.split("=")[1];
    assert.deepEqual(commercialForKey(k) ?? meetingForKey(k),f);
    assert.notEqual(f.plan.title, "Book a live demo");
    assert.equal(f.plan.steps.length,3);
    assert.ok(f.workflow.length <= 100);
    assert.doesNotMatch(f.plan.prompt,/revised drawing/i);
  }
  assert.equal(homeChoices.length,7);
  assert.equal(commercialForKey("page."),undefined);
});

const result = estimate(example);
const compare = (b={},r=assumptions) => compareBids(example,result,r,{ ...secondBid,...b });
test("competing quotes share the baseline and cap fees at the last affordable cent", () => {
  const {a,b,conclusion}=compare();
  assert.equal(a.model.active,21);
  assert.equal(a.model.current,2640000);
  assert.equal(a.model.base.net,130000);
  assert.equal(b.model.base.net,35000);
  assert.equal(a.limit,36190);
  assert.equal(b.limit,26666);
  assert.match(conclusion,/Quote A costs \$950 less/);
  assert.ok(compare({ fees:"266.66" }).b.model.base.net>=0);
  assert.ok(compare({ fees:"266.67" }).b.model.base.net<0);
  assert.equal(compare({setup:"100000"}).b.limit,null);
  assert.match(compare({setup:"1200",fees:"300"}).conclusion,/equal first-year cost/);
  assert.match(compare({fees:"10",setup:"0",staff:"0"}).conclusion,/Quote B/);
  assert.match(compare({fees:"10"},{...assumptions,loss:"5000",currentMisses:"0"}).conclusion,/Both quotes exceed/);
  for(const field of ["fees","setup","staff","shared","pilotMisses"]) assert.equal(compare({[field]:"-1"}), null);
  assert.equal(compare({fees:"20.234"}),null);
  assert.equal(compare({pilotMisses:"2.5"}),null);
  assert.equal(compareBids(example,{...result,net:null},assumptions,secondBid),null);
  const summary=bidMemo(example,rateComparison(example).estimate,assumptions,secondBid,true);
  assert.match(summary,/Quote B/);
  assert.match(summary,/Maximum under downside/);
  assert.doesNotMatch(summary,/undefined|NaN|Infinity/);
});

test("each pilot has a dated decision, role and technical check with its own meeting",()=>{
  const plans=allPlans();
  assert.equal(plans.length,12);
  for(const p of plans) {
    const scope=scopes[p.slug];
    const context={title:p.industry,reviewer:p.owner,sponsor:scope.sponsor,test:scope.proof,meeting:pilotMeeting("pilot."+p.slug).href};
    const calendar=backwardSchedule(defaults,context);
    assert.equal(calendar.days,27);
    assert.equal(calendar.start,"2027-02-23");
    assert.equal(calendar.steps.at(-1).finish,"2027-03-31");
    assert.equal(calendar.steps.slice(1,5).reduce((t,s)=>t+s.days,0),15);
    const memo=planMemo(defaults,context);
    for(const v of Object.values(context))assert.ok(memo.includes(v));
    assert.doesNotMatch(memo,/undefined|NaN/);
  }
});
test("work backward across closures, leap days and weekends, rejecting invalid input",()=>{
  const calc = x=>backwardSchedule({...defaults,...x},{});
  assert.equal(calc({target:"2027-04-04"}).signature,"2027-04-02");
  assert.equal(calc({target:"2027-04-04",closed:"2027-04-02, 2027-04-01"}).signature,"2027-03-31");
  assert.equal(calc({closed:"2027-03-19,2027-03-19"}).start,"2027-02-22");
  assert.equal(calc({target:"2028-02-29"}).signature,"2028-02-29");
  assert.equal(calc({legal:"7"}).start,"2027-02-19");
  for(const x of [{target:"2027-02-29"},{closed:"x"},{security:"0"},{legal:"61"},{purchasing:"2.1"},{target:""}])assert.equal(calc(x),undefined);
});
test("the document benchmark reports both disagreements, isolated from OCR",()=>{
  const rows = readFileSync("public/resources/document-decisions.csv","utf8").trim().split("\n").slice(1).map(line=>line.split(","));
  assert.equal(rows.length,16);
  assert.ok(rows.every(r=>r[3]===r[4] && Number(r[5])>0));
  assert.deepEqual(rows.filter(r=>r[6]!==r[7]).map(r=>r[1]),["I3","I6"]);
  assert.deepEqual(rows.filter(r=>r[8]==="No").map(r=>r[1]),["I3","I6"]);
});

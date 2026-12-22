import { test } from "node:test";
import assert from "node:assert/strict";
import { fields, sampleFor, economics, volumeMemo } from "../app/industry-resources/volume.ts";
import { sectors } from "../lib/industry-pages.ts";

const sample = sampleFor([30,"records",12,8]);
test("all 55 volume estimates reconcile to their own guide and round break-even upward", async () => {
  let count = 0, zero = 0, slower = 0;
  for (const sector of sectors) {
    const { guides } = await import("../app/industry-resources/content/" + sector.slug + ".ts");
    for (const topic of sector.topics) {
      const usage = guides[topic.slug].workload;
      const form = sampleFor(usage);
      const r = economics(form);
      assert.equal(r.labor, usage[0] * (usage[2] - usage[3]) * 800);
      assert.equal(r.net, r.labor - 108000);
      if (r.labor <= 0) {
        if (r.labor === 0) zero++; else slower++;
        assert.equal(r.threshold, null);
        assert.equal(r.cap, null);
      } else {
        assert.ok(economics({...form,volume:String(r.threshold)}).net >= 0);
        assert.ok(economics({...form,volume:String(r.threshold-1)}).net < 0);
      }
      assert.ok(volumeMemo(topic.title, "/page", usage[1], form).includes(topic.title));
      count++;
    }
  }
  assert.deepEqual([count,zero,slower],[55,6,1]);
});
test("site delays, errors and shared costs stay separate", () => {
  const input = {...sample, sites:"3", delay:"3", setup:"100", priorErrors:"10", newErrors:"5", loss:"100"};
  const result = economics(input);
  assert.deepEqual([result.active,result.cases,result.setup,result.cost],[30,900,90000,210000]);
  assert.deepEqual([result.labor,result.loss,result.net,result.downside], [240000,45000,75000,-18000]);
  assert.equal(result.cap,6500);
  assert.equal(result.threshold,23);
  assert.equal(economics({...input,volume:"22"}).net,-1000);
  assert.equal(economics({...input,after:"12",priorErrors:"2"}).downside,-237000);
  assert.equal(economics({...sample,shared:"0",monthly:"0"}).threshold,0);
  assert.equal(economics({...sample,hourly:"0"}).threshold,null);
  assert.equal(economics({...sample,shared:"0.01"}).cap,7999);
  assert.equal(economics({...sample,before:"3",after:"3",priorErrors:"10",loss:"25"}).threshold,360);
});
test("invalid volume values prevent both recommendations and exports",()=>{
  for(const key in fields){
    for(const invalid of ["","-1","1e3","NaN"," 4","99999999999","1.001"]){
      const input={...sample,[key]:invalid};
      assert.equal(economics(input),undefined);
      assert.equal(volumeMemo("", "", "", input), undefined);
    }
  }
  for(const invalid of [{volume:"0"},{sites:"0"},{delay:"12"},{priorErrors:"1001"},{before:".5"}])
    assert.equal(economics({...sample,...invalid}),undefined);
});

import { readFileSync } from "node:fs";
import { trials } from "../app/industry-resources/pilot-cases.ts";
import { records } from "../app/research/freight-operations/review-records.ts";
import { proposalSample, evaluateQuotes, makeProposal } from "../app/tools/proposal.ts";
import { worksheets } from "../app/tools/calculations.ts";
import { defaults } from "../app/enterprise/calendar.ts";
import { scopeCosts, scopeBrief, scopeSample } from "../app/enterprise/scope-model.ts";
import { scopes, pilotMeeting } from "../app/pilots/purchasing.ts";
import { industries, reading } from "../lib/industry-reading.ts";
import { planFor } from "../app/pilots/plan.ts";

test("27 fictional tests cover distinct guide topics, outcomes and stop cases",()=>{
  const catalog = new Set(sectors.flatMap(sector=>sector.topics.map(t=>t.slug)));
  assert.equal(Object.keys(trials).length,27);
  for (const [slug,trial] of Object.entries(trials)){
    assert.ok(catalog.has(slug));
    assert.equal(new Set(trial).size,3);
    assert.ok(trial.every(line=>line.length>12));
  }
});

test("blind cases reproduce the original readings, key and software outcomes",()=>{
  const csv=readFileSync("public/resources/document-decisions.csv","utf8").trim().split(/\r?\n/).slice(1);
  assert.equal(records.length,16);
  assert.deepEqual(records,csv.map(row=>{
    const [ ,id, ,lines, , ,expected,observed]=row.split(",");
    return [id,lines,expected,observed];
  }));
  assert.deepEqual(records.filter(([, ,e,o])=>e!==o).map(([id])=>id),["I3","I6"]);
});

test("proposals cap charges per active month and independent benefit starts at zero",()=>{
  const base=evaluateQuotes(proposalSample);
  assert.equal(base.benefit,0);
  assert.equal(base.bids[0].cost,360000);
  assert.ok(base.bids.every(b=>b.max<0));
  const sample={...proposalSample,sites:"2",delay:"3",value:"350"};
  const r=evaluateQuotes(sample);
  assert.deepEqual([r.active,r.benefit,r.review],[21,735000,210000]);
  assert.deepEqual([r.bids[0].net,r.bids[0].max,r.bids[0].downside],[150000,22142,3000]);
  assert.equal(evaluateQuotes({...sample,monthlyA:"221.43"}).bids[0].net,-3);
  assert.equal(evaluateQuotes({...sample,monthlyA:"221.42"}).bids[0].net,18);
  for(const bad of [{value:"-1"},{sites:"0"},{delay:"12"},{review:""},{setupA:"1e3"},{monthlyB:".001"}])
    assert.equal(evaluateQuotes({...sample,...bad}),undefined);
});
test("all 12 exports use the correct worksheet, industry test, meeting and closure-adjusted dates",()=>{
  assert.equal(industries.length,12);
  for(const industry of industries){
    const tool=reading[industry].tool;
    const p=planFor(industry);
    const values=worksheets[tool].fields.map(([, ,v])=>String(v));
    const ctx={title:p.industry,reviewer:p.owner,sponsor:scopes[industry].sponsor,test:scopes[industry].proof,meeting:pilotMeeting("pilot."+industry).href};
    const output=(entries,overrides={})=>makeProposal(tool,entries,proposalSample,{...defaults,closed:"2027-03-31",legal:"7",...overrides},ctx);
    const memo=output(values);
    for(const text of ["/tools/"+tool+"#proposal",p.owner,ctx.sponsor,ctx.test,ctx.meeting,"2027-03-30","2027-02-18","Verified benefit assumption $0.00"]) assert.ok(memo.includes(text),text);
    assert.equal(output(["",...values.slice(1)]),undefined);
    assert.equal(output(values,{target:"2027-02-29"}),undefined);
  }
});
test("enterprise scope holds workload constant including tasks during transition",()=>{
  const {one,two,total}=scopeCosts(scopeSample);
  assert.equal(total,24000);
  assert.deepEqual([one.fixed,one.usage,one.legacy,one.cost],[1180000,1200000,0,2380000]);
  assert.deepEqual([two.fixed,two.usage,two.legacy,two.cost],[1640000,1050000,300000,2990000]);
  assert.match(scopeBrief(scopeSample),/\$6,100\.00/);
  assert.equal(scopeCosts({cases:"10",delay:"0"}).two.hand,0);
  assert.equal(scopeBrief({cases:"10",delay:"12"}),undefined);
});

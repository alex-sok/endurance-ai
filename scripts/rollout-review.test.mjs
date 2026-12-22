import { test } from "node:test";
import assert from "node:assert/strict";
import { example, estimate, rateComparison } from "../app/tools/ai-agent-roi/estimate.ts";
import { executiveBrief, forecast, assumptions, keys } from "../app/tools/ai-agent-roi/rollout.ts";

const base = estimate(example, false);
test("two identical sites, three-month delay, shared cost once, missed errors and downside", () => {
  const f = forecast(example, base, assumptions);
  assert.equal(f.current, 24 * 110000);
  assert.equal(f.setup, 290000);
  assert.equal(f.base.cost, 290000 + 3 * 110000 + 21 * 90000);
  assert.equal(f.downside.cost, 290000 + 3 * 110000 + 21 * 112500);
  assert.equal(f.base.net, 130000);
  assert.equal(f.downside.net, -342500);
  assert.equal(f.base.roi, 1300 / 9200);
  const file = executiveBrief(example, base, assumptions, "totals", true);
  assert.match(file,/\$1,300 lower cost/);
  assert.match(file,/\$3,425 extra cost/);
  assert.match(file,/Fictional example/);
});
test("a single site ignores lead time, respects zero and agrees with the per-site estimate", () => {
  const inputs = {sites:"1", wait:"11", loss:"0", currentMisses:"0", pilotMisses:"0", shared:"0"};
  const f = forecast(example,base,inputs);
  assert.equal(f.waiting,0);
  assert.equal(f.base.net,base.net);
  assert.equal(f.base.roi,base.roi);
  const updated = forecast(example,base,{...inputs, loss:"123.45", pilotMisses:"1"});
  assert.equal(updated.base.net,base.net-12*12345);
});
test("invalid assumptions, unequal volumes and zero volumes block the projected decision and export", () => {
  for (const field of keys) {
    for (const value of ["", "-1", "bad","1.123","1e20"]) {
      const input = {...assumptions,[field]:value};
      assert.equal(forecast(example,base,input),null);
      assert.equal(executiveBrief(example,base,input,"rates",false),null);
    }
  }
  for (const [key,value] of [["sites","0"],["sites","101"],["wait","12"],["currentMisses","0.2"],["loss","1000001"]]) {
    assert.equal(forecast(example,base,{...assumptions,[key]:value}),null);
  }
  for (const value of ["0","99"]) {
    const other = {...example,pilot:{...example.pilot,verified:value}};
    assert.equal(forecast(other,estimate(other,false),assumptions),null);
  }
});
test("no positive investment means no ROI and the operating cost comparison still works", () => {
  const inputs={...example,pilot:{...example.pilot,setup:"0",fees:"0"}};
  const result=forecast(inputs,estimate(inputs,false),{...assumptions,shared:"0"});
  assert.equal(result.downside.roi,null);
  assert.equal(result.base.net,21*50000);
  assert.equal(forecast(example,base,{...assumptions,sites:"100",wait:"11"}).active,111);
});
test("staff basis for the brief follows the selected labor model", () => {
  const changed={...example,pilot:{...example.pilot,reviewPct:"80"}};
  const estimate=rateComparison(changed).estimate;
  const file=executiveBrief(changed,estimate,assumptions,"rates",false);
  assert.match(file,/Review share 80%/);
  assert.match(file,/Planning estimates/);
  assert.ok(forecast(changed,estimate,assumptions).base.net < 0);
});

// Synthetic records and illustrative policies. Reports never write to source systems.
const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format;
const pct = n => n.toFixed(1)+'%';
const field = (key,label,value,min,max,step,group,help) => ({type:'number',key,label,value,min,max,step,group,help});
function sample(policy, fields, calculate) {
  function validate(values) {
    for (const f of fields) {
      const n = values[f.key];
      if (!Number.isFinite(n) || n < f.min || n > f.max ||
          Math.abs((n-f.min)/f.step - Math.round((n-f.min)/f.step)) > 1e-7) {
        return `Check ${f.label}. Use ${f.min} to ${f.max} in increments of ${f.step}.`;
      }
    }
  }
  return {policy,fields,validate,run(values={}) {
    const settings = {};
    for (const f of fields) {
      const n = values[f.key] === undefined ? f.value : values[f.key];
      settings[f.key] = n;
    }
    const error = validate(settings);
    if (error) throw new RangeError(error);
    return {calendar:[],documents:[],...calculate(settings)};
  }};
}
function decision(blocks, reviews, clear) {
  const reasons = [...blocks,...reviews].filter(Boolean);
  return reasons.length ? (blocks.some(Boolean) ? 'Hold' : 'Review')+' · '+reasons.join(' · ') : clear;
}

// Contract includes signed changes only. EAC is the last approved total cost forecast.
const jobs = [
  {id:'CN-106',name:'Cedar Campus',contract:2820000,eac:2190000,cost:1240000,billed:1772000,age:7,tied:true},
  {id:'CN-110',name:'Station North',contract:4420000,eac:3610000,cost:1690000,billed:1920000,age:18,tied:true},
  {id:'CN-114',name:'Harbor Clinic',contract:3160000,eac:2480000,cost:1940000,billed:2210000,age:41,tied:false},
  {id:'CN-125',name:'Hilltop Garage',contract:1200000,eac:1190000,cost:540000,billed:490000,age:3,tied:true}
];
const changes = [
  // Job, change, face value, committed cost, days open, days to notice, signed, priced, billed
  ['CN-106','CO-31',78000,12000,19,2,false,true,0],
  ['CN-110','CO-32',42000,0,7,6,false,false,0],
  ['CN-114','CO-33',185000,91000,46,-3,false,true,0],
  ['CN-106','CO-34',54000,32000,11,null,true,true,20000],
  ['CN-110','CO-35',157000,88000,33,null,true,true,0],
  ['CN-114','CO-36',23000,13000,10,null,true,true,25000]
];
const pendingFor = job => changes.reduce((sum,[id,,value,,,,signed])=>sum+(id===job.id&&!signed?value:0),0);

const wip = sample('Hold stale or unreconciled jobs and projected losses. Route margin and billing exceptions to finance before close.', [
  field('costPressure','Remaining cost stress (%)',3,0,50,.5,'Forecast','Stress only the unspent cost estimate.'),
  field('floor','Minimum forecast gross margin (%)',15,0,40,.5,'Forecast','Lower margins require a recovery plan.'),
  field('fade','Escalate profit fade at ($)',50000,1000,500000,1000,'Close controls','Compares stressed profit with the prior estimate.'),
  field('exposure','Underbilling review threshold ($)',75000,0,500000,1000,'Close controls','Flags earned revenue above cumulative invoices.'),
  field('freshness','Maximum forecast age (days)',30,1,90,1,'Close controls','Older estimates block close.')
], v=>{
  let under=0, over=0, fade=0, blocked=0;
  const rows=jobs.map(job=>{
    const {id,name,contract,eac,cost,billed,age,tied}=job;
    const pressure=Math.round((eac-cost)*v.costPressure/100);
    const adjusted=eac+pressure;
    const earned=Math.round(contract*cost/adjusted);
    const balance=earned-billed;
    const profit=contract-adjusted;
    const margin=100*profit/contract;
    const holds=[!tied&&'reconcile cost ledger',age>v.freshness&&'refresh estimate',profit<0&&'controller loss assessment'];
    const reviews=[margin<v.floor&&'margin below floor',pressure>=v.fade&&'director to review fade',balance>v.exposure&&'PM to check next draw'];
    if (holds.some(Boolean)) blocked++;
    under+=Math.max(balance,0);
    over+=Math.max(-balance,0);
    fade+=pressure;
    return [id+' · '+name,decision(holds,reviews,'Controller sign-off'),money(contract),money(cost),money(adjusted),pct(100*cost/adjusted),money(earned),money(billed),money(balance),money(profit),pct(margin),money(pressure),money(pendingFor(job)),age+' days · '+(tied?'matched':'ledger mismatch')];
  });
  return {
    title:'Construction WIP close',
    summary:`${blocked} of ${jobs.length} jobs held. Preliminary underbilling ${money(under)}, overbilling ${money(over)} and profit fade ${money(fade)} include held estimates.`,
    headers:['Job','Close decision','Signed value','Cost to date','Stressed EAC','Complete','Earned','Billed','Under / (over)','Forecast profit','Margin','Profit fade','Unsigned changes excluded','Forecast age / ledger'],
    rows,
    notes:['Stress applies only to remaining costs. Progress equals incurred cost divided by stressed estimated cost at completion. Earned revenue uses that fraction of signed contract value.',
      'A stale forecast, ledger mismatch or forecast loss blocks close. The controller must resolve exceptions and approve posting. Underbilling is a timing exposure, not cash on hand.']
  };
});

const bids = [
  // Invitation, project, bid, estimated cost, days left, scope complete, qualified, peak cash, estimator hours, terms
  ['BD-239','Meridian Lab',4200000,3486000,8,true,true,350000,70,'Standard'],
  ['BD-244','Bayview Tower',6700000,5896000,4,false,true,810000,155,'Uncapped damages'],
  ['BD-245','Golden Orchard',1880000,1522800,11,true,false,176000,80,'Standard'],
  ['BD-249','Riverside School',2900000,2465000,6,true,true,412000,120,'Extended payment'],
  ['BD-253','Cypress Annex',950000,740000,14,true,true,90000,36,'Standard']
];
const bidTriage = sample('Bonding, funding, eligibility and scope shortfalls block pursuit. Directors review pricing, staffing and contract exceptions.', [
  field('margin','Minimum risk-adjusted margin (%)',15,1,50,.5,'Bid economics','Measured against the submitted price after contingency.'),
  field('days','Minimum lead time (days)',6,1,30,1,'Bid economics','Shorter windows require estimating lead review.'),
  field('reserve','Cost contingency (%)',2,0,20,.5,'Bid economics','Applied to estimated cost before margin testing.'),
  field('bond','Single-job bonding limit ($)',5000000,100000,20000000,50000,'Capacity','Larger contracts require bonding clearance.'),
  field('cash','Peak cash limit per award ($)',500000,0,2000000,10000,'Capacity','Peak project funding need before reimbursements.'),
  field('hours','Available estimating hours per bid',100,0,400,1,'Capacity','Test each opportunity independently.'),
  field('authority','Director signing limit ($)',3500000,0,10000000,50000,'Authority','Higher bids require CEO review.')
],v=>{
  let blocked=0,review=0;
  const rows=bids.map(([id,name,price,cost,days,scope,qualified,cash,hours,terms])=>{
    const riskCost=Math.round(cost*(1+v.reserve/100));
    const margin=100*(price-riskCost)/price;
    const holds=[!scope&&'missing scope',!qualified&&'prequalification pending',price>v.bond&&'bond limit',cash>v.cash&&'funding gap',riskCost>=price&&'no profit'];
    const reviews=[margin<v.margin&&'reprice',days<v.days&&'short lead',hours>v.hours&&'staffing',terms!=='Standard'&&'legal review',price>v.authority&&'CEO approval'];
    if(holds.some(Boolean)) blocked++;
    else if(reviews.some(Boolean)) review++;
    return [id+' · '+name,decision(holds,reviews,'Director review for pursuit'),money(price),money(riskCost),pct(margin),money(Math.ceil(riskCost/(1-v.margin/100))),money(cash),days,hours,terms];
  });
  return {title:'Bid go/no-go queue',summary:`Of ${bids.length} bids, ${blocked} need clearance and ${review} need exception review. Ready for a pursuit decision · ${bids.length-blocked-review}.`,
    headers:['Invitation','Decision','Bid','Cost incl. reserve','Margin','Price at target','Peak cash','Days left','Hours','Terms'],rows,
    notes:['Each pursuit is tested independently. Check combined bond availability, competing estimator assignments and peak cash before committing to multiple awards.',
      'A director may refer commercial exceptions to finance or legal. Resolve eligibility, capacity and loss holds first. No bids were submitted.']};
});

const changeOrders = sample('Exclude unsigned work from billings. Escalate committed costs and approaching notice deadlines separately.', [
  field('notice','Escalate notice deadlines within (days)',3,0,14,1,'Deadlines','Includes notices due today.'),
  field('age','Review open items at (days)',30,1,120,1,'Deadlines','Counts from the original change request.'),
  field('authority','Director approval limit ($)',100000,0,500000,1000,'Authority','Larger changes require CEO review.'),
  field('risk','Escalate unsigned cost at ($)',25000,0,250000,1000,'Authority','Committed costs on unsigned work trigger CFO review.')
],v=>{
  let exposure=0,unbilled=0,excess=0;
  const rows=changes.map(([job,id,value,cost,age,notice,signed,priced,billed])=>{
    const balance=value-billed;
    if (!signed) exposure+=cost;
    else if(balance>=0) unbilled+=balance;
    else excess-=balance;
    const holds=[!signed&&'owner signature missing',!priced&&'missing trade price',balance<0&&'controller to reconcile overbilling'];
    const review=[!signed&&notice<0&&'legal notice review',!signed&&notice>=0&&notice<=v.notice&&'PM to issue notice',!signed&&cost>0&&cost>=v.risk&&'CFO exposure review',age>=v.age&&'aging escalation',value>v.authority&&'CEO sign-off'];
    return [job+' · '+id,decision(holds,review,'PM to verify draw eligibility'),signed?'Signed':'Pending',money(value),money(cost),money(billed),signed?money(balance):'Excluded',age,notice===null?'Closed':notice<0?(-notice)+' days past due':notice+' days left'];
  });
  return {title:'Change order control',summary:`${money(exposure)} committed against unsigned work. Signed changes have ${money(unbilled)} unbilled and ${money(excess)} billed beyond authorization.`,
    headers:['Change','Decision','Authorization','Value','Cost committed','Billed','Signed balance','Days open','Notice window'],rows,
    notes:['Unsigned changes are excluded from billable value and WIP revenue. Escalate missed notice periods to counsel before asserting entitlement.',
      'Check installed quantities, signed terms and prior applications before billing. A positive balance alone does not establish that payment is due.']};
});

export const constructionSamples = {'cn-wip-close':wip,'cn-bid-triage':bidTriage,'cn-change-orders':changeOrders};

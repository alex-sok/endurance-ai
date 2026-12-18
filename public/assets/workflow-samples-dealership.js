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

const vehicles=[
  // Stock, origin, receiving store, age, cost, local exit, remote exit, local days, remote days, freight, recon, comp age, title clear
  ['ST-1721','Copper Gate Toyota','Gulf Lantern Honda',107,28600,30900,32400,43,19,320,420,4,true],
  ['ST-1814','Ocotillo Land Rover','Citrus Ridge Volkswagen',94,39800,41600,42100,35,26,560,1100,24,true],
  ['ST-1955','Prairie Bend Ford','Copper Gate Toyota',81,31900,34800,36100,38,20,460,180,3,false],
  ['ST-2028','Peachline Hyundai','Saguaro Basin Kia',58,18600,20500,21400,33,18,680,140,9,true],
  ['ST-2060','Saguaro Basin Kia','Peachline Hyundai',89,24100,26200,26600,17,25,510,220,6,true],
  ['ST-2124','Gulf Lantern Honda','Copper Gate Toyota',132,35800,36100,37600,30,18,570,740,6,true]
];
const aged = sample('Check title and comparable sales first. Compare carrying cost, resale and freight before proposing a move.', [
  field('age','Minimum age (days)',75,1,365,1,'Inventory','Includes vehicles at this age or older.'),
  field('carry','Annual carry rate (%)',10,0,30,.1,'Inventory','Annual simple interest on acquisition cost.'),
  field('discount','Exit price stress (%)',1,0,25,.5,'Inventory','Reduces both estimated resale prices.'),
  field('gain','Minimum transfer improvement ($)',500,0,5000,50,'Transfer economics','Net benefit after freight and carrying costs.'),
  field('floor','Minimum net spread ($)',1000,0,8000,50,'Transfer economics','Lower spreads prompt a pricing review.'),
  field('freshness','Maximum comp age (days)',14,1,90,1,'Transfer economics','Older price evidence blocks a move.'),
  field('authority','Transport approval limit ($)',500,0,3000,25,'Transfer economics','Freight above this limit requires director approval.')
],v=>{
  let candidates=0,held=0,capital=0;
  const rows=vehicles.filter(r=>r[3]>=v.age).map(([id,store,destination,age,cost,local,remote,daysHere,daysThere,freight,recon,compAge,title])=>{
    capital+=cost;
    const daily=cost*v.carry/36500;
    const net=(price,days,transport)=>Math.round(price*(1-v.discount/100)-cost-recon-transport-daily*(age+days));
    const here=net(local,daysHere,0);
    const there=net(remote,daysThere,freight);
    const delta=there-here;
    const transfer=delta>0&&delta>=v.gain;
    const holds=[!title&&'title unresolved',compAge>v.freshness&&'refresh comps'];
    const reviews=[transfer&&freight>v.authority&&'director freight approval',Math.max(here,there)<v.floor&&'reprice or wholesale',Math.max(here,there)<0&&'CFO loss review'];
    if(holds.some(Boolean)) held++;
    else if(transfer&&!reviews.some(Boolean)) candidates++;
    const action=decision(holds,reviews,transfer?'Propose transfer':'Keep local');
    return [id,store,destination,action,age,money(cost),money(Math.round(daily*age)),money(recon),money(freight),daysHere+' / '+daysThere,money(here),money(there),money(delta),compAge+' days'];
  });
  return {title:'Aged inventory action queue',summary:`Inventory at cost · ${money(capital)} across ${rows.length} units. Holds · ${held}. Transfer proposals · ${candidates}.`,
    headers:['Stock','From','Candidate store','Decision','Age','Cost','Carry to date','Recon','Freight','Days to sale here / there','Local net','Transfer net','Improvement','Comp age'],rows,
    notes:['Net spread uses stressed resale estimates less acquisition cost, recon, transport and simple carry through projected sale. Historical carry is common to both choices.',
      'Missing title clearance or stale comparisons block transfer. Both store managers must confirm condition, receiving capacity and price before a move. No stock was transferred.']};
});

const leads=[
  // Lead, rooftop, channel, minutes since inquiry, permission, owner, existing workload, matched vehicle, duplicate
  ['L-024','Copper Gate Toyota','Email',13,'Missing','Dana',8,true,false],
  ['L-034','Gulf Lantern Honda','Phone',6,'Verified','Taylor',4,true,false],
  ['L-036','Citrus Ridge Volkswagen','SMS',34,'Opted out','Lee',12,true,false],
  ['L-042','Saguaro Basin Kia','Email',21,'Missing','',0,false,false],
  ['V-053','Copper Gate Toyota','Phone',42,'Verified','Dana',8,true,false],
  ['L-062','Peachline Hyundai','Email',56,'Verified','Sky',15,false,false],
  ['L-074','Gulf Lantern Honda','Phone',16,'Verified','Taylor',4,true,true],
  ['L-082','Prairie Bend Ford','SMS',14,'Verified','',0,true,false]
];
const leadResponse = sample('Permission, identity and vehicle checks take priority over response targets. No messages are sent.', [
  field('sla','Response target (minutes)',15,1,120,1,'Response time','Measured from the original inquiry.'),
  field('escalate','Director escalation after missed target (minutes)',20,0,240,1,'Response time','Additional minutes after the deadline.'),
  field('load','Maximum open leads per advisor',10,1,60,1,'Assignment','At capacity, send the lead for reassignment.'),
  field('warning','Warn before target (minutes)',3,0,30,1,'Assignment','A warning longer than the target covers every open lead.')
],v=>{
  let suppressed=0,late=0,drafts=0;
  const rows=leads.map(([id,store,channel,age,consent,owner,workload,matched,duplicate])=>{
    const remaining=v.sla-age;
    const holds=[consent==='Opted out'&&'suppress outreach',consent==='Missing'&&'verify channel permission',duplicate&&'merge duplicate',!matched&&'check vehicle availability'];
    const review=[!owner&&'assign advisor',owner&&workload>=v.load&&'rebalance queue',remaining<0&&-remaining>=v.escalate&&'notify director'];
    const urgency=remaining<0?'Overdue':remaining===0?'Due now':remaining<=v.warning?'Due soon':'Within target';
    if(remaining<0) late++;
    if(holds.some(Boolean)) suppressed++;
    else if(!review.some(Boolean)) drafts++;
    return [id,store,decision(holds,review,remaining<=0?'Prioritize draft':'Prepare draft'),urgency,age,remaining,channel,consent,owner||'Unassigned',owner?workload:'–',matched?'Available':'Unconfirmed'];
  });
  return {title:'Lead response and assignment queue',summary:`${late} of ${rows.length} leads are overdue. Outreach holds · ${suppressed}. Eligible drafts · ${drafts}. Internal reviews · ${rows.length-suppressed-drafts}.`,
    headers:['Lead','Store','Action','Timing','Minutes elapsed','Minutes left','Channel','Permission','Owner','Open leads','Stock match'],rows,
    notes:['Time starts at the original inquiry. Negative minutes show lateness. Director escalation runs from the missed target and never overrides channel consent.',
      'Resolve identity, duplicate and inventory issues first. Verify local contact windows, suppression lists and channel authorization before a person sends any message. No customers were contacted.']};
});

const deals=[
  // Deal, store, eligible gross, plan rate, rep share, bonus, chargeback, submitted, plan evidence, chargeback evidence, settled
  ['D-611','Copper Gate Toyota',5100,25,100,0,0,1500,true,true,true],
  ['D-708','Gulf Lantern Honda',3200,25,100,0,200,860,true,false,true],
  ['D-740','Saguaro Basin Kia',6000,20,100,0,0,1200,true,true,true],
  ['D-781','Prairie Bend Ford',4400,25,50,100,0,650,true,true,true],
  ['D-804','Citrus Ridge Volkswagen',3900,20,100,0,0,780,false,true,true],
  ['D-821','Peachline Hyundai',5200,25,100,0,100,1200,true,true,false],
  ['D-839','Copper Gate Toyota',12400,25,100,300,0,3300,true,true,true],
  ['D-848','Gulf Lantern Honda',4000,20,100,0,50,755,true,true,true]
];
const payroll = sample('Missing records block release. Reconcile every variance and route larger exceptions to the controller.', [
  field('material','Controller variance threshold ($)',100,1,2000,1,'Reconciliation','Smaller discrepancies still require payroll review.'),
  field('authority','Director payout limit per deal ($)',2500,100,20000,50,'Reconciliation','Higher modeled commissions require director approval.'),
  field('back','Chargeback review threshold ($)',150,0,2000,10,'Reconciliation','Unsupported deductions are always held.'),
  field('batch','Payroll batch approval limit ($)',10000,0,100000,100,'Batch release','Applies to the entire submitted file before holds.')
],v=>{
  let submitted=0,blocked=0,excess=0,short=0,clear=0;
  const rows=deals.map(([id,store,gross,rate,share,bonus,back,requested,plan,support,settled])=>{
    submitted+=requested;
    const calculated=Math.round(gross*rate*share/10000)+bonus-back;
    const variance=requested-calculated;
    const holds=[!plan&&'missing signed plan',!support&&'verify chargeback',!settled&&'deal funding pending',calculated<0&&'negative payout'];
    const reviews=[variance!==0&&(Math.abs(variance)>=v.material?'controller variance review':'payroll reconciliation'),
      calculated>v.authority&&'director approval',back>0&&back>=v.back&&'chargeback review'];
    if(holds.some(Boolean)) blocked+=requested;
    else {
      excess+=Math.max(variance,0);
      short+=Math.max(-variance,0);
      if(!reviews.some(Boolean)) clear+=requested;
    }
    return [id,store,decision(holds,reviews,'Matched · payroll sign-off'),money(gross),pct(rate),pct(share),money(bonus),money(back),money(requested),plan?money(calculated):'Unverified',plan?money(variance):'–'];
  });
  return {title:'Dealer commission audit',summary:`${money(submitted)} submitted. ${money(blocked)} held for evidence, ${money(submitted-blocked-clear)} in review and ${money(clear)} matched. ${submitted>v.batch?'CFO batch approval required.':'Payroll manager approval required.'}`,
    headers:['Deal','Store','Decision','Eligible gross','Plan rate','Rep share','Bonus','Chargeback','Submitted','Modeled pay','Submitted less model'],rows,
    notes:[`Among documented deals, submitted payouts exceed the model by ${money(excess)} on some deals and fall short by ${money(short)} on others. Review separately.`,
      'Modeled pay equals eligible gross times plan rate times rep share plus bonus less proposed chargeback. Held amounts remain provisional and are excluded from variance totals.',
      'The batch limit applies to the full proposed file. Resolve missing evidence and all variances before independent authorization. Follow signed pay terms and applicable wage deadlines. No payroll was released.']};
});

export const dealershipSamples = {'ad-aged-inventory':aged,'ad-lead-response':leadResponse,'ad-payroll-audit':payroll};

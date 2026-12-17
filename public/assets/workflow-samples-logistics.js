// Fictional, fixed-date fixtures. Decisions are drafts for the named reviewers.
const asOf = '2026-12-11';
const amount = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:2, minimumFractionDigits:0});
const money = n => amount.format(n);
const pct = n => n.toFixed(1) + '%';
const sum = (rows, fn) => rows.reduce((total,row)=>total+fn(row),0);
const hours = n => Number(n.toFixed(2)) + ' h';
const number = (key,label,value,min,max,step=1) => ({key,label,value,min,max,step,type:'number'});
const report = (title,summary,headers,rows,notes) => ({title,summary,headers,rows,notes,calendar:[],documents:[]});
function sample(fields,calculate,policy) {
  const defaults=Object.fromEntries(fields.map(f=>[f.key,f.value]));
  function validate(values={}) {
    const args={...defaults,...values};
    for(const f of fields) {
      const input=args[f.key];
      if(f.type==='number') {
        if(input==='' || input==null || !Number.isFinite(Number(input)) || input<f.min || input>f.max) {
          return f.label+' must be between '+f.min+' and '+f.max+'.';
        }
        args[f.key]=Number(input);
      } else if(!/^\d{4}-\d{2}-\d{2}$/.test(input) || input<f.min || input>f.max ||
          !Number.isFinite(Date.parse(input)) || new Date(input).toISOString().slice(0,10)!==input) {
        return 'Select a valid delivery date within the sample planning window.';
      }
    }
  }
  return {fields,policy,validate,run(values={}) {
    const error=validate(values);
    if(error) throw new RangeError(error);
    const args={...defaults,...values};
    for(const f of fields) if(f.type==='number') args[f.key]=Number(args[f.key]);
    return calculate(args);
  }};
}

const marginField=number('floor','Minimum gross margin (%)',15,0,60,.5);
const reserveField=number('buffer','Driver time reserve (hours)',1,0,4,.25);
const serviceField=number('onTime','Minimum on-time delivery (%)',97,80,100,.5);
const cashField=number('cashLimit','Available cash for freight ($)',15000,0,1000000,500);
const cargoField=number('cargo','Required cargo coverage ($)',100000,25000,500000,5000);
const verificationField=number('maxAge','Maximum verification age (days)',7,1,30);
const stressField=number('costShock','Carrier cost increase (%)',0,0,30,.5);
const fundingField=number('annualRate','Annual funding cost (%)',10,0,35,.5);

const lanes=[
  ['RFP-701','Dallas → Atlanta','Dry van',79,84,1940,2575,48,99,100,150,true],
  ['RFP-702','Phoenix → Reno','Flatbed',61,54,1680,2180,36,46,50,200,true],
  ['RFP-703','Chicago → Nashville','Dry van',92,98,1310,1540,60,79,80,125,true],
  ['RFP-704','Laredo → Columbus','Reefer',104,100,3430,4580,72,0,0,350,false]
];
function shipperRfp({minMargin,onTime,costShock,annualRate,daysGap,volume}) {
  let ready=0,readyRevenue=0,uncovered=0;
  const rows=lanes.map(([id,lane,equipment,baseline,slots,buy,sell,reserve,met,total,credit,terms])=>{
    const loads=Math.ceil(baseline*volume/100);
    const gap=Math.max(0,loads-slots);
    const rate=total?100*met/total:null;
    const stressed=buy*(1+costShock/100);
    const funding=stressed*annualRate/100*daysGap/365;
    const expectedCredit=total?credit*(total-met)/total:null;
    const cost=expectedCredit===null?null:stressed+reserve+funding+expectedCredit;
    const target=cost===null?null:Math.ceil(cost/(1-minMargin/100));
    const reasons=[];
    if(!terms) reasons.push('Confirm accessorial terms');
    if(gap) reasons.push('Source '+gap+' more slots');
    if(rate===null) reasons.push('Obtain delivery history');
    else if(rate<onTime) reasons.push('Resolve service gap');
    if(target!==null && sell<target) reasons.push('Reprice to '+money(target));
    if(!reasons.length){ready++;readyRevenue+=loads*sell;}
    uncovered+=gap;
    return [id+' · '+lane,equipment,reasons.length?'Hold · '+reasons.join(' · '):'Draft for pricing approval',
      loads+' / '+slots,rate===null?'Missing':met+'/'+total+' · '+pct(rate),money(stressed),money(reserve),money(funding),
      expectedCredit===null?'Unknown':money(expectedCredit),money(sell),cost===null?'Pending':pct(100*(sell-cost)/sell),target===null?'Pending':money(target)];
  });
  return report('Shipper bid desk',ready+' of '+lanes.length+' lanes ready for pricing review. '+money(readyRevenue)+' in proposed annual revenue on those lanes. '+uncovered+' requested loads lack capacity.',
    ['Lane','Equipment','Decision','Annual loads / slots','On time','Stressed buy','Reserve','Funding','Expected credit','Draft rate','Adjusted margin','Minimum rate'],rows,[
      'The volume scenario scales requested annual loads, rounded up by lane. A surplus on one lane cannot cover a shortage on another.',
      'Each rate covers adjusted carrier cost, a fixed per-load reserve, simple financing over the payment gap and the historical late share times the contract credit. Credits per late delivery are '+lanes.map(r=>r[0]+' '+money(r[10])).join(', ')+'.',
      'Minimum rates round up to whole dollars at the requested margin on sales. Missing history prevents pricing. Pricing and operations must sign off before submission.'
    ]);
}

// Carrier records share the same evidence checks across onboarding and dispatch.
const carriers=[
  {id:'MC-0101',name:'Juniper Route Transport',active:true,safety:'Clear',verified:'2026-12-10',coverage:250000,expires:'2027-03-31',callback:true},
  {id:'MC-0102',name:'North Star Dry Van',active:true,safety:'Clear',verified:'2026-12-05',coverage:100000,expires:'2026-12-12',callback:true},
  {id:'MC-0103',name:'Red Rock Refrigerated',active:false,safety:'Review required',verified:'2026-11-29',coverage:150000,expires:'2027-06-30',callback:true},
  {id:'MC-0104',name:'Fieldstone Flatbed',active:true,safety:'Clear',verified:'2026-12-08',coverage:null,expires:null,callback:false}
];
function qualify(c,{cargo,maxAge,delivery}) {
  const age=(Date.parse(asOf)-Date.parse(c.verified))/86400000;
  const holds=[];
  if(!c.active) holds.push('Verify active authority');
  if(c.safety!=='Clear') holds.push('Resolve safety review');
  if(!c.callback) holds.push('Complete independent callback');
  if(!c.verified || age>maxAge || age<0) holds.push('Refresh verification');
  if(!c.coverage || !c.expires) holds.push('Obtain insurance evidence');
  else {
    if(c.expires<delivery) holds.push('Renew through delivery');
    if(c.coverage<cargo) holds.push('Close '+money(cargo-c.coverage)+' cargo gap');
  }
  return holds;
}
function carrierOnboarding(values) {
  let held=0;
  const rows=carriers.map(c=>{
    const holds=qualify(c,values);
    if(holds.length) held++;
    return [c.id,c.name,holds.length?'Hold · '+holds.join(' · '):'Ready for compliance review',
      c.active?'Active':'Unconfirmed',c.safety,c.verified,c.coverage?money(c.coverage):'Missing',c.expires||'Missing',c.callback?'Confirmed':'Pending'];
  });
  return report('Carrier qualification and exception queue',held+' of '+carriers.length+' carriers held for delivery on '+values.delivery+'. '+(carriers.length-held)+' ready for a compliance reviewer.',
    ['Carrier ID','Carrier','Disposition','Authority','Safety','Last check','Cargo limit','Valid through','Callback'],rows,[
      'Evidence age is measured on '+asOf+'. Coverage must extend through the scheduled delivery date, inclusive.',
      'A single unresolved item blocks assignment. A reviewer must confirm current authority, safety status, policy scope and contact identity from independent sources before any real booking.',
      'The thresholds are fictional brokerage policy assumptions. No outside registry was queried.'
    ]);
}

// Completed loads and upcoming dispatches are separate cohorts.
const freight=[
  {id:'MF-1042',lane:0,sell:5400,buy:4150,extra:150,proof:true,receipt:true,billed:true,days:35,terms:30,credit:0},
  {id:'MF-1048',lane:1,sell:3600,buy:2950,extra:120,proof:true,receipt:true,billed:true,days:12,terms:30,credit:0},
  {id:'MF-1051',lane:2,sell:2250,buy:1990,extra:310,proof:true,receipt:false,billed:false,days:0,terms:45,credit:125},
  {id:'MF-1059',lane:3,sell:4500,buy:3440,extra:200,proof:false,receipt:true,billed:false,days:0,terms:45,credit:0}
];
function marginLedger({floor,annualRate,payDays}) {
  return freight.map(f=>{
    const net=f.sell-f.credit, cost=f.buy+f.extra, gross=net-cost;
    const grossPct=100*gross/net;
    const gap=Math.max(0,Math.max(f.terms,f.days)-payDays);
    const funding=cost*annualRate/100*gap/365;
    const holds=[];
    if(!f.receipt) holds.push('Obtain fee receipt');
    if(!f.proof) holds.push('Request signed delivery proof');
    if(grossPct<floor) holds.push('Review '+money(net*floor/100-gross)+' profit gap');
    if(f.days>f.terms) holds.push('Collect '+(f.days-f.terms)+' days past due');
    return {...f,net,cost,gross,grossPct,gap,funding,holds};
  });
}
function margin(values) {
  const ledger=marginLedger(values);
  const sales=sum(ledger,r=>r.net),gp=sum(ledger,r=>r.gross),funding=sum(ledger,r=>r.funding);
  const rows=ledger.map(r=>[r.id,lanes[r.lane][1],r.holds.length?r.holds.join(' · '):'Clears sample checks',
    money(r.sell),money(r.credit),money(r.buy),money(r.extra),money(r.gross),pct(r.grossPct),r.gap,money(r.funding),money(r.gross-r.funding)]);
  return report('Brokerage margin control',money(gp)+' gross profit on '+money(sales)+' net revenue ('+pct(gp/sales*100)+'). '+money(gp-funding)+' remains after modeled funding costs. '+ledger.filter(r=>r.grossPct<values.floor).length+' loads below the floor.',
    ['Load','Lane','Review','Booked revenue','Service credit','Carrier pay','Extras','Gross profit','Margin','Funding days','Interest','After funding'],rows,[
      'Net revenue deducts confirmed customer service credits. Gross profit deducts contracted carrier pay and all accrued extras, including disputed amounts. Unsupported costs stay on hold for payment review.',
      'The profit gap compares actual gross profit with the target at the current net revenue. The portfolio percentage uses total gross profit divided by total net sales.',
      'Funding uses the later of invoice age or customer terms, less carrier payment days, floored at zero. Unbilled loads use standard terms, so document delays may increase the eventual cost.',
      'Finance reviews adjustments, collections and payment evidence before any release.'
    ]);
}

// The first leg may end at a planned relay. All clock values use terminal time.
const trips=[
  {id:'DP-801',lane:0,carrier:0,driver:'A. Vale',truck:'T-18',equipment:'Dry van',cargo:95000,delivery:'2026-12-12',drive:8,available:10,duty:11,elapsed:9,window:10.5,eld:true,inspection:true,relay:true},
  {id:'DP-802',lane:1,carrier:3,driver:'J. Park',truck:'T-31',equipment:'Flatbed',cargo:120000,delivery:'2026-12-13',drive:6,available:7,duty:8,elapsed:7,window:8,eld:true,inspection:false,relay:true},
  {id:'DP-803',lane:2,carrier:1,driver:'R. Diaz',truck:'T-42',equipment:'Dry van',cargo:80000,delivery:'2026-12-12',drive:5,available:6,duty:7,elapsed:6,window:7,eld:true,inspection:true,relay:true},
  {id:'DP-804',lane:3,carrier:2,driver:'L. Stone',truck:'T-55',equipment:'Dry van',cargo:145000,delivery:'2026-12-14',drive:4,available:5,duty:6,elapsed:5,window:5.5,eld:false,inspection:true,relay:false}
];
function planDispatch({buffer,maxAge,delay,cargo}) {
  return trips.map(t=>{
    const carrier=carriers[t.carrier];
    const holds=qualify(carrier,{maxAge,cargo:Math.max(cargo,t.cargo),delivery:t.delivery});
    if(!t.eld) holds.push('Verify driver log');
    if(!t.inspection) holds.push('Confirm equipment inspection');
    if(!t.relay) holds.push('Confirm relay');
    if(t.equipment!==lanes[t.lane][2]) holds.push('Required '+lanes[t.lane][2].toLowerCase());
    const drive=t.available-t.drive-buffer;
    const duty=t.duty-t.elapsed-delay-buffer;
    const appointment=t.window-t.elapsed-delay-buffer;
    if(drive<0) holds.push('Insufficient drive hours');
    if(duty<0) holds.push('Insufficient duty time');
    if(appointment<0) holds.push('Rebook appointment');
    return {...t,carrier,holds,drive,duty,appointment};
  });
}
function dispatch(values) {
  const plans=planDispatch(values),held=plans.filter(r=>r.holds.length).length;
  const rows=plans.map(r=>[r.id+' · '+lanes[r.lane][1],r.driver+' · '+r.truck,r.carrier.id,r.holds.length?'Hold · '+r.holds.join(' · '):'Draft assignment',
    r.equipment,r.delivery,hours(r.available)+' / '+hours(r.available-r.drive-values.buffer),hours(r.duty),hours(r.appointment)]);
  return report('Carrier dispatch planning',(plans.length-held)+' of '+plans.length+' first legs ready for dispatcher review. '+held+' require another truck, more evidence or a schedule change.',
    ['Trip','Driver / unit','Carrier','Decision','Assigned trailer','Final delivery','Drive hours available / required','Duty slack','Appointment slack'],rows,[
      'The time reserve applies independently to each limit. Dock delays consume duty and appointment time. Negative slack blocks dispatch. All figures describe the planned first leg.',
      'Each carrier must cover the higher of cargo value or policy minimum through delivery. Unverified logs, missing inspection evidence, equipment mismatches and unconfirmed relays block assignment.',
      'Hours are fictional planning inputs. Dispatch must verify current duty records, route restrictions, breaks and the full trip before committing equipment.'
    ]);
}

function executiveBrief(values) {
  const ledger=marginLedger({...values,annualRate:10,payDays:15});
  const plans=planDispatch({...values,cargo:100000,maxAge:7});
  const held=plans.filter(r=>r.holds.length);
  const sales=sum(ledger,r=>r.net),gp=sum(ledger,r=>r.gross);
  const misses=ledger.filter(r=>r.grossPct<values.floor);
  const pastDue=ledger.filter(r=>r.billed && r.days>r.terms);
  const pending=ledger.filter(r=>!r.proof||!r.receipt);
  const delivered=sum(lanes,r=>r[9]),met=sum(lanes,r=>r[8]);
  const exposure=sum(lanes,r=>(r[9]-r[8])*r[10]);
  const unreported=lanes.filter(r=>!r[9]);
  const below=lanes.filter(r=>r[9] && r[8]*100/r[9]<values.onTime);
  const slots=sum(lanes,r=>Math.max(0,r[3]-r[4]));
  const due=sum(ledger,r=>r.cost);
  const receipts=sum(pastDue,r=>r.net)*values.collection/100;
  const cash=values.cashLimit+receipts-due;
  const decisions=[];
  const add=(metric,value,escalate,owner,action)=>decisions.push([metric,value,escalate?'Escalate':'Monitor',owner,action]);
  add('Portfolio margin',money(gp)+' · '+pct(gp/sales*100),misses.length>0,'Branch manager',misses.length?'Review below-floor loads '+misses.map(r=>r.id).join(', ')+'.':'All loads meet the selected floor.');
  add('Annual capacity',slots+' uncovered loads',slots>0,'Procurement','Secure backup slots on '+lanes.filter(r=>r[3]>r[4]).map(r=>r[1]).join(' and ')+'.');
  add('On-time delivery',met+'/'+delivered+' · '+pct(100*met/delivered),below.length>0||unreported.length>0,'Account director',
    (below.length?'Review '+below.map(r=>r[1]).join(', ')+'. ':'')+'Obtain missing history for '+unreported.map(r=>r[1]).join(', ')+'.');
  add('Possible service credits',money(exposure),exposure>values.creditLimit,'Contracts lead',exposure>values.creditLimit?'Validate late events and contractual exclusions before reserving.':'Check exceptions at the next service review.');
  add('Next shift',held.length+' of '+plans.length+' trips held',held.length>0,'Dispatch manager',held.length?'Replan '+held.map(r=>r.id).join(', ')+'. Preserve safety and insurance holds.':'Verify current logs before release.');
  add('Billing evidence',money(sum(pending,r=>r.net))+' unbilled',pending.length>0,'Billing lead','Resolve missing documents on '+pending.map(r=>r.id).join(', ')+'.');
  add('Past-due receivables',money(sum(pastDue,r=>r.net)),pastDue.length>0,'Credit manager','Confirm collection dates on '+pastDue.map(r=>r.id).join(', ')+'.');
  add('Cash after carrier costs',money(cash),cash<0,'Treasurer',cash<0?'Arrange '+money(-cash)+' additional liquidity before settlement.':'Confirm receipts before committing the balance.');
  return report('Executive logistics brief',decisions.filter(d=>d[2]==='Escalate').length+' of '+decisions.length+' decisions require escalation. '+money(due)+' in modeled carrier obligations against '+money(values.cashLimit)+' available and '+money(receipts)+' in assumed collections.',
    ['Control','Measure','Priority','Owner','Next action'],decisions,[
      'The service score weights completed deliveries by lane. Missing history is excluded from the denominator and escalated separately. Potential contract credits assume every historic miss qualifies. They are not deducted again from booked profit.',
      'Capacity reflects annual bid volumes. Dispatch applies a seven-day verification window and a $100,000 minimum cargo limit to separate next-shift assignments.',
      'Cash stress assumes all four completed loads require carrier funding before other customer payments. Only the selected share of past-due balances is counted as receipts. Disputed costs consume reserve but remain blocked for payment.',
      'The operating lead reviews escalations before circulation. No assignments, payments or credit memos were issued.'
    ]);
}

const price = 'Pricing and service';
const capital = 'Cash assumptions';
const safety = 'Qualification policy';
const timing = 'Dispatch constraints';
const grouped=(group,...items)=>items.map(f=>({...f,group}));
const delayField=number('delay','Extra dock time (hours)',0,0,6,.25);
const payField=number('payDays','Carrier payment term (days)',15,0,90);

export const logisticsSamples = {
  'lg-shipper-rfp':sample([
    ...grouped(price,number('minMargin','Target adjusted margin (%)',17,1,70,.5),stressField,serviceField,
      number('volume','Requested volume (% of forecast)',100,25,200,5)),
    ...grouped(capital,fundingField,number('daysGap','Days between carrier payment and collection',30,0,120))
  ],shipperRfp,'Each lane must meet the adjusted margin and service targets, have confirmed capacity and include agreed terms.'),
  'lg-carrier-onboarding':sample([
    ...grouped(safety,cargoField,verificationField,
      {type:'date',key:'delivery',label:'Scheduled delivery',value:'2026-12-14',min:asOf,max:'2027-12-31',help:'Insurance must remain valid through this date.'})
  ],carrierOnboarding,'All checks must pass independently. Neither coverage nor price can override a safety or identity hold.'),
  'lg-broker-margin':sample([
    ...grouped('Profitability',marginField),
    ...grouped(capital,fundingField,payField)
  ],margin,'Compare load profit with the floor before funding costs. Report interest separately and hold unsupported charges.'),
  'lg-carrier-dispatch':sample([
    ...grouped(timing,reserveField,delayField),
    ...grouped(safety,cargoField,verificationField)
  ],dispatch,'Driver hours, appointment windows, equipment readiness and carrier qualification must all clear before a draft assignment.'),
  'lg-executive-brief':sample([
    ...grouped(price,marginField,serviceField,number('creditLimit','Service credit escalation threshold ($)',1000,0,50000,50)),
    ...grouped(timing,reserveField,delayField),
    ...grouped(capital,cashField,number('collection','Past-due cash expected before settlement (%)',25,0,100,5))
  ],executiveBrief,'Review each control independently. Healthy portfolio averages cannot clear exceptions on individual loads or lanes.')
};

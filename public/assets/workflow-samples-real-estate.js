import { dealInbox } from './chat-scenarios.js';
import { portfolio } from './blackwater-portfolio.js';
import { assetRecords } from './blackwater-asset-records.js';
import { leaseComps, metrics, saleComps } from './real-estate-model.js';

const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const money = n => usd.format(n);
const ratio = n => Number.isFinite(n) ? n.toFixed(2)+'×' : 'Unlevered';
const percent = n => n.toFixed(1)+'%';
const median = rows => {
  if (!rows.length) return null;
  const a = [...rows].sort((x,y)=>x-y);
  const mid = Math.floor(a.length/2);
  return a.length%2 ? a[mid] : (a[mid-1]+a[mid])/2;
};
const today = '2026-12-11';
const DAY = 86400000;
const addDays = (date,days) => new Date(Date.parse(date+'T00:00:00Z')+days*DAY).toISOString().slice(0,10);
const report = (title,summary,headers,rows,notes=[],calendar=[],documents=[]) => ({title,summary,headers,rows,notes,calendar,documents});
const numberField = (key,label,value,min,max,step=1) => ({key,label,value,min,max,step,type:'number'});
const dateField = (key,label,value) => ({key,label,value,min:'2025-01-01',max:'2035-12-31',type:'date'});

// Fictional trailing statements. Recast documented credits and current insurance before sizing debt.
const statements = {
  'D-241':[2656000,1129000,24800,18000],
  'D-242':[1705000,393000,18500,12500],
  'D-243':[2325000,1012000,22000,26000],
  'D-244':[2890000,733000,16800,18500],
  'D-245':[3165000,1418000,21600,21000],
  'D-246':[1631000,417000,15300,8500],
  'D-247':[1681000,753000,14000,11600],
  'D-248':[1970000,823000,17000,12200],
  'D-249':[3828000,1479000,32800,23100],
  'D-250':[2224000,850000,25200,21100],
  'D-251':[2120000,941000,21000,15200]
};
// Email order can differ from package version order. Keep the latest package per deal.
const brokerPackages = [
  ...dealInbox.map(deal=>({deal,email:deal[0]+'-E01',version:1})),
  {deal:dealInbox.find(d=>d[0]==='D-241'),email:'D-241-E02',version:2},
  {deal:dealInbox.find(d=>d[0]==='D-242'),email:'D-242-FWD',version:1},
  {deal:['D-252','Birchgate Flats','Tampa, FL','Multifamily',120,null,null,92,'Dec 11',
    'Request the asking price, trailing operating statement, and current debt-service figures.'],email:'D-252-E01',version:1}
];

const diligenceItems = [
  ['Acquisitions','OM and term sheet','OM-241; LOI-021','Received', 'Confirm exclusivity and earnest money due dates.'],
  ['Revenue','Rent roll to T12 collections','RR-241; GL-221','Exception','Reported rent exceeds cash collections by $24,800. Tie out credits and concessions.'],
  ['Expenses','Normalize operating statements','T12-241; GL-227','Exception','Replace historical insurance with current quote and recalculate NOI.'],
  ['Leasing','Lease abstracts and rollover','LEASE-030 to LEASE-075','Exception','Five lease files are missing signatures. Request executed copies.'],
  ['Physical','Property condition and deferred capex','PCA-031','Received','Add $180,000 of near-term roof and life-safety capital.'],
  ['Legal','Title, survey and entity authority','TITLE-041','Exception','Flag reciprocal access easement and request counsel review.'],
  ['Environmental','Phase I ESA and reliance letter','ESA-019','Open','Order reliance letter addressed to buyer and lender.'],
  ['Insurance','Binding quotes and deductibles','QUOTE-073','Exception','Check premium and named-storm deductible against lender terms.'],
  ['Financing','Term sheet, sizing and covenants','DEBT-035','Received','Refresh quote and verify reserve and coverage triggers.'],
  ['Market','Sales, rent, and construction supply','COMP-082; MSA-009','Received','Separate concessions from face rent and tie evidence to the underwriting.'],
  ['Sponsor','GP references and ownership','SP-016','Received','Verify authority and record independent references.'],
  ['Closing','Prorations, wiring, funding readiness','CLOSE-007','Open','Collect the settlement statement and confirm lender counsel sign-off.']
];

const calendarFields=[
  {id:'ENTITY-100',date:'2027-01-15',name:'Annual entity filing',source:'Entity register',owner:'Legal',notice:30},
  {id:'OWN-210',date:'2027-01-31',name:'Quarterly owner reporting',source:'Investor reporting',owner:'Investor relations',notice:15},
  {id:'LEASE-230',date:'2027-02-15',name:'Tenant option notice',source:'Lease abstracts',owner:'Asset management',notice:45},
  {id:'DEBT-130',date:'2027-03-31',name:'Deliver covenant certificate',source:'Loan agreement',owner:'Capital markets',notice:30},
  {id:'PCA-707',date:'2026-12-09',name:'Release life-safety inspection report',source:'Work-order system',owner:'Property operations',notice:7}
];

const select = (key,label,options) => ({key,label,options,type:'select',value:options[0]});
const assetType = select('assetType','Asset type',['Multifamily','Industrial']);
const asOf = dateField('asOf','Review date',today);
const age = (from,to) => Math.round((Date.parse(to)-Date.parse(from))/DAY);
const precise = n => '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const rate = n => (100*n).toFixed(2)+'%';
const categories = ['Multifamily','Industrial'];

// The five-year model uses annual end-of-year equity receipts and a monthly
// amortization schedule. Decline to quote an IRR for nonconventional cash flows.
function returns(model,cost) {
  const basis = model.equity + cost;
  const cash = model.cashFlow;
  const multiple = cash.reduce((sum,v)=>sum+v,0)/basis;
  const npv = r => cash.reduce((sum,v,i)=>sum+v/(1+r)**(i+1),-basis);
  let lo=-0.999, hi=5;
  if (cash.at(-1)<=0 || npv(lo)<0 || npv(hi)>0) return {multiple,irr:null};
  for(let n=0;n<65;n++) {
    const mid=(lo+hi)/2;
    if(npv(mid)>0) lo=mid;
    else hi=mid;
  }
  return {multiple,irr:(lo+hi)/2};
}

function underwrite(packet,v) {
  const {deal,email,version,links}=packet;
  const [id,name,market,type,size,ask,broker,occupied,received,next]=deal;
  const price=ask*1e6;
  const [revenue,expenses,credits,insurance]=statements[id];
  const noi=revenue-expenses-credits-insurance;
  const cost=price*v.costs/100, growth=v.growth/100;
  const base=metrics(noi,price,v.ltv/100,v.interest/100,v.amortization,v.exitCap/100,growth,.02);
  const stress=metrics(noi*(1-v.shock/100),price,v.ltv/100,(v.interest+1)/100,v.amortization,(v.exitCap+.5)/100,growth,.02);
  const equity=returns(base,cost), downside=returns(stress,cost);
  const debtYield=noi/base.debt;
  const caps=[
    ['LTV',base.debt],
    ['DSCR',noi/(v.dscr*base.service/base.debt)],
    ['Debt yield',noi/(v.debtYield/100)]
  ].sort((a,b)=>a[1]-b[1]);
  const [limit,proceeds]=caps[0];
  const priceCap=Math.min(caps.find(([k])=>k==='DSCR')[1],noi/(v.debtYield/100))/(v.ltv/100);
  const flags=[];
  if (base.dscr<v.dscr) flags.push('DSCR');
  if (debtYield<v.debtYield/100) flags.push('debt yield');
  const watch=[];
  if (equity.irr===null||equity.irr<v.irr/100) watch.push('IRR');
  if (stress.dscr<v.stressFloor) watch.push('stress coverage');
  const decision=flags.length?'Hold for debt rework · '+flags.join(', '):
    watch.length?'VP review · '+watch.join(', '):'Advance to diligence';
  const irr = result=>result.irr===null?'no reliable IRR':rate(result.irr)+' IRR';
  const confidence=['D-243','D-244','D-247'].includes(id)?'Low · key evidence outstanding':'Provisional · reconcile source files';
  const unit=type==='Industrial'?'sf':'unit';
  const quantity=type==='Industrial'?size*1000:size;
  const document={id,title:name+' · IC memo draft',sections:[
    ['Decision requested',decision+'. '+(watch.length?'Review flags include '+watch.join(' and ')+'. ':'')+'Only further review is contemplated. No authority to bid, borrow or commit capital.'],
    ['Deal overview',market+' · '+type+' · '+quantity.toLocaleString('en-US')+' '+(unit==='unit'?'units':'sf')+' at '+money(price)+' ('+precise(price/quantity)+' per '+unit+'). '+email+' v'+version+' received '+received+', 2026. Broker occupancy '+percent(occupied)+' and coverage '+ratio(broker)+'.'],
    ['Mandate','Eligible '+v.sector.toLowerCase()+' in '+v.region+'. Asking range $'+v.minPrice+'M–$'+v.maxPrice+'M. Minimum occupancy '+v.occupancy+'% and broker DSCR '+ratio(v.dscr)+'. These tests precede independent underwriting.'],
    ['T12 recast','T12-'+id+' through November 2026. Revenue '+money(revenue)+' less operating expenses '+money(expenses)+', credit adjustments '+money(credits)+' and incremental insurance '+money(insurance)+' gives opening NOI '+money(noi)+' at a '+rate(base.cap)+' cap.'],
    ['Basis and financing',money(base.debt)+' requested at '+v.ltv+'% LTV, '+v.interest+'% interest and '+v.amortization+' years of monthly amortization. Annual service '+money(base.service)+'. Initial equity '+money(base.equity+cost)+' includes '+money(cost)+' of acquisition costs.'],
    ['Debt sizing',caps.map(([label,n])=>label+' limit '+money(n)).join(' · ')+'. '+limit+' binds. Indicated proceeds '+money(proceeds)+', requiring '+money(price+cost-proceeds)+' of equity. All returns below use requested debt before resizing.'],
    ['Indicative bid ceiling','At fixed opening NOI and target leverage, debt tests support '+money(priceCap)+'. The mandate price cap is '+money(v.maxPrice*1e6)+'. These estimates exclude return hurdle and diligence adjustments.'],
    ['Base case',ratio(base.dscr)+' DSCR, '+rate(debtYield)+' debt yield, '+ratio(equity.multiple)+' equity multiple and '+irr(equity)+'. NOI grows '+v.growth+'% annually. Capitalizing year-six NOI at '+v.exitCap+'% yields '+money(base.sale)+' before 2% selling costs and loan payoff.'],
    ['Equity cash flows','Year 0 to year 5, including net exit proceeds in year 5. '+[-base.equity-cost,...base.cashFlow].map(money).join(' · ')+'.'],
    ['Downside sensitivity',v.shock+'% initial NOI decline, 100 bp higher borrowing rate and 50 bp higher exit cap produce '+ratio(stress.dscr)+' coverage, '+ratio(downside.multiple)+' equity multiple and '+irr(downside)+'. VP review thresholds are '+ratio(v.stressFloor)+' stressed DSCR and '+v.irr+'% base IRR.'],
    ['Evidence and conditions',confidence+'. '+next+' Require source verification by acquisitions, lender terms from capital markets and legal clearance before committee action.'],
    ['Sources and limitations','Fictional emails '+links.join(', ')+', T12-'+id+' and sample model inputs as of '+today+'. Five-year gross equity returns exclude income tax, ongoing capital expenditures, reserves and fund fees.']
  ]};
  return {document,decision,confidence,summary:ratio(base.dscr)+' / '+ratio(stress.dscr)+' · '+rate(debtYield)+' yield · '+irr(equity)};
}

function dealScreen(v) {
  const packages=new Map();
  for(const packet of brokerPackages) {
    const id=packet.deal[0], current=packages.get(id);
    const links=[...(current?.links||[]),packet.email];
    packages.set(id,{...(!current||packet.version>current.version?packet:current),links});
  }
  const rows=[], documents=[];
  let passes=0,incomplete=0;
  for(const packet of packages.values()) {
    const [id,name,market,type,,ask,dscr,occupied,date,next]=packet.deal;
    const lead=[packet.email+' · v'+packet.version+' · '+date,name,market+' · '+type];
    if(!statements[id]||![ask,dscr,occupied].every(Number.isFinite)) {
      incomplete++;
      rows.push([...lead,'Hold · incomplete package','–','–','Missing data · '+next]);
      continue;
    }
    const broker='$'+ask+'M · '+occupied+'% · '+ratio(dscr);
    const allowed=v.region==='Sun Belt'?['AZ','FL','GA','NC','TX']:v.region==='Southeast'?['NC','FL','GA']:['AZ','TX'];
    const failures=[
      !allowed.includes(market.slice(-2))&&'Market',
      (!categories.includes(type)||(v.sector!=='Both asset classes'&&v.sector!==type))&&'Asset type',
      (ask<v.minPrice||ask>v.maxPrice)&&'Price',
      dscr<v.dscr&&'Broker DSCR',occupied<v.occupancy&&'Occupancy'
    ].filter(Boolean);
    if(failures.length) {
      passes++;
      rows.push([...lead,'Pass · '+failures.join(', '),broker,'–','Outside selected mandate']);
      continue;
    }
    const result=underwrite(packet,v);
    documents.push(result.document);
    rows.push([...lead,result.decision,broker,result.summary,result.confidence+'. '+next]);
  }
  return report('Broker intake, screening, underwriting and IC drafts',
    brokerPackages.length+' sample emails → '+packages.size+' unique deals. '+documents.length+' clear the first screen and receive draft underwriting and memos. '+passes+' fail the mandate. Missing information prevents a screen on '+incomplete+'.',
    ['Broker email','Deal','Market / asset','Recommendation','Ask / occupancy / broker DSCR','Base / stress DSCR, debt yield and IRR','Confidence and evidence'],rows,
    ['Two repeat emails were grouped by deal ID. Cedar Row v2 replaces v1. The Paloma forward retains the original source.',
     'Hard screens use the selected geography, sector, price, occupancy and reported coverage. Incomplete packages stay on hold. Loan limits govern debt sizing. IRR and stressed coverage trigger VP review.',
     'Sun Belt includes AZ, FL, GA, NC and TX. Southeast includes NC, FL and GA. Southwest includes AZ and TX. All evidence and prices are illustrative.'],[],documents);
}

// Document receipt and approval are separate events. Offsets are measured
// from the sample contract deadline, including post-review settlement tasks.
const diligencePlan=[
  ['Deal lead',-9,true],['Controller',-7,true],['Controller',-7,true],
  ['Leasing',-5,false],['Engineering',-4,false],['Counsel',-6,true],
  ['Risk',-3,true],['Risk',-4,true],['Capital markets',-2,true],
  ['Research',-6,false],['Investor relations',-5,true],['Treasury',4,true]
];
function dueDiligence(v) {
  let blockers=0, escalated=0;
  const items=diligenceItems.map(([area,check,source,status,next],i)=>{
    const [owner,offset,hard]=diligencePlan[i];
    const date=addDays(v.deadline,offset);
    const remaining=age(v.asOf,date);
    const needsEvidence=status!=='Received';
    const escalate=remaining<=v.escalate&&(hard||needsEvidence||remaining<=0);
    if(hard) blockers++;
    if(escalate) escalated++;
    const urgency=remaining<0?'Overdue by '+(-remaining)+'d':remaining===0?'Due today':remaining+'d left';
    return [owner,area+' · '+check,source,status==='Received'?'Received · verify':status,hard?'Required sign-off':'Review',date,(escalate?'Escalate · ':'')+urgency,next];
  }).sort((a,b)=>a[5].localeCompare(b[5]));
  return report('Cedar Row diligence control report',
    items.length+' workstreams. '+blockers+' required approvals remain open and '+escalated+' items need escalation. Closing remains blocked.',
    ['Owner','Check','Evidence','Status','Gate','Due','Priority','Next action'],items,
    ['Sponsor brief · SP-016 is on file. Verify beneficial ownership, authority and independent references before releasing the condition.',
     'Financial tie-out · The $24,800 collections exception is included once in the recast. Obtain controller approval before relying on NOI.',
     'The review deadline is '+v.deadline+'. Settlement is assumed four calendar days later. Received files still need reviewer approval. Dates are illustrative.']);
}

// Provenance metadata keyed by property rather than position in the comp feed.
const compEvidence={
  'Maple Courtyard':['SALE-01','Recorded sale'],
  'Millbrook Lofts':['SALE-02','Broker report'],
  'Pine Needle Warehouse':['SALE-03','Recorded sale'],
  'Canyon Freight Center':['SALE-04','Broker report'],
  'Laurel Gates':['SALE-05','Recorded sale'],
  'Brookstone Trade Court':['SALE-06','Recorded sale'],
  'Brookmeadow Flats':['LEASE-01','Executed lease','2026-11-25'],
  'Tamarind Court':['LEASE-02','Broker survey','2026-11-03'],
  'Copper Park Flex':['LEASE-03','Executed lease','2026-09-20'],
  'East Copper Distribution':['LEASE-04','Broker survey','2026-10-12'],
  'West Arch Commerce':['LEASE-05','Executed lease','2026-08-24'],
  'Grove Landing':['LEASE-06','Executed lease','2026-10-09']
};

function analyzeComps(v,sales) {
  const rows=[], prices=[], caps=[], exclusions=[];
  const industrial=v.assetType==='Industrial', unit=industrial?'sf':'unit';
  for(const row of sales?saleComps:leaseComps) {
    const [market,name,type,size,value,basis]=sales?[row[2],row[1],row[3],row[4],row[5],row[6]]:row;
    if(type!==v.assetType) continue;
    const [source,kind,stamp]=compEvidence[name];
    const date=sales?row[0]:stamp;
    const days=age(date,v.asOf);
    const verified=!kind.startsWith('Broker');
    const reason=days<0?'after review date':days>v.maxAge?'stale':v.market!=='All markets'&&v.market!==market?'outside market':
      sales&&(size<v.minSize||size>v.maxSize)?'outside size range':
      !verified&&v.evidence==='Verified only'?'unconfirmed source':'';
    if(reason){exclusions.push(name+' ('+reason+')');continue;}
    const lead=[date,name,market,source+' · '+kind,verified?'Verified':'Provisional'];
    if(sales) {
      const normalized=value/size;
      prices.push(normalized);
      caps.push(basis);
      rows.push([...lead,size.toLocaleString('en-US'),money(value),precise(normalized),basis.toFixed(2)+'%']);
    } else {
      const annual=value*(industrial?1:12);
      const adjusted=annual*(1-v.concession/100);
      prices.push(adjusted);
      rows.push([...lead,size,precise(value),basis,precise(annual),precise(adjusted)]);
    }
  }
  const med=median(prices);
  const headers=['Date','Comp','Market','Evidence','Confidence'];
  const indicator=med===null?'Median unavailable.':sales?'Median '+precise(med)+' per '+unit+' at a median cap rate of '+median(caps).toFixed(2)+'%.':
    'Adjusted annual median '+precise(med)+' per '+unit+' after a '+v.concession+'% haircut.';
  const quality=rows.length<v.minPeers?'Below the '+v.minPeers+'-peer target. Expand the search or request additional support.':'Sample size meets the review target.';
  return report(sales?'Sale comparable evidence register':'Rent comps and concession-adjusted rent',
    rows.length+' '+v.assetType.toLowerCase()+' observations qualify. '+indicator+' '+quality,
    headers.concat(sales?['Size ('+unit+')','Price','Price / '+unit,'Cap rate']:['Layout or size','Source rent','Basis','Annual / '+unit,'Adjusted annual / '+unit]),rows,
    [sales?'Closed trade evidence is priced per '+unit+'. Cap rates use the source NOI convention. Confirm the income period before relying on them.':
      'Multifamily rents are already effective and annualized from monthly amounts. Industrial rents are annual triple-net rates per sf. The additional haircut is a scenario only.',
     'As of '+v.asOf+', using observations up to '+v.maxAge+' days old. Recorded sales and executed leases count as verified in this fictional sample. Broker observations require follow-up.',
     exclusions.length?'Excluded peers · '+exclusions.join(', '):'No other peers of this type were excluded.',
     'Export the reviewed evidence set as CSV to retain dates, normalized values and source identifiers.']);
}

function compliance(v) {
  const feeds=portfolio.flatMap(p=>{
    const policy=assetRecords[p.id]?.insurance.at(-1);
    return [
      p.maturity&&{id:'MAT-'+p.id,date:p.maturity+'-01',name:p.name+' · Verify maturity date',source:'Loan schedule',owner:'Capital markets',notice:90,marker:true},
      policy?.exp&&{id:'INS-'+p.id,date:policy.exp,name:p.name+' · Verify policy renewal',source:'Insurance policy',owner:'Risk',notice:60}
    ].filter(Boolean);
  });
  const records=[...calendarFields,...feeds,
    {id:'TAX-317',date:'2026-12-31',name:'Review property tax installment',source:'Tax register',owner:'Tax',notice:30},
    {id:'INV-310',date:'2026-12-05',name:'Deliver quarterly investor notices',source:'Investor register',owner:'Investor relations',notice:15,receipt:'Receipt IR-310',filed:'2026-12-04'}];
  const obligations=[...new Map(records.map(r=>[r.id,r])).values()];
  const end=addDays(v.asOf,v.days);
  const events=[],rows=[];
  let overdue=0, flagged=0;
  for(const r of obligations.sort((a,b)=>a.date.localeCompare(b.date))) {
    const notice=Math.max(r.notice,v.minNotice);
    const reminder=addDays(r.date,-notice);
    const complete=r.receipt&&r.filed<=v.asOf;
    if(reminder>end||complete&&v.status==='Open only'||v.owner!=='All owners'&&r.owner!==v.owner)continue;
    const late=r.date<v.asOf;
    const status=complete?'Complete':late?(r.marker?'Review overdue':'Overdue'):r.date===v.asOf?'Due today':reminder<=v.asOf?'Reminder due':'Scheduled';
    if(!complete){
      if(late) overdue++;
      if(reminder<=v.asOf) flagged++;
      events.push({...r,notice,reminder});
    }
    rows.push([r.date,r.name,r.source+' · '+r.id,r.owner,reminder,status,complete?r.receipt+' · '+r.filed:r.marker?'Month only · verify exact day':'Evidence outstanding']);
  }
  return report('Portfolio compliance calendar',
    'Review on '+v.asOf+' through '+end+'. '+events.length+' open items, including '+flagged+' requiring attention now and '+overdue+' past due. '+(rows.length-events.length)+' completed items shown.',
    ['Due or review date','Obligation','Source','Owner','Reminder date','Status','Evidence'],rows,
    ['The scan includes unresolved earlier items and obligations whose reminder date falls inside the horizon, even if the due date is later.',
     'The longer of the policy notice and selected minimum sets each reminder. A first-of-month loan marker requires confirmation of the actual deadline.',
     'Only open items enter the calendar export. This fixed sample has no live monitoring, notices or filing activity. Check current agreements and completion receipts before acting.'],events);
}

const group=(group,fields)=>fields.map(field=>({...field,group}));
function sample(policy,fields,execute,validate) {
  const defaults=Object.fromEntries(fields.map(f=>[f.key,f.value]));
  return {policy,fields,validate,run:(values={})=>execute({...defaults,...values})};
}
const peerScope=group('Comparable evidence',[
  assetType,select('market','Market',['All markets',...new Set(saleComps.map(r=>r[2]))]),asOf,
  numberField('maxAge','Maximum evidence age (days)',180,1,730),
  select('evidence','Source standard',['Include provisional','Verified only']),
  numberField('minPeers','Target peer count',3,1,15)
]);
export const realEstateSamples={
  're-bov-generator':{
    label:'Interactive sample', fields:[], book:true,
    policy:'Use the connected demo records for Copper Ridge Commerce Center to generate a book you can review and download as a PDF.',
    run:()=>import('./bov-sample.js').then(m=>m.openBook(true)),
    open:page=>import('./bov-sample.js').then(m=>m.openBook(false,'bov',page))
  },
  're-ppm-builder':{
    label:'Interactive sample', fields:[], book:true,
    policy:'Use the demo deal model, sponsor track record and term sheet to draft a memorandum you can review and download as a PDF.',
    run:()=>import('./bov-sample.js').then(m=>m.openBook(true,'ppm')),
    open:page=>import('./bov-sample.js').then(m=>m.openBook(false,'ppm',page))
  },
  're-deal-screen-underwrite-ic':sample(
    'Screen broker terms first. Recast eligible deals, flag debt limits and route return exceptions to a VP before committee review.',
    [
      ...group('Fund mandate',[
        select('region','Investment region',['Sun Belt','Southeast','Southwest']),
        select('sector','Eligible assets',['Both asset classes',...categories]),
        numberField('minPrice','Minimum price ($M)',15,1,100,.1),
        numberField('maxPrice','Maximum price ($M)',35,1,250,.1),
        numberField('occupancy','Minimum occupancy (%)',88,50,100),
        {...numberField('dscr','Minimum DSCR',1.25,1,3,.01),help:'Used for the initial broker screen and independent loan sizing.'}
      ]),
      ...group('Financing',[
        numberField('ltv','Target LTV (%)',60,1,85,.5),
        numberField('interest','Interest rate (%)',5.75,1,20,.01),
        numberField('amortization','Amortization (years)',30,10,40),
        {...numberField('debtYield','Minimum debt yield (%)',8,1,25,.1),help:'Opening NOI divided by requested loan proceeds.'},
        numberField('costs','Acquisition costs (%)',2,0,10,.1)
      ]),
      ...group('Five-year return and stress review',[
        numberField('growth','Annual NOI growth (%)',2.5,-5,12,.1),
        numberField('exitCap','Exit cap rate (%)',6.25,2,15,.05),
        numberField('irr','Target equity IRR (%)',8,0,35,.5),
        {...numberField('shock','Downside NOI decline (%)',10,0,50),help:'The downside case also adds 100 bp to interest and 50 bp to the exit cap.'},
        numberField('stressFloor','Minimum stressed DSCR',1,0.5,2,.01)
      ])
    ],dealScreen,v=>v.minPrice>v.maxPrice?'Minimum price cannot exceed maximum price.':undefined),
  're-diligence':sample('Review the Cedar Row evidence register. Receipt alone never satisfies a required sign-off.',
    group('Diligence timetable',[asOf,dateField('deadline','End of review period','2026-12-23'),
      numberField('escalate','Escalate within (days)',5,1,30)]),dueDiligence),
  're-sale-comps':sample('Compare closed sales within one asset class. Broker reports remain provisional until verified.',
    [...peerScope,...group('Property size',[
      {...numberField('minSize','Minimum size',100,1,200000),help:'Enter units for apartments or square feet for industrial.'},
      numberField('maxSize','Maximum size',200000,1,1000000)
    ])],v=>analyzeComps(v,true),v=>v.minSize>v.maxSize?'Minimum size cannot exceed maximum size.':undefined),
  're-rent-comps':sample('Separate annual industrial rent per square foot from effective apartment rent per unit.',
    [...peerScope,...group('Rent scenario',[numberField('concession','Additional concession (%)',3,0,50,.1)])],v=>analyzeComps(v,false)),
  're-compliance-calendar':sample('Review open obligations, including overdue items. Export dated reminders for owner review.',
    group('Calendar scope',[asOf,numberField('days','Review horizon (days)',100,7,365),
      {...numberField('minNotice','Minimum notice (days)',7,1,120),help:'Longer contractual notice periods always take precedence.'},
      select('owner','Responsible team',['All owners','Legal','Tax','Investor relations','Asset management','Capital markets','Property operations','Risk']),
      select('status','Completion evidence',['Open only','Include completed'])
    ]),compliance)
};

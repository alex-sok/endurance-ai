import {assetsStatement} from './real-estate-ledger.js';
import { portfolio } from './blackwater-portfolio.js';
import { assetRecords } from './blackwater-asset-records.js';
import { demoDate } from './real-estate-model.js';
import { action, card, compact, download, downloadCsv, escapeHtml as esc, link, money, pct, ratio, stats, sumBy, table } from './real-estate-ui.js';

const jump=(p,page,label)=>link('asset/'+p.id+'/'+page,label);
const stepDate=(date,days)=>new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
const status=(row,state)=>state.evidence[row.key]?'Reviewed':row.date<demoDate?'Overdue':row.date<=stepDate(demoDate,30)?'Due in 30 days':'Upcoming';
const badge=value=>'<span class="asset-status" data-level="'+esc(value)+'">'+esc(value)+'</span>';

export function obligations(p){
  const a=assetRecords[p.id], policy=a.insurance.at(-1), offset=portfolio.indexOf(p)%7;
  const events=[
    ['Operating statement','2026-12-10','Controller','Loan §5.2','Tie November income and expenses to the general ledger and send the signed package.'],
    ['Annual budget','2026-12-15','Asset manager','JV §6.1','Secure member approval for the 2027 plan and document any reserve shortfall.'],
    ['Property tax review',stepDate('2026-12-16',offset),'Tax lead','Escrow ledger','Reconcile assessed value and escrow disbursement to the county receipt.'],
    ['Covenant certificate','2027-01-30','Capital markets','Loan §7.3','Refresh trailing NOI, test coverage and attach the officer certificate.'],
    ['Quarterly investor package','2027-02-14','Investor relations','JV §9.2','Deliver the December close, variance bridge and capital account reconciliation.'],
    ['Entity renewal',stepDate('2027-03-01',offset),'Legal','Entity register','Check registered agent, ownership ledger and good standing.'],
    ['Policy expiration',policy.exp,'Risk','Policy schedule','Obtain a binder, verify limits and deliver lender endorsements.'],
    ['Debt maturity month',p.maturity+'-01','Capital markets','Loan §2.1','Confirm exact payoff date and submit extension election or replacement financing.']
  ];
  if(a.inspections.overdue) events.push(['Inspection exceptions',stepDate('2026-12-08',-offset),'Property manager','Inspection log','Resolve '+a.inspections.overdue+' overdue inspections and record reinspection evidence.']);
  return events.map(([type,date,owner,source,instruction],i)=>({type,date,owner,source,instruction,key:p.id+'-'+i,asset:p})).sort((x,y)=>x.date.localeCompare(y.date));
}
export const calendarRows=()=>portfolio.flatMap(obligations).sort((x,y)=>x.date.localeCompare(y.date));
export function calendarTable(rows,state){
  return table(['Due','Obligation','Property','Owner','Review'],rows.map(r=>[r.date,r.type,jump(r.asset,'compliance',r.asset.name),r.owner,badge(status(r,state))]));
}
export function riskSummary(rows,state){
  return stats(['Overdue','Due in 30 days','Upcoming','Reviewed'].map(label=>[label,rows.filter(r=>status(r,state)===label).length]));
}
function compliance(p,a,state){
  const rows=obligations(p);
  return riskSummary(rows,state)+card('Compliance & risk','<div class="bw-toolbar">'+link('calendar','Portfolio calendar')+action('Add open dates to calendar','ics',p.id)+'</div>'+
    rows.map(r=>'<details class="asset-rule"><summary>'+badge(status(r,state))+' <b>'+r.type+'</b> · '+r.date+' · '+r.owner+'</summary><p>'+r.source+' — '+r.instruction+'</p>'+
      (state.evidence[r.key]?'<p>Review record · '+esc(state.evidence[r.key])+' · '+demoDate+'</p>'+action('Reopen','reopen',r.key):
      '<form data-form="evidence" class="bw-toolbar"><input type="hidden" name="key" value="'+r.key+'"><label>Evidence or follow-up reference<input name="note" placeholder="Record a review note" required minlength="3" maxlength="160"></label><button class="bw-button demo-primary">Record review</button></form>')+'</details>').join(''))+
    card('Exposure tests',table(['Control','Last observation','Policy','Action'],[
      ['Debt service coverage',ratio(p.dscr),'≥ 1.25×',jump(p,'debt',p.dscr<1.25?'Escalate':'Review loan')],
      ['Insurance to valuation',pct(a.insurance.at(-1).tiv/p.valuation*100),'Verify replacement cost',jump(p,'insurance','Check policy')],
      ['Inspections overdue',a.inspections.overdue,'Zero',jump(p,'operations','Review operations')],
      ['Receivables over 60 days',money(a.aging.b61_90+a.aging.b90),'Review any balance',jump(p,'collections','Check aging')]
    ])+'<p>Review notes document follow-up only. They do not change source balances or certify compliance.</p>');
}
export function exportCalendar(rows,state){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BrainOS//Sample commitments//EN'];
  for(const r of rows.filter(x=>!state.evidence[x.key]))lines.push('BEGIN:VEVENT','UID:'+r.key+'@brainos.invalid','DTSTAMP:20261211T120000Z','DTSTART;VALUE=DATE:'+r.date.replaceAll('-',''),'SUMMARY:Sample - '+r.asset.name+' - '+r.type,'DESCRIPTION:'+r.owner+' / '+r.source,'BEGIN:VALARM','TRIGGER:-P14D','ACTION:DISPLAY','DESCRIPTION:Review '+r.type,'END:VALARM','END:VEVENT');
  download('sample-obligations.ics',[...lines,'END:VCALENDAR',''].join('\r\n'),'text/calendar');
}
function clauses(p,a){
  const e=a.equity;
  return [
    ['Key deal terms',p.name+' Holdings LLC · Effective '+a.acquired+'. Acquire and operate '+p.units+' units in '+p.market+'. Purchase basis '+money(a.purchase)+'. Platform ownership '+pct(a.ownership)+'.'],
    ['Partners & authority','The managing member oversees leasing, vendor contracts and treasury. The investment members approve reserved decisions. '+a.investorLots.length+' participant accounts fund the investment vehicle.'],
    ['Capital & contributions',money(e.total_capital)+' committed. Additional funding follows capital shares with 10 business days’ notice. After a 5-day cure period, a shortfall becomes a member advance at 9% simple interest.'],
    ['Distribution waterfall','After reserves, distribute the '+pct(e.pref_rate)+' annual simple preference on outstanding capital pro rata, then '+pct(e.lp_split)+' to LPs and '+pct(e.gp_split)+' to the GP. A sale first retires debt and returns capital before any residual promote.'],
    ['Fees & incentives','Acquisition fee of 1% of cost ('+money(a.purchase*.01)+'). Management fee of 1.5% of collected income. Affiliate contracts require written approval.'],
    ['Management & major decisions','Submit the annual budget by December 15. A sale, refinance, new guaranty or unbudgeted work above '+money(Math.max(25000,a.purchase*.005))+' requires 75% member consent.'],
    ['Transfers & buy-sell','Transfers require lender clearance. Members have 30 days to match a third-party offer. After a 45-day impasse either side can initiate a buy-sell at a stated equity price.'],
    ['Dissolution & liquidation','Sale of the last asset or unanimous approval triggers wind-down. Pay creditors, hold a claims reserve for 180 days, then settle capital accounts and residual proceeds.'],
    ['Reporting, tax & guaranties','Quarterly reports due within 45 days. Calendar tax year, partnership filing. Managing member provides a limited carve-out guaranty. Recourse debt needs unanimous consent.']
  ];
}
function jvterms(p,a){
  const e=a.equity;
  return stats([['Committed equity',compact(e.total_capital)],['Annual preference',pct(e.pref_rate)],['LP residual',pct(e.lp_split)],['GP residual',pct(e.gp_split)]])+
   card('Joint venture terms','<p>Fictional operating agreement · '+p.name+' Holdings LLC · Member economics</p><div class="bw-toolbar">'+action('Download abstract','abstract',p.id)+jump(p,'distribution','Model distribution')+jump(p,'equity','Capital accounts')+jump(p,'compliance','Review obligations')+'</div>'+
     clauses(p,a).map(([title,text],i)=>'<details class="asset-rule" '+(i===0||i===3?'open':'')+'><summary>§'+(i+1)+' · '+title+'</summary><p>'+text+'</p></details>').join(''));
}
const controls=(kind,fields)=>'<form class="bw-toolbar" data-form="propertyModel"><input type="hidden" name="kind" value="'+kind+'">'+fields.map(([key,label,value,min,max])=>'<label>'+label+'<input type="number" name="'+key+'" value="'+value+'" min="'+min+'" max="'+max+'" step="any" required></label>').join('')+'<button class="bw-button demo-primary">Recalculate</button></form>';
export function split(p,a,state){
  const e=a.equity, input=state.models['distribution/'+p.id]||{}, cash=Math.round(input.cash??a.distributions.at(-1)?.total??0);
  const accrued=Math.round(e.total_capital*e.pref_rate/400)+(Math.round(input.arrears||0)), pref=Math.min(cash,accrued);
  const residual=cash-pref, lp=Math.round(residual*e.lp_split/100);
  const lots=a.investorLots;
  const byRole=role=>sumBy(lots.filter(x=>x.role===role),'capital');
  const total=sumBy(lots,'capital');
  // Round accumulated entitlements so each tier reconciles to whole dollars.
  let base=0;
  const roleBase={LP:0,GP:0};
  const allocations=lots.map((x,i)=>{
    const share=x.role==='GP'?residual-lp:lp;
    const portion=(start,pool,capital)=>Math.round((start+x.capital)*pool/capital)-Math.round(start*pool/capital);
    const value=portion(base,pref,total)+portion(roleBase[x.role],share,byRole(x.role));
    base+=x.capital;
    roleBase[x.role]+=x.capital;
    return ['Participant '+(i+1),x.role,x.capital,value];
  });
  return {cash,accrued,pref,residual,lp,allocations};
}
function distribution(p,a,state){
  const {cash,accrued,pref,residual,lp,allocations}=split(p,a,state);
  return card('Quarterly operating distribution','<p>Distributable cash after debt service and reserves. The preference accrues on the full capital base for one quarter.</p>'+
    controls('distribution',[['cash','Available cash ($)',cash,0,1e9],['arrears','Unpaid preference ($)',state.models['distribution/'+p.id]?.arrears||0,0,1e9]])+
    stats([['Preference paid',money(pref)],['Carried forward',money(accrued-pref)],['LP residual',money(lp)],['GP residual',money(residual-lp)]])+jump(p,'jvterms','View JV terms'))+
    card('Proposed payments','<div class="bw-toolbar">'+action('Export allocations','payments',p.id)+(cash>0?action('Submit for review','propose',p.id,true):'')+link('approvals','Approvals queue')+'</div>'+table(['Account','Role','Capital','Payment'],allocations.map(([name,role,capital,amount])=>[name,role,money(capital),money(amount)]))+jump(p,'equity','Distribution history'));
}

export function projection(p,a,state){
  const inputs=state.models['forecast/'+p.id]||{};
  const growth=Number(inputs.growth??3), inflation=Number(inputs.inflation??4), reserve=Number(inputs.reserve??350);
  const income=a.performance.egi_t12;
  const rows=Array.from({length:5},(_,i)=>{
    const egi=Math.round(income*(1+growth/100)**(i+1)),opex=Math.round((income-p.noi)*(1+inflation/100)**(i+1));
    const noi=egi-opex, capex=Math.round(p.units*reserve);
    return [2027+i,egi,opex,noi,a.debt.ads,capex,noi-a.debt.ads-capex,+(noi/a.debt.ads).toFixed(2)];
  });
  return {growth,inflation,reserve,rows};
}
const headers=['Year','EGI','Expenses','NOI','Debt service','Reserves','Net cash','DSCR'];
function forecast(p,a,state){
  const {growth,inflation,reserve,rows}=projection(p,a,state);
  const max=Math.max(1,...rows.map(r=>Math.abs(r[6])));
  return card('Five-year cash flow forecast','<p>July 2026 trailing results form the base. Debt service stays level, including after the '+p.maturity+' maturity. The scenario assumes a like-for-like refinance and excludes sale proceeds.</p>'+
    controls('forecast',[['growth','Annual income growth (%)',growth,-20,30],['inflation','Expense growth (%)',inflation,-20,30],['reserve','Annual reserves per unit ($)',reserve,0,20000]])+
    stats([['Year one NOI',compact(rows[0][3])],['Total net cash',compact(sumBy(rows,6))],['Lowest coverage',ratio(Math.min(...rows.map(r=>r[7])))],['Cash deficit years',rows.filter(r=>r[6]<0).length]])+
    assetsStatement([p],[rows],3)+
    rows.map(r=>'<div class="asset-bar">'+r[0]+'<span><i style="width:'+100*Math.abs(r[6])/max+'%;background:'+(r[6]<0?'#ae6849':'var(--demo-accent)')+'"></i></span>'+money(r[6])+'</div>').join('')+
    table(headers,rows.map(([year,...values])=>[year,...values.slice(0,-1).map(money),ratio(values.at(-1))]))+'<div class="bw-toolbar">'+action('Export forecast','projection',p.id)+jump(p,'debt','Review debt')+'</div>');
}
function collections(p,a,state){
  return stats([['0–30 days',money(a.aging.b0_30)],['31–60 days',money(a.aging.b31_60)],['61–90 days',money(a.aging.b61_90)],['Over 90 days',money(a.aging.b90)]])+
    card('Collections & receivables','<p>July close · '+pct(a.performance.collections)+' collected. Aging reflects the accounting ledger. The list below uses open balances on the rent roll.</p>'+
    table(['Unit','In-place rent','Balance','Lease end','Follow-up'],a.leases.filter(l=>l.balance>0).sort((x,y)=>y.balance-x.balance).map(l=>{
      const key=p.id+'/'+l.unit;
      return [esc(l.unit),money(l.rent),money(l.balance),esc(l.lease_end),action(state.checklist['ar/'+key]?'Undo follow-up':'Log follow-up','follow',key)];
    }))+jump(p,'leasing','Open rent roll'));
}
function amreport(p,a,state){
  const overdue=obligations(p).filter(r=>status(r,state)==='Overdue');
  const diff=p.noi-sumBy(a.budget,'noi');
  return card('Asset management report','<p>Operating results through July 2026 · December risk review</p>'+
    '<p>'+p.name+' generated '+money(p.noi)+' of trailing NOI, '+money(Math.abs(diff))+(diff<0?' below':' above')+' plan. Occupancy was '+pct(p.occupancy)+' with a '+money(a.performance.rent_market-p.rent)+' monthly gap to market per unit.</p>'+
    '<p>At '+ratio(p.dscr)+' coverage, annual NOI could '+(p.dscr>=1.25?'fall by ':'need to rise by ')+money(Math.abs(p.noi-a.debt.ads*1.25))+' to reach the 1.25× review threshold. The next maturity is '+p.maturity+'.</p>'+
    action('Download owner report','report',p.id))+
    assetsStatement([p],[projection(p,a,state).rows])+card('Next decisions',table(['Priority','Evidence','Review'],[
      ['Renewal pricing',a.expirations.slice(0,3).reduce((n,x)=>n+x.count,0)+' expirations in the first three schedule months',jump(p,'leasing','Leasing')],
      ['Collections',money(a.aging.b90+a.aging.b61_90)+' over 60 days',jump(p,'collections','Collections')],
      ['Risk',overdue.length+' overdue obligations',jump(p,'compliance','Compliance')],
      ['Reserves',money(projection(p,a,state).rows[0][6])+' projected net cash for 2027',jump(p,'forecast','Forecast')]
    ]));
}
function library(p){
  return card('Report library',table(['Record','Reporting basis','Open','Download'],[
    ['Owner report','December review','amreport','report'],['Monthly P&L','14 months','financials','export','fin:'],['Rent roll','Unit register','leasing','export','rent:'],
    ['Operating agreement','Member abstract','jvterms','abstract'],['Distribution schedule','Current proposal','distribution','payments'],['Projected cash flow','2027–31','forecast','projection'],['Compliance calendar','Unreviewed dates','compliance','ics']
  ].map(([name,basis,page,kind,prefix])=>[name,basis,jump(p,page,'View'),action(kind==='ics'?'ICS':kind==='abstract'||kind==='report'?'Text':'CSV',kind,(prefix||'')+p.id)])));
}

export const propertyViews={forecast,distribution,jvterms,collections,compliance,amreport,library};
export function propertyDownload(el,state){
  const kind=['ics','report','abstract','projection','payments'].find(k=>el.dataset[k]);
  if(!kind)return;
  const id=el.dataset[kind],p=portfolio.find(x=>x.id===id),a=assetRecords[id];
  if(kind==='ics')return exportCalendar(p?obligations(p):calendarRows(),state);
  if(!p)return;
  if(kind==='abstract')return download(id+'-agreement.txt','Fictional agreement · '+p.name+'\n\n'+clauses(p,a).map(([t,v],i)=>'§'+(i+1)+' '+t+'\n'+v).join('\n\n'));
  if(kind==='projection')return downloadCsv(id+'-forecast.csv',headers,projection(p,a,state).rows);
  if(kind==='payments')return downloadCsv(id+'-proposal.csv',['Account','Role','Capital','Payment'],split(p,a,state).allocations);
  const doc=new DOMParser().parseFromString(amreport(p,a,state),'text/html');
  download(id+'-report.txt',[...doc.querySelectorAll('h2,p,tr')].map(e=>e.cells?[...e.cells].map(c=>c.textContent).join(' | '):e.textContent).join('\n\n'));
}

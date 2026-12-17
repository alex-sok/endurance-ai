import {assetsStatement} from './real-estate-ledger.js';
import {loanDetail,renewal,tracker,stressPanel} from './real-estate-risk.js';
import { projection, propertyViews } from './real-estate-property.js';
import { portfolio } from './blackwater-portfolio.js';
import { assetRecords } from './blackwater-asset-records.js';
import { action, card, compact, escapeHtml, link, money, number, pct, ratio, stats, sumBy, table, tableFilter, title } from './real-estate-ui.js';

const propertyRecord = p => `<a class="bw-link" href="#asset/${escapeHtml(p.id)}">${escapeHtml(p.name)}</a>`;
const detailSpecs = {
  overview:'Overview',financials:'Financials',forecast:'Cash Flow Forecast',distribution:'Distribution',jvterms:'JV Terms',
  leasing:'Leasing & rent roll',collections:'Collections & AR',operations:'Asset management',compliance:'Compliance',
  debt:'Debt & financing',insurance:'Insurance',equity:'Investor allocations',amreport:'Asset Management Report',library:'Report Library'
};

export function assetRows(records=portfolio) {
  return table(['Property','Market','Units','Occupancy','NOI T12','DSCR'],records.map(p=>[
    propertyRecord(p),escapeHtml(p.market),number(p.units),pct(p.occupancy),money(p.noi),ratio(p.dscr)
  ]));
}

export const portfolioTotal = key => sumBy(portfolio,key);
export const weighted = key => {
  const visible = portfolio.filter(p=>Number.isFinite(p[key]) && p.units>0);
  const units = sumBy(visible,'units');
  return units ? visible.reduce((v,p)=>v+p.units*p[key],0)/units : null;
};

export function assetBook() {
  return title('Asset Book','Search the Blackwater portfolio, compare properties, and open asset-level records.') +
    stats([['Assets',number(portfolio.length)],['Units',number(portfolioTotal('units'))],['Occupancy',pct(weighted('occupancy'))],['Portfolio value',compact(portfolioTotal('valuation'))]]) +
    card('Property records','<a class="bw-link" href="#asset/sablewood/financials">View The Sablewood · 300-unit operating statement ↗</a><div class="bw-toolbar"><label>Property<select id="asset-select">'+portfolio.map(p=>'<option value="'+p.id+'">'+escapeHtml(p.name)+'</option>').join('')+'</select></label>'+Object.entries(detailSpecs).filter(([key])=>['financials','jvterms','compliance','forecast','library'].includes(key)).map(([key,label])=>'<a class="bw-button" data-section="'+key+'" href="#asset/'+portfolio[0].id+'/'+key+'">'+label+'</a>').join('')+'</div>')+
    card('Assets',tableFilter('Search properties or markets','assets') + action('Export asset book','export','assets') +
      `<div data-filter-result="assets">${assetRows()}</div>`);
}

const workRows = (items,id,closed) => items.map(w=>[
  escapeHtml(w.id),escapeHtml(w.unit),escapeHtml(w.cat),number(w.age_days),
  escapeHtml(w.priority),closed.has(id+'/'+w.id) ? 'Closed in demo' : action('Close work order','close-work',id+'/'+w.id)
]);

function assetOverview(p,a) {
  return stats([['Units',number(p.units)],['Occupancy',pct(p.occupancy)],['NOI T12',compact(p.noi)],['Valuation',compact(p.valuation)]]) +
    '<div class="bw-grid">' + card('Investment profile',table(['Entry','Value'],[
      ['Acquired',escapeHtml(a.acquired)],['Vintage',number(a.year)],['Purchase price',money(a.purchase)],
      ['Ownership',pct(a.ownership)],['Current value',money(p.valuation)]])) +
    card('Operating performance',table(['Metric','Value'],[
      ['Collection rate',pct(a.performance.collections)],['Loss to lease',pct(a.performance.ltl_pct)],
      ['In-place rent',money(p.rent)],['Market rent',money(a.performance.rent_market)],
      ['Delinquency',money(a.performance.delinq_total)]])) + '</div>';
}

function operations(p,a,state) {
  return stats([['Sample work orders',a.work.length],['Open turns',a.turns.length],
    ['Inspections completed',number(a.inspections.completed_q)],['Inspections overdue',number(a.inspections.overdue)]]) +
    card('Work orders',table(['Record','Unit','Category','Age (days)','Priority','Action'],workRows(a.work,p.id,state.closedWork))) +
    card('Unit turn board',table(['Unit','Stage','Days in stage'],a.turns.map(t=>[escapeHtml(t.unit),escapeHtml(t.stage),number(t.days_in)])));
}

export function leaseRows(a, q='') {
  const rows=a.leases.filter(l=>[l.unit,l.fp,l.status].some(v=>String(v||'').toLowerCase().includes(q)));
  return table(['Unit','Floor plan','Status','In-place rent','Market rent','Lease end','Balance'],rows.map(l=>[
    escapeHtml(l.unit),escapeHtml(l.fp),escapeHtml(l.status),money(l.rent),money(l.market),escapeHtml(l.lease_end),money(l.balance)
  ]));
}
function leasing(p,a) {
  return card('Rent roll',tableFilter('Search units, floor plans, or status','leases')+
    action('Export rent roll','export','rent:'+p.id)+`<div data-filter-result="leases">${leaseRows(a)}</div>`) +
    card('Floor plan performance',table(['Plan','Units','Sq ft','In-place','Market','Monthly upside'],a.floorplans.map(x=>[escapeHtml(x.code),x.units,x.sqft,money(x.in_place),money(x.market),money((x.market-x.in_place)*x.units)])))+
    card('Lease expirations',table(['Month','Expiring leases'],a.expirations.map(x=>[escapeHtml(x.m),number(x.count)]))) +
    card('Renewals',stats([['Renewed, last 6 months',number(a.renewal.renewed_t6)],['Month to month',number(a.renewal.mtm_t6)],
      ['Vacated',number(a.renewal.vacated_t6)],['Average increase',pct(a.renewal.avg_increase_pct)]]));
}
function financials(p,a,state) {
  const monthly = new Map(a.monthly.map(row=>[row.m,row]));
  return assetsStatement([p],[projection(p,a,state).rows])+card('Monthly NOI and budget variance',action('Export monthly financials','export','fin:'+p.id)+
    table(['Month','Actual EGI','Actual NOI','Budget NOI','NOI variance','Occupancy'],a.budget.map(b=>{
      const m=monthly.get(b.m);
      return [escapeHtml(b.m),money(m?.egi),money(m?.noi),money(b.noi),money(m?.noi-b.noi),pct(m?.occ)];
    }))) +
    card('Cash flow and capex',table(['Month','NOI','Debt service','Capex','Net cash flow'],a.cashFlow.map(x=>[
      escapeHtml(x.m),money(x.noi),money(x.ads),money(x.capex),money(x.net)
    ]))) +
    card('Balance sheet',table(['Account','Balance'],Object.entries(a.balanceSheet).map(([name,value])=>[
      escapeHtml(name.replaceAll('_',' ')),money(value)
    ])));
}
function debt(p,a) {
  return loanDetail(p,a)+card('Loan terms and coverage',table(['Term','Value'],[
    ['Outstanding balance',money(a.debt.balance)],['Original balance',money(a.debt.original_balance)],
    ['Rate',pct(a.debt.rate)],['Rate type',escapeHtml(a.debt.rate_type)],['Maturity',escapeHtml(a.debt.maturity)],
    ['Annual debt service',money(a.debt.ads)],['DSCR',ratio(a.debt.dscr)],['LTV',pct(a.debt.ltv)],['Debt yield',pct(a.debt.debt_yield)],
    ['Prepayment',escapeHtml(a.debt.prepay)],['Assumable',escapeHtml(a.debt.assumable)]
  ])) + card('Refinance exposure',stats([['NOI floor at 1.25×',money(a.debt.ads*1.25)],['NOI cushion',money(p.noi-a.debt.ads*1.25)],['DSCR at −10% NOI',ratio(p.noi*.9/a.debt.ads)],['65% LTV headroom',money(p.valuation*.65-p.balance)]])+link('debt-sizing/'+p.id,'Size replacement loan')) + card('Covenant check','<p>Demo review floor is 1.25× DSCR. Actual agreements can have different measurement periods and triggers.</p>' +
    `<p class="bw-output">${!Number.isFinite(p.dscr)?'Coverage unavailable.':p.dscr>=1.25?'Clears demo review floor.':'Review below demo floor.'}</p>`);
}
function insurance(p,a) {
  return renewal(p,a)+card('Coverage and renewals',table(['Year','Effective','Expiration','Insured value','Premium','Per unit'],a.insurance.map(i=>[
    number(i.year),escapeHtml(i.eff),escapeHtml(i.exp),money(i.tiv),money(i.total),money(i.per_unit)
  ]))) + card('Claims history',table(['Date','Type','Status','Paid amount'],a.claims.map(c=>[
    escapeHtml(c.date),escapeHtml(c.type),escapeHtml(c.status),money(c.paid ?? c.amount)
  ])));
}
function equity(p,a) {
  return stats([['Committed capital',compact(a.equity.total_capital)],['Preferred return',pct(a.equity.pref_rate)],['GP promote',pct(a.equity.gp_promote)],['LP split',pct(a.equity.lp_split)]]) +
    card('Investor capital allocations',table(['Participant','Role','Capital','Equity share'],a.investorLots.map((i,index)=>[
      'Participant '+(index+1),escapeHtml(i.role),money(i.capital),pct(i.equity_pct)
    ]))) +
    card('Distribution history',table(['Period','Date','Total','Preferred','Residual split'],a.distributions.map(d=>[
      escapeHtml(d.period),escapeHtml(d.date),money(d.total),money(d.pref),money(d.splits)
    ])));
}

export function assetDetail(id,section,state) {
  const p = portfolio.find(row=>row.id===id);
  const a = assetRecords[id];
  if (!p || !a) return title('Asset unavailable','This property is outside the sample portfolio.')+link('portfolio','Open Asset Book');
  const current = Object.hasOwn(detailSpecs,section) ? section : 'overview';
  const views = {overview:assetOverview,operations,leasing,financials,debt,insurance,equity,...propertyViews};
  return link('portfolio','← Asset Book') + title(p.name,p.market+' · Property operating record') +
    '<div class="bw-toolbar"><label>Switch property<select id="switch-property">'+portfolio.map(row=>'<option value="'+row.id+'" '+(row.id===id?'selected':'')+'>'+escapeHtml(row.name)+'</option>').join('')+'</select></label></div>' +
    `<nav class="bw-tabs" aria-label="Property sections">${Object.entries(detailSpecs).map(([key,label])=>
    `<a class="bw-button" href="#asset/${escapeHtml(id)}/${key}"${key===current?' aria-current="page"':''}>${label}</a>`).join('')}</nav>` +
    views[current](p,a,state);
}

export function assetManagementReport(state) {
  const review=[...portfolio].filter(p=>Number.isFinite(p.occupancy)).sort((a,b)=>a.occupancy-b.occupancy).slice(0,6);
  const work=Object.values(assetRecords).flatMap(a=>a.work);
  const overdue=Object.values(assetRecords).reduce((n,a)=>n+(a.inspections.overdue||0),0);
  return title('Asset Management Report','Portfolio operating review with property drilldowns and capital priorities.')+
    stats([['Portfolio NOI T12',compact(portfolioTotal('noi'))],['Weighted occupancy',pct(weighted('occupancy'))],
      ['Sample work orders',number(work.length)],['Inspections overdue',number(overdue)]]) +
    assetsStatement(portfolio,portfolio.map(p=>projection(p,assetRecords[p.id],state).rows))+card('Occupancy review',assetRows(review)) +
    card('Capital spending by property',table(['Property','Recorded capex','Recorded net cash flow'],portfolio.map(p=>[
      propertyRecord(p),money(sumBy(assetRecords[p.id].cashFlow,'capex')),money(sumBy(assetRecords[p.id].cashFlow,'net'))
    ])));
}

export function debtSchedule() {
  const rows=portfolio.filter(p=>p.maturity).sort((a,b)=>a.maturity.localeCompare(b.maturity));
  return title('Debt Schedule','Review loan terms, coverage and upcoming maturities by asset.') +
    stats([['Loan balance',compact(portfolioTotal('balance'))],['Assets with loan records',rows.length],
      ['Below 1.25×',rows.filter(p=>Number.isFinite(p.dscr)&&p.dscr<1.25).length],['Next maturity',rows[0]?.maturity || '—']]) +
    stressPanel()+card('Debt and covenants',action('Export debt schedule','export','debt')+table(['Property','Balance','Rate','DSCR','Maturity','Status'],rows.map(p=>[
      link('asset/'+p.id+'/debt',p.name),money(p.balance),pct(assetRecords[p.id].debt.rate),ratio(p.dscr),escapeHtml(p.maturity),
      !Number.isFinite(p.dscr)?'Coverage unavailable':p.dscr<1.25?'Review':'Clears demo floor'
    ])));
}

export function insuranceBook() {
  return title('Insurance','Review the latest policy record per property and flag missing renewal evidence.') +
    tracker()+card('Portfolio renewals',table(['Property','Policy expiration','Insured value','Annual premium','Claims'],portfolio.map(p=>{
      const a=assetRecords[p.id]; const i=[...a.insurance].sort((x,y)=>y.year-x.year)[0];
      return [link('asset/'+p.id+'/insurance',p.name),escapeHtml(i?.exp || 'Unknown'),money(i?.tiv),money(i?.total),number(a.claims.length)];
    })));
}

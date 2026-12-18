import { accountProfile, bridge, concentration, defaultLetter, historicalCash, initLedger, letterTools, performance, reporting } from './real-estate-capital-ledger.js';
import { activityPanel, initPipeline, relationshipTable } from './real-estate-capital-pipeline.js';
export { capitalRaising } from './real-estate-capital-pipeline.js';
import { investors, documents, demoDate } from './real-estate-model.js';
import { action, card, compact, escapeHtml, link, money, ratio, stats, sumBy, table, tableFilter, title } from './real-estate-ui.js';

export const fundTotals = Object.fromEntries(['commitment','paid','distributed','nav'].map(k=>[k,sumBy(investors,k)]));
if (typeof document!=='undefined') {
  initLedger(fundTotals);
  initPipeline();
}
const fundIrrNote = 'Performance multiples use reported ending NAV. They do not represent cash returns or investor-level tax outcomes.';

export function investorRows(search='') {
  return table(['Account','Investor','Commitment','Paid-in','Unfunded','Distributed','NAV','TVPI'],investors.filter(row=>
    (row.id+' '+row.name).toLowerCase().includes(search)).map(row=>[
    link('investor/'+row.id,row.id),escapeHtml(row.name),money(row.commitment),money(row.paid),
    money(row.commitment-row.paid),money(row.distributed),money(row.nav),ratio((row.nav+row.distributed)/row.paid)
  ]));
}

export function investorRelations(section='register') {
  const f = fundTotals;
  const nav=[['register','Investor register'],['performance','Fund performance'],['activity','Capital activity'],['concentration','Concentration']];
  const active=nav.some(([key])=>section===key)?section:'register';
  const header=title('Investor Relations','Review commitments, capital accounts, investor communications and reporting.') +
    stats([['Commitments',compact(f.commitment)],['Paid-in',compact(f.paid)],['Distributions',compact(f.distributed)],['Net asset value',compact(f.nav)]]) +
    '<nav aria-label="Investor views" class="bw-tabs">'+nav.map(([key,label])=>link('investors/'+key,label,key===active)).join('')+'</nav>';
  const pages={
    activity:()=>bridge(f),
    concentration:()=>concentration(f),
    performance:()=>card('Fund performance',table(['Metric','Multiple','Calculation'],[
      ['DPI',ratio(f.distributed/f.paid),'Distributions ÷ paid-in capital'],
      ['RVPI',ratio(f.nav/f.paid),'Net asset value ÷ paid-in capital'],
      ['TVPI',ratio((f.nav+f.distributed)/f.paid),'(NAV + distributions) ÷ paid-in capital']
    ])+`<p class="bw-note">${fundIrrNote}</p>`)+performance(f),
    register:()=>card('Investor register',tableFilter('Search investor or account','investors')+action('Export register','export','investors')+
      `<div data-filter-result="investors">${investorRows()}</div>`) +
    card('Reporting',`<div class="bw-toolbar">${link('fundraising','Capital raising')}${link('letter','Letter builder')}${link('reports','Investor documents')}${link('distributions','Distributions')}${link('capital','Capital calls')}</div>`)
  };
  return header+pages[active]();
}

export function investorDetail(id) {
  const row = investors.find(r=>r.id===id);
  if(!row) return investorRelations();
  return link('investors','← Investor Relations')+title(row.name,row.id+' · Sample capital account') +
    stats([['Commitment',compact(row.commitment)],['Unfunded',compact(row.commitment-row.paid)],['Distributed',compact(row.distributed)],['NAV',compact(row.nav)]]) +
    accountProfile(row,fundTotals)+bridge(row)+card('Capital statement',table(['Account item','Amount'],[
      ['Total funded contributions',money(row.paid)],['Life-to-date distributions',money(row.distributed)],['Ending net asset value',money(row.nav)],
      ['DPI',ratio(row.distributed/row.paid)],['TVPI',ratio((row.distributed+row.nav)/row.paid)]
    ])+action('Download statement','export','investor:'+id)) +
    card('Latest communications',table(['Date','Document','Category'],documents.map(d=>[
      escapeHtml(d.date),action(d.title,'document',d.id),escapeHtml(d.category)
    ])));
}

export function allocate(total,kind) {
  const field = kind==='call'?'commitment':'paid';
  const denominator = kind==='call'?fundTotals.commitment-fundTotals.paid:fundTotals.paid;
  let assigned = 0, cumulative = 0;
  return investors.map((row,index)=>{
    const share = (field==='commitment'?row.commitment-row.paid:row.paid)/denominator;
    cumulative += share;
    const cents = Math.round(total*100*(index===investors.length-1?1:cumulative));
    const amount = (cents-assigned)/100;
    assigned = cents;
    return {row,share,amount};
  });
}

const amountLabel = kind=>kind==='call'?'Capital call':'Distribution';
const precise = n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const capitalOutputs = draft => {
  const call=draft.kind==='call';
  const allocations=allocate(draft.amount,draft.kind);
  return table(['Investor','Allocation basis','Share','Draft amount',call?'Remaining unfunded':'Pro forma DPI'],allocations.map(({row,share,amount})=>[
    link('investor/'+row.id,row.name),money(call?row.commitment-row.paid:row.paid),(share*100).toFixed(2)+'%',precise(amount),
    call?precise(row.commitment-row.paid-amount):ratio((row.distributed+amount)/row.paid)
  ]))+`<p class="bw-note">Standalone scenario · ${precise(allocations.reduce((total,item)=>total+item.amount,0))} allocated across ${allocations.length} accounts. Prior drafts do not affect the reporting ledger.</p>`;
};
export function cashWorkspace(kind,state) {
  const label = amountLabel(kind);
  const selected=state.drafts.filter(draft=>draft.kind===kind);
  const draft=selected.at(-1);
  const open=kind==='call'?fundTotals.commitment-fundTotals.paid:fundTotals.distributed;
  return title(kind==='call'?'Capital Calls':'Distributions',kind==='call'?'Prepare a pro-rata capital call from unfunded commitments.':'Prepare a pro-rata distribution based on funded contributions.')+
    stats([[kind==='call'?'Unfunded commitments':'Historical distributions',compact(open)],
      ['Demo drafts',selected.length],['Awaiting review',selected.filter(d=>d.status==='Draft').length],['Approved',selected.filter(d=>d.status==='Approved').length]]) +
    card('Draft '+label.toLowerCase(),`<form class="bw-toolbar" data-form="capital">
      <input type="hidden" name="kind" value="${kind}"><label>Total amount<input type="number" name="amount" min="1" max="${kind==='call'?open:25000000}" step=".01" required></label>
      <label>Effective date<input type="date" name="date" value="${demoDate}" required></label>
      <label>Purpose<input name="purpose" maxlength="120" required></label><button class="bw-button demo-primary">Calculate allocations</button>
    </form><p class="bw-note">Illustrative allocation. This sample does not apply a fund waterfall or initiate a payment.</p>`) +
    (draft?card('Latest draft · '+draft.id,`<p>${escapeHtml(draft.purpose)} · ${precise(draft.amount)} · ${escapeHtml(draft.status)} · ${escapeHtml(draft.date)}</p>` +
      capitalOutputs(draft)+`<div class="bw-toolbar">${action('Download allocation CSV','export','draft:'+draft.id)}${link('approvals','Open approvals queue')}</div>`):'') +
    card('Draft history',table(['Reference','Date','Purpose','Amount','Status','Allocation'],selected.map(d=>[
      escapeHtml(d.id),escapeHtml(d.date),escapeHtml(d.purpose),precise(d.amount),escapeHtml(d.status),action('CSV','export','draft:'+d.id)
    ])))+historicalCash(kind);
}

export function investorReports() {
  return title('Investor Documents','Preview or download the example quarterly communications and capital-account materials.') +
    reporting()+card('Published sample reports',table(['Document','Category','Date','Action'],documents.map(d=>[
      escapeHtml(d.title),escapeHtml(d.category),escapeHtml(d.date),action('Preview document','document',d.id)
    ])));
}

export function letterBuilder(state) {
  const id=globalThis.location?.hash.split('/')[1];
  const selected=investors.find(r=>r.id===id)||investors.find(r=>r.name===state.letter?.recipient)||investors[0];
  const saved=state.letter?.recipient===selected.name?state.letter:null;
  return title('Letter Builder','Draft an investor communication for internal review.') + link('letter','Quarterly letter library') +
    card('Investor letter',`<form class="bw-toolbar" data-form="letter">
      <label>Recipient<select name="investor">${investors.map(r=>`<option value="${r.id}" ${r===selected?'selected':''}>${escapeHtml(r.name)}</option>`).join('')}</select></label>
      ${letterTools()}<label>Subject<input name="subject" maxlength="90" value="${escapeHtml(saved?.subject||'Quarterly account update')}" required></label>
      <label style="flex-basis:100%">Message<textarea name="body" style="width:100%" rows="9" maxlength="1600" required>${saved?escapeHtml(saved.body):defaultLetter(selected)}</textarea></label>
      <button class="bw-button demo-primary">Save letter draft</button>
    </form>${state.letter?`<p class="bw-output">${escapeHtml(state.letter.subject)} saved for ${escapeHtml(state.letter.recipient)}.</p><p style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(state.letter.body)}</p>${action('Download draft','export','letter')}`:''}`);
}

export function crm(search='') {
  return relationshipTable(search);
}
export function directory() {
  return title('CRM & Directory','Review broker, operating partner, and investor contacts with their next actions.') +
    card('Contacts',link('fundraising','Open relationship pipeline')+tableFilter('Search contacts or organizations','contacts')+`<div data-filter-result="contacts">${crm()}</div>`)+activityPanel();
}

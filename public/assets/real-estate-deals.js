import {dealDefaults,dealCashFlow,cashStatement,scenarios} from './real-estate-cashflow.js';
export {dealDefaults};
import { qualifies } from './chat-scenarios.js';
import { diligence, metrics } from './real-estate-model.js';
import { memos } from './real-estate-memos.js';
import { action, card, compact, escapeHtml, link, money, downloadCsv, pct, ratio, safeCells, stats, table, title } from './real-estate-ui.js';

import {deals as dealInbox,stage,stages,details} from './real-estate-pipeline.js';
export {stage,stages};
const rowsById = new Map(dealInbox.map(d=>[d[0],d]));
export const getDeal = id => rowsById.get(id);
const fallbackMemo = d => ({
  summary:d[9],
  recommendation:qualifies(d)?'Advance to diligence review':'Pass at initial screening',
  sections:[
    {title:'Mandate screen',body:'Broker-provided figures are unverified. The first-pass screen looks for Sun Belt multifamily or industrial, $15M–$35M asking price, 1.25× DSCR or higher, and 88% or higher occupancy.',
      headers:['Metric','Broker package'],rows:[['Asking price',money(d[5]*1000000)],['Coverage',ratio(d[6])],['Occupancy',pct(d[7])],['Source',d[0]+' · '+d[8]]]},
    {title:'What to verify',body:'Tie the T12 to current collections, verify the rent roll, obtain a lender term sheet, and confirm the environmental and physical diligence plan.',headers:[],rows:[]}
  ]
});

export function investmentMemo(id,state) {
  const d = getDeal(id);
  if (!d) return committee(state);
  const memo = memos[id] || fallbackMemo(d);
  const decision = state.votes[id];
  return link('pipeline','← Acquisition Pipeline')+title(d[1],d[2]+' · '+(memos[id]?'Investment committee memorandum':'Initial screening brief')) +
    stats([['Asking price',compact(d[5]*1e6)],['Broker DSCR',ratio(d[6])],['Occupancy',pct(d[7])],['Demo stage',stage(d,state)]]) +
    `<article class="bw-card bw-memo"><h2>Recommendation</h2><p><strong>${escapeHtml(memo.recommendation)}</strong></p><p>${escapeHtml(memo.summary)}</p>
    <div class="bw-toolbar">${link('workbench/'+id,'Open underwriting')}${link('diligence/'+id,'Open diligence')}${action('Download memo','export','memo:'+id)}</div>
    ${memo.requests?`<p class="bw-output">${pct(memo.irr*100)} levered IRR at ask · ${money(memo.bid)} bid limit at 12% · ${diligenceTasks(d,state).filter(t=>t.cost&&!t.received).length} outstanding committee requests</p>`:''}
    ${memo.sections.map(section=>`<section><h2>${escapeHtml(section.title)}</h2><p>${escapeHtml(section.body)}</p>${
      section.headers.length?table(section.headers,section.rows.map(safeCells)):''}</section>`).join('')}
    </article>` + dealCashFlow(d,state)+
    card('Committee decision',`<p class="bw-note">Record a decision for this fictional example. Supporting conditions remain open until diligence is complete.</p>
    <form data-form="vote" class="bw-toolbar"><input type="hidden" name="id" value="${id}"><label>Decision<select name="decision"><option value="Advance">Advance</option><option value="Defer">Defer</option><option value="Pass">Pass</option></select></label>
    <label>Conditions or rationale<input required maxlength="250" name="note"></label><button class="bw-button demo-primary">Record decision</button></form>
    ${decision?`<p class="bw-output">${escapeHtml(decision.decision)} · ${escapeHtml(decision.note)}</p>`:''}`);
}

export function committee(state) {
  const book=Object.values(memos).filter(m=>stage(getDeal(m.id),state)==='Committee'||details[m.id].age<5);
  return title('Investment Committee','Review full underwriting memos, compare the risks, and record fictional committee decisions.') +
    stats([['Full memoranda',Object.keys(memos).length],['Committee queue',book.filter(m=>stage(getDeal(m.id),state)==='Committee').length],['This week’s shortlist',book.filter(m=>details[m.id].age<5).length],['Votes recorded',Object.keys(state.votes).length]])+
    link('pipeline','Browse all opportunities')+
    card('Pricing and risk review',`<p>Compare this week’s qualifying deals and the committee queue at asking price. Each bid limit assumes a 12% levered return and the memo’s financing terms. Open a stressed coverage figure to review its deal-specific shock.</p>`+
      table(['Opportunity','Equity at ask','Levered IRR','12% bid limit','Stress DSCR','Evidence open'],[...book].sort((a,b)=>b.irr-a.irr).map(m=>[
        link('memo/'+m.id,m.name),compact(m.equity),pct(m.irr*100),money(m.bid),
        `<a class="bw-link" href="#memo/${m.id}">${ratio(m.stressedCoverage)}</a><br>${escapeHtml(m.scenario)}`,
        link('diligence/'+m.id,diligenceTasks(getDeal(m.id),state).filter(t=>!t.received).length+' open')
      ]))) +
    card('Committee book',table(['Deal','Market','Recommendation','Decision','Memo'],book.map(({id})=>{
      const memo=memos[id];
      return [escapeHtml(memo.name),escapeHtml(memo.market),escapeHtml(memo.recommendation),
        escapeHtml(state.votes[id]?.decision || 'Pending'),link('memo/'+id,'Read IC memo')];
    }))) + card('Decision history',table(['Deal','Decision','Rationale'],Object.entries(state.votes).map(([id,v])=>[
      escapeHtml(getDeal(id)?.[1]),escapeHtml(v.decision),escapeHtml(v.note)
    ])));
}

export function underwritingResult(input,deal) {
  const [model,downside]=scenarios(input);
  const irr = ({cashFlow,equity})=>{
    if(cashFlow.at(-1)<=0) return '—';
    let low=-.9999, high=1;
    const pv=r=>cashFlow.reduce((sum,v,i)=>sum+v/(1+r)**(i+1),0);
    while(pv(high)>equity) high*=2;
    for(let i=0;i<64;i++) {
      const r=(low+high)/2;
      if(pv(r)>equity) low=r;
      else high=r;
    }
    return pct(high*100);
  };
  const maxLoan=m=>m.service?money(input.noi*(m===downside?.9:1)*m.debt/(1.25*m.service)):'—';
  return stats([['Going-in cap',pct(model.cap*100)],['DSCR',ratio(model.dscr)],['Equity multiple',ratio(model.multiple)],['Initial equity',compact(model.equity)]]) +
    table(['Metric','Base','Downside'],[
      ['Levered IRR',irr(model),irr(downside)],['Debt at closing',money(model.debt),money(downside.debt)],
      ['Loan limit at 1.25× DSCR',maxLoan(model),maxLoan(downside)],
      ['Year-one cash yield',pct(model.cashFlow[0]/model.equity*100),pct(downside.cashFlow[0]/downside.equity*100)],
      ['Annual debt service',money(model.service),money(downside.service)],['Year-one DSCR',ratio(model.dscr),ratio(downside.dscr)],
      ['Year-six NOI for exit',money(model.year5Noi),money(downside.year5Noi)],['Gross exit value',money(model.sale),money(downside.sale)],
      ['Net sale proceeds after debt and costs',money(model.terminal),money(downside.terminal)],
      ['Equity multiple',ratio(model.multiple),ratio(downside.multiple)],...model.cashFlow.map((cf,i)=>['Year '+(i+1)+' equity cash flow',money(cf),money(downside.cashFlow[i])])
    ])+
    cashStatement(deal,input,[model,downside])+
    '<h3>Levered IRR by exit cap and growth</h3><p class="bw-note">Each cell changes only the exit cap and annual NOI growth. A dash indicates no positive final cash flow.</p>'+
    table(['Exit cap / growth',...[-1,0,1].map(delta=>(input.growth+delta).toFixed(2)+'%')],[-.5,0,.5].filter(delta=>input.exitCap+delta>0).map(delta=>[
      (input.exitCap+delta).toFixed(2)+'%',...[-1,0,1].map(g=>irr(metrics(input.noi,input.price,input.ltv/100,input.rate/100,input.years,(input.exitCap+delta)/100,(input.growth+g)/100,input.selling/100)))
    ]));
}
const inputs = [
  ['price','Purchase price',1,10000000000,1],['noi','Year-one NOI',0,1000000000,1],['ltv','LTV (%)',0,95,.1],
  ['rate','Interest (%)',0,20,.01],['years','Amortization years',5,40,1],['exitCap','Exit cap (%)',.5,20,.01],
  ['growth','NOI growth (%)',-25,25,.01],['selling','Selling costs (%)',0,20,.01]
];

export function workbench(id,state) {
  const d=getDeal(id)||dealInbox[0];
  const values = state.models[d[0]] || dealDefaults(d);
  return title('Underwriting Workbench','Test five-year cash flows with amortizing debt before closing costs, capital improvements and reserves. The IC memo uses interest-only debt and includes those costs.') +
    card('Acquisition model',`<div class="bw-toolbar"><label>Opportunity<select data-deal-route="workbench">${dealInbox.map(item=>
      `<option value="${item[0]}"${item[0]===d[0]?' selected':''}>${escapeHtml(item[1])}</option>`).join('')}</select></label>${link('memo/'+d[0],'View memo')}</div>
    <form class="bw-toolbar" data-form="model">
      <input type="hidden" name="id" value="${d[0]}">
      ${inputs.map(([key,label,min,max,step])=>`<label>${label}<input type="number" name="${key}" min="${min}" max="${max}" step="${step}" value="${values[key]}" required></label>`).join('')}
      <button class="bw-button demo-primary">Recalculate</button>
    </form><p class="bw-note">Downside lowers opening NOI by 10%, raises interest by 1 percentage point and increases exit cap by 50 bps.</p>
    <div id="model-result" aria-live="polite">${underwritingResult(values,d)}</div>`);
}

export function diligenceTasks(d,state) {
  const id=d[0];
  const general = diligence.map(([area,task,owner,received],i)=>({
    area,task,owner,due:['Dec 14','Dec 17','Dec 21','Dec 18','Dec 21','Dec 22','Dec 14','Dec 30'][i],
    received:details[id].phase==='Closed' || received && qualifies(d) && (i!==0 || id==='D-241'),cost:null
  }));
  const conditions=(memos[id]?.requests||[]).map(([owner,due,task,cost])=>({area:'IC condition',task,owner,due,cost,received:details[id].phase==='Closed'}));
  return [...general,...conditions].map((t,i)=>({...t,key:id+'/'+i,received:state.checklist[id+'/'+i]??t.received}))
    .sort((a,b)=>a.due.localeCompare(b.due));
}
function evidenceSummary(tasks){
  const open=tasks.filter(t=>!t.received);
  return stats([['Received',(tasks.length-open.length)+' / '+tasks.length],['Open IC items',open.filter(t=>t.cost).length],['Next due',open[0]?.due||'None'],['IC budget',money(tasks.reduce((v,t)=>v+(t.cost||0),0))]]);
}

export function diligenceRoom(id,state) {
  const d=getDeal(id)||dealInbox[0], tasks=diligenceTasks(d,state);
  return title('Diligence Room','Track evidence and committee conditions through closing. Dates reflect the December 2026 review cycle.') +
    card(d[1],`<div class="bw-toolbar"><label>Opportunity<select data-deal-route="diligence">${dealInbox.map(item=>
      `<option value="${item[0]}"${item[0]===d[0]?' selected':''}>${escapeHtml(item[1])}</option>`).join('')}</select></label>
      <label>Pipeline stage<select data-deal-stage="${d[0]}">${stages.map(s=>`<option${stage(d,state)===s?' selected':''}>${s}</option>`).join('')}</select></label>
      ${link('memo/'+d[0],'View memo')}${link('workbench/'+d[0],'Underwrite')}</div>
      <p class="bw-output">${escapeHtml(d[9])}</p>
      <div data-evidence-summary aria-live="polite">${evidenceSummary(tasks)}</div>
      <div class="bw-toolbar"><label>Show<select data-evidence-filter><option>All items</option><option>Outstanding</option><option>Received</option><option>IC conditions</option></select></label>
      ${action('Export requests','evidence-export',d[0])}</div>
      <p class="bw-note">Mark each file received as it arrives. The committee reviews the findings separately before releasing capital.</p>
      <div data-evidence-list="${d[0]}">` +
      table(['Status','Due','Area','Evidence required','Owner','IC budget'],tasks.map(t=>[
        `<label><input type="checkbox" data-diligence="${t.key}"${t.received?' checked':''}> Received</label>`,
        t.due,t.area,escapeHtml(t.task),escapeHtml(t.owner),money(t.cost)
      ]))+'</div>')+dealCashFlow(d,state);
}

if(typeof document!=='undefined') {
  function updateEvidence(exportRows=false) {
    const el=document.querySelector('[data-evidence-list]');
    if(!el) return;
    const id=el.dataset.evidenceList;
    const checklist=Object.fromEntries([...el.querySelectorAll('[data-diligence]')].map(input=>[input.dataset.diligence,input.checked]));
    const tasks=diligenceTasks(getDeal(id),{checklist});
    const filter=document.querySelector('[data-evidence-filter]').value;
    const rows=[...el.querySelectorAll('tbody tr')];
    const visible=tasks.filter((t,i)=>{
      const show=filter==='All items'||(filter==='Outstanding'&&!t.received)||(filter==='Received'&&t.received)||(filter==='IC conditions'&&t.cost);
      rows[i].hidden=!show;
      return show;
    });
    document.querySelector('[data-evidence-summary]').innerHTML=evidenceSummary(tasks);
    if(exportRows) downloadCsv(id+'-requests.csv',['ID','Status','Due','Area','Evidence','Owner','IC budget'],visible.map(t=>[id,t.received?'Received':'Outstanding',t.due+' 2026',t.area,t.task,t.owner,t.cost]));
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-diligence],[data-evidence-filter]')) updateEvidence();
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-evidence-export]')) updateEvidence(true);
  });
}
export function memoText(id) {
  const d=getDeal(id); if (!d) return '';
  const memo=memos[id]||fallbackMemo(d);
  return [d[1],d[2],memo.recommendation,memo.summary,...memo.sections.flatMap(s=>[
    s.title,s.body,s.headers.join(' | '),...s.rows.map(r=>r.join(' | '))
  ])].join('\n\n');
}

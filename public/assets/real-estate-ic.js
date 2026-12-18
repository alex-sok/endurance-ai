import {acquisition} from './real-estate-ledger.js';

import { investmentMemo as screening, diligenceTasks, getDeal, stage } from './real-estate-deals.js';
import { memos } from './real-estate-memos.js';
import { details } from './real-estate-pipeline.js';
import { markets } from './real-estate-model.js';
import { matchingComps } from './real-estate-comps.js';
import { action, compact, escapeHtml as esc, link, money, number, ratio, safeCells, table, download } from './real-estate-ui.js';

const pct=v=>(v*100).toFixed(2)+'%';
const total=a=>a.reduce((s,v)=>s+v,0);
const grid=pairs=>`<div class="ic-grid">${pairs.map(([k,v])=>`<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('')}</div>`;
const section=s=>`<h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>`+table(s.headers,s.rows.map(safeCells));
function waterfall(m){
  let hurdle=m.equity;
  for(const f of m.base.flows)hurdle=hurdle*1.10-f.distribution;
  const promote=.25*Math.max(0,m.base.proceeds-Math.max(0,hurdle));
  const rows=[['Member LP',.90],['Operating partner',.05],['Managing member',.05]].map(([name,w],i)=>{
    const capital=m.equity*w,flows=m.base.flows.map(f=>f.cash*w);
    flows[4]+=(i===2?promote:0)-promote*w;
    let lo=-.99,hi=2;
    for(let j=0;j<60;j++){
      const r=(lo+hi)/2;
      if(total(flows.map((v,y)=>v/(1+r)**(y+1)))>capital)lo=r;else hi=r;
    }
    return [name,money(capital),money(flows[0]),money(total(flows)),pct(lo),ratio(total(flows)/capital)];
  });
  return `<p>Operating cash follows ownership. At exit, distribute up to ${money(Math.max(0,hurdle))} against the 10% compounded hurdle, including capital recovery. Split remaining proceeds 75% pro rata and 25% to the managing member. Estimated promote is ${money(promote)} before taxes and fees.</p>`+table(['Investor','Equity','Y1 cash','Total receipts','IRR','Multiple'],rows);
}
function stress(m){
  const steps=[-.01,-.005,0,.005,.01];
  return '<h3>Levered IRR at ask</h3><p>Columns vary annual NOI growth. Rows vary the exit cap. Green meets the 12% hurdle. The outline marks the base case.</p>'+table(['Exit / growth',...steps.map(b=>pct(m.growth+b))],steps.map(d=>[pct(m.exit+d),...steps.map(b=>{
    const {irr}=m.forecast(m.growth+b,m.exit+d);
    return `<span class="ic-case ${irr>=.12?'ic-pass':''} ${!b&&!d?'ic-base':''}">${pct(irr)}</span>`;
  })]));
}

export function investmentMemo(id,state){
  const m=memos[id];
  if(!m?.input)return screening(id,state);
  const {name,market,type,occupancy,ask,noi,input,base,sections,equity}=m;
  const deal=getDeal(id),meta=details[id]||{},vote=state.votes[id];
  const tasks=diligenceTasks(deal,state),open=tasks.filter(t=>!t.received);
  const sales=matchingComps('sale-comps',market,type).slice(0,6),leases=matchingComps('lease-comps',market,type).slice(0,6);
  const mf=type==='Multifamily',unit=mf?'unit':'sf';
  const avg=sales.length?total(sales.map(c=>c.price/c.size))/sales.length:0;
  const caps=sales.length?total(sales.map(c=>c.cap))/sales.length/100:0;
  const msa=markets.find(r=>r[0]===market&&r[1]===type);
  const route=encodeURIComponent(market)+'/'+encodeURIComponent(type);
  const bid=Math.floor(Math.min(m.bid,ask)/10000)*10000;
  const key=[...market].reduce((n,c)=>n+c.charCodeAt(0),0);
  const ratings=[
    ['Market depth',10,msa?.[2]==='High conviction'?5:3,msa?.[2]||'Supply diligence required'],
    ['Basis',15,ask/input.count<=avg?4:2,money(ask/input.count)+' per '+unit],
    ['Occupancy',10,occupancy>=95?5:occupancy>=92?4:3,occupancy+'% occupied'],
    ['Coverage',15,m.dscr>=1.4?5:m.dscr>=1.32?4:3,ratio(m.dscr)+' at entry'],
    ['Downside',15,m.stressedCoverage>=1.25?4:m.stressedCoverage>=1.1?2:1,ratio(m.stressedCoverage)+' under stress'],
    ['Returns',20,m.irr>=.15?5:m.irr>=.12?4:m.irr>=.09?3:2,pct(m.irr)+' before promote'],
    ['Execution',10,input.capex/ask<.02?4:3,pct(input.capex/ask)+' in initial works'],
    ['Evidence',5,!open.length?5:open.length<=3?3:1,open.length+' items open']
  ];
  const score=(total(ratings.map(r=>r[1]*r[2]))/100).toFixed(2);
  const cover=`<header class="ic-cover">
    <div class="ic-eyebrow">Investment committee memorandum <span>${id} · ${esc(stage(deal,state))}</span></div>
    <h1>${esc(name)}</h1>
    <p>${esc(market)} &nbsp; / &nbsp; ${type} &nbsp; / &nbsp; ${m.size} &nbsp; / &nbsp; ${m.asOf}</p>
    ${grid([['Asking price',compact(ask)],['Equity check',compact(equity)],['Levered IRR',pct(m.irr)],['IC score',score+' / 5']])}
    <div class="ic-rec"><small>Recommendation</small><strong>${esc(m.recommendation)}</strong><p>${esc(m.summary)}</p></div>
    <small>${esc(meta.owner)} · ${esc(meta.source)} · ${esc(meta.broker)} · Fictional review</small>
  </header>`;
  const chapters=[
    ['Transaction snapshot',grid([['Vintage',meta.vintage],['Price / '+unit,money(ask/input.count)],['Occupancy',occupancy+'%'],['Going-in cap',pct(noi/ask)],['Senior loan',compact(.6*ask)],['Debt yield',pct(noi/(ask*.6))],['Year 1 cash yield',pct(base.flows[0].distribution/equity)],['Equity multiple',ratio(m.multiple)]])+
      `<p>${esc(deal[9])} ${open.filter(t=>t.cost).length} outstanding committee requests. Third-party budget of ${money(m.budget)}.</p>`],
    ['Investment thesis',`<p>${m.irr>=.12?'The asking price clears the gross return hurdle. Protect the margin by validating the operating statement.':'Reprice to '+money(bid)+' or lower before proceeding. The requested price misses the 12% gross return hurdle.'} ${esc(input.risk)}</p>`+section(sections[0])],
    ['Market & submarket',`<p>${esc(msa?.[3]||'Verify competing deliveries and local leasing velocity before underwriting rent growth.')} The research desk assigns this market a ${msa?.[2]?.toLowerCase()||'provisional'} outlook.</p>`+
      grid([['Employment growth',pct((key%25+6)/1000)],['Completions / stock',pct((key%50+15)/1000)],['Market vacancy',pct((key%46+40)/1000)],['Annual rent growth',pct((key%34+7)/1000)]])+
      `<p>Illustrative MSA estimates for 2026. ${mf?'A household needs '+money(input.revenue[0][1]/input.count/.30)+' annually to hold scheduled rent to 30% of gross income. Confirm applicant income and renewal collections.':'Review truck access, loading capacity, competing deliveries and power availability with the leasing team.'}</p>`],
    ['Property & business plan',`<p>${esc(input.rent)}</p><p>${esc(input.work)}</p>`+
      table(['Period','Milestone','Control'],[
        ['First 30 days','Validate physical scope and bids','Limit spending to '+money(input.capex)],
        ['Days 31–90',mf?'Inspect turns and launch renewals':'Secure tenant commitments','Track weekly collections'],
        ['Months 4–12','Reconcile actual NOI to '+money(noi),'Report monthly variance and reserves'],
        ['Years 2–5','Target year-five NOI of '+money(base.flows[4].income),'Test exit liquidity at '+pct(m.exit)]
      ])],
    ['Underwriting & returns',section(sections[2])+section(sections[3])+
      `<h3>Five-year NOI trajectory</h3><div class="ic-growth">${base.flows.map(({income},i)=>`<div>Y${i+1}<span><i style="width:${100*income/base.flows[4].income}%"></i></span>${money(income)}</div>`).join('')}</div>`+
      acquisition(name,input,[{label:'IC',nois:base.flows.map(f=>f.income),service:ask*.0375,capital:input.reserve,exit:base.proceeds}])+section(sections[5])+section(sections[6])+stress(m)],
    ['Capital structure & waterfall',waterfall(m)],
    ['Risk & mitigants',section(sections[4])+
      table(['Risk','Test','Mitigant'],[
        ['Exit liquidity','50 bp wider exit and 1 point lower growth yield '+pct(m.forecast(m.growth-.01,m.exit+.005).irr)+' IRR','Reduce basis or seek a longer loan term'],
        ['Debt service','Annual NOI cushion of '+money(noi-ask*.0375*1.25),'Require refreshed lender sizing'],
        ['Execution','10% overrun costs '+money(input.capex*.10),'Obtain fixed bids and negotiate credits'],
        ['Sponsor','Key-person interruption','Secure replacement and approval rights']
      ])],
    ['Operating partner',`<p>${mf?'Palisade Residential':'Switchyard Industrial'} would operate the property and invest ${money(.05*equity)} alongside the sponsor. The mandate covers ${mf?'resident retention, unit turns and collections':'tenant retention, capital works and expense recoveries'}.</p>`+
      grid([['Managed portfolio',mf?'14,820 homes':'21.4M sf'],['Comparable exits',mf?14:19],['Realized multiple',mf?'1.62×':'1.74×'],['Status','References due']])+
      '<p>Obtain audited realization schedules, interview two prior partners and confirm team availability. Reserve debt, capital plans, related-party contracts and sales for member consent.</p>'],
    ['Comparable sales & leases',`<p>Most recent ${type.toLowerCase()} evidence in ${esc(market)}. ${sales.length?'Average sale basis is '+money(avg)+' per '+unit+' at a mean cap of '+pct(caps)+'. The entry cap is '+Math.round(Math.abs(noi/ask-caps)*10000)+' bp '+(noi/ask>=caps?'above':'below')+' the mean.':''}</p>`+
      table(['Sale','Date','Size','Price','Per '+unit,'Cap'],sales.map(r=>[esc(r.name),r.date,number(r.size),money(r.price),money(r.price/r.size),r.cap.toFixed(2)+'%']))+
      `<h3>Executed leases</h3>`+
      table(['Lease','Date','Area',mf?'Bedrooms':'Basis','Effective rent'],leases.map(r=>[esc(r.name),r.date,number(r.size)+' sf',mf?esc(r.beds):'Annual / sf',mf?money(r.price):'$'+r.price.toFixed(2)]))+
      `<div class="bw-toolbar">${link('sale-comps/'+route,'Map sale comps')}${link('lease-comps/'+route,'Map lease comps')}</div>`],
    ['IC scoring matrix',`<p>Weighted score of <strong>${score} / 5</strong>. Ratings combine the asking-price underwriting with the evidence on file.</p>`+
      table(['Dimension','Weight','Rating','Points','Basis'],ratings.map(([k,w,s,e])=>[k,w+'%',s+' / 5',(w*s/100).toFixed(2),e]))],
    ['LOI & diligence',section(sections[1])+
      `<h3>Indicative offer terms</h3><p>Cap the offer at ${money(bid)}, rounded down to the nearest $10,000. Deposit ${money(bid*.01)} into refundable escrow. Allow 30 days from receipt of records for inspection and 15 days thereafter for closing. Require financing at 60% LTV, acceptable title and a final vote before funds become nonrefundable.</p>`+
      table(['Due','Evidence','Owner','Budget','Status'],tasks.map(t=>[esc(t.due),esc(t.task),esc(t.owner),money(t.cost),t.received?'Received':'Open']))],
    ['Committee decision',`<p>All counterparties, documents, estimates and operating histories are fictional. The illustration uses year-six NOI at sale and 2% selling costs. The separate workbench tests amortizing debt. No offer or capital commitment is issued.</p>
      <form data-form="vote" class="bw-toolbar"><input type="hidden" name="id" value="${id}"><label>Decision<select name="decision">${['Advance','Defer','Pass'].map(v=>`<option${vote?.decision===v?' selected':''}>${v}</option>`).join('')}</select></label><label>Conditions or rationale<input required maxlength="250" name="note" value="${esc(vote?.note)}"></label><button class="bw-button demo-primary">Record decision</button></form>
      <p>${vote?esc(vote.decision)+' · '+esc(vote.note):'Awaiting committee review'}</p>`]
  ];
  return `<div class="bw-toolbar">${link('pipeline','← Acquisition Pipeline')}${link('committee','Committee book')}${action('Print / Save PDF','ic-print',id)}${action('Download memo','ic-save',id)}</div><article class="ic-book">${cover}<div class="bw-toolbar ic-controls"><label>Jump to section<select data-ic-nav><option value="">Select a section</option>${chapters.map(([label],i)=>`<option value="${i}">${i+1} · ${label}</option>`).join('')}</select></label>${link('workbench/'+id,'Open underwriting')}${link('diligence/'+id,'Open diligence')}${action('Record vote','ic-go','11',true)}</div>`+
    chapters.map(([label,body],i)=>`<section tabindex="-1" class="ic-section" data-ic-chapter="${i}"><h2><span>${String(i+1).padStart(2,'0')}</span>${label}</h2>${body}</section>`).join('')+'</article>';
}
if(typeof document!=='undefined'){
  const go=i=>{
    const el=document.querySelector('[data-ic-chapter="'+i+'"]');
    el?.focus({preventScroll:true});el?.scrollIntoView();
  };
  document.addEventListener('change',e=>{if(e.target.matches('[data-ic-nav]')&&e.target.value){go(e.target.value);e.target.value='';}});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ic-go]'))go('11');
    if(e.target.closest('[data-ic-print]'))window.print();
    const btn=e.target.closest('[data-ic-save]');
    if(!btn)return;
    const doc=document.querySelector('.ic-book').cloneNode(true);
    doc.querySelectorAll('.bw-toolbar').forEach(el=>el.remove());
    download(btn.dataset.icSave+'-IC-memo.html','<!doctype html><meta charset="utf-8"><title>Investment committee memorandum</title><style>body{font:15px/1.55 system-ui;margin:5% auto;max-width:960px;padding:16px;color:#20201e}section{margin:2em 0;border-top:2px solid #20201e}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:6px;text-align:left}small,h2 span{margin-right:12px}strong{display:inline-block}h2,h3{break-after:avoid}tr{break-inside:avoid}.bw-table{overflow:auto}</style>'+doc.outerHTML,'text/html');
  });
}

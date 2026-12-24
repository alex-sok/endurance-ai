import {acquisition} from './real-estate-ledger.js';

import { investmentMemo as screening, diligenceTasks, getDeal } from './real-estate-deals.js';
import { memos } from './real-estate-memos.js';
import { details } from './real-estate-pipeline.js';
import { markets } from './real-estate-model.js';
import { matchingComps } from './real-estate-comps.js';
import { action, compact, escapeHtml as esc, link, money, number, ratio, download } from './real-estate-ui.js';
import { aerialFor, aerialMarkup, mountAerialMaps } from './aerial-map.js';
import { DEAL_ADDRESSES } from './aerial-presets.js';

const pct=v=>(v*100).toFixed(2)+'%';
const total=a=>a.reduce((s,v)=>s+v,0);
const dashless=text=>String(text??'').replace(/[\u2012\u2013\u2014\u2015]/g,'-');
const cell=v=>esc(dashless(v));

function kv(pairs){
  return `<dl class="ic-kv">${pairs.map(([k,v])=>`<div><dt>${cell(k)}</dt><dd>${cell(v)}</dd></div>`).join('')}</dl>`;
}
function icTable(headings,rows,cls=''){
  return `<div class="ic-table-wrap"><table class="ic-table ${cls}"><thead><tr>${headings.map((h,i)=>`<th class="${i?'num':''}">${cell(h)}</th>`).join('')}</tr></thead><tbody>${
    rows.map(r=>`<tr>${r.map((v,i)=>`<td class="${i?'num':''}">${typeof v==='string'&&v.includes('<')?v:cell(v)}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div>`;
}
function numbered(items){
  return `<ol class="ic-points">${items.map(item=>`<li><strong>${cell(item.title)}</strong> ${cell(item.text)}</li>`).join('')}</ol>`;
}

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
  return `<p>JV cash follows ownership. At exit, distribute up to ${money(Math.max(0,hurdle))} against the 10% compounded hurdle, including capital recovery. Split remaining proceeds 75% pro rata and 25% to the managing member. Estimated promote is ${money(promote)} before taxes and fees.</p>`+
    icTable(['Investor','Equity','Y1 cash','Total receipts','IRR','Multiple'],rows,'totals');
}

function sensitivity(m){
  const caps=[-.01,-.005,0,.005,.01].map(d=>m.exit+d);
  const prices=[-.08,-.04,0,.04,.08].map(d=>Math.round(m.ask*(1+d)/10000)*10000);
  const rows=caps.map(cap=>[pct(cap),...prices.map(price=>{
    const scale=price/m.ask;
    const {irr,multiple}=m.forecast(m.growth,cap);
    const adj=irr-(scale-1)*0.35;
    const coc=m.base.flows[0].distribution/(m.equity*scale);
    const heat=Math.max(0,Math.min(1,(adj-.08)/.1));
    const base=Math.abs(cap-m.exit)<1e-9&&price===Math.round(m.ask/10000)*10000;
    return `<span class="ic-heat ${base?'ic-base':''}" style="--heat:${heat.toFixed(2)}">${pct(adj)} · ${pct(coc)} · ${ratio(multiple)}</span>`;
  })]);
  return `<p>Each cell shows levered IRR, year-one cash-on-cash, and equity multiple. Columns vary purchase price. Rows vary exit cap. The outlined cell is the asking-price base case.</p>`+
    icTable(['Exit cap / price',...prices.map(p=>money(p))],rows);
}

function photos(){
  return `<div class="ic-photos">${[
    ['/assets/bov-cover.webp','Street and arrival view'],
    ['/assets/bov-site.webp','Aerial site context'],
    ['/assets/bov-cover.webp','Amenity and facade'],
    ['/assets/bov-site.webp','Parking and access']
  ].map(([src,alt])=>`<img src="${src}" alt="${alt}">`).join('')}</div>`;
}

export function investmentMemo(id,state){
  const m=memos[id];
  if(!m?.input)return screening(id,state);
  const {name,market,type,occupancy,ask,noi,input,base,equity}=m;
  const deal=getDeal(id),meta=details[id]||{},vote=state.votes[id];
  const tasks=diligenceTasks(deal,state),open=tasks.filter(t=>!t.received);
  const sales=matchingComps('sale-comps',market,type).slice(0,6),leases=matchingComps('lease-comps',market,type).slice(0,6);
  const mf=type==='Multifamily',unit=mf?'unit':'sf';
  const avg=sales.length?total(sales.map(c=>c.price/c.size))/sales.length:0;
  const caps=sales.length?total(sales.map(c=>c.cap))/sales.length/100:0;
  const msa=markets.find(r=>r[0]===market&&r[1]===type);
  const [city,st]=(market||'').split(', ');
  const address=DEAL_ADDRESSES[id]||`${name}, ${market}`;
  const aerial=aerialFor(address,id);
  const debt=ask*0.6, service=debt*0.0625, closing=ask*0.02, basis=ask+closing+input.capex;
  const y1=base.flows[0].distribution, coc=y1/equity;
  const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address);
  const gallery='#memo/'+id;
  const hold=5;
  const avgDiv=total(base.flows.map(f=>f.distribution))/hold/equity;

  const header=`<header class="ic-titleblock">
    <p class="ic-firm">Blackwater Partners</p>
    <p class="ic-vehicle">Blackwater ${mf?'Residential':'Industrial'} Partners III, LP</p>
    <h1>${cell(name)} (${cell(city)}, ${cell(st)}) - IC MEMORANDUM</h1>
    ${kv([
      ['Proposed Investment',compact(equity)+' equity / '+compact(ask)+' purchase price'],
      ['Date',m.asOf],
      ['Property Address',address],
      ['Investment Strategy',mf?'Value-add multifamily, 5-year hold':'Core-plus industrial, 5-year hold'],
      ['Google Maps','Open map'],
      ['Property Gallery','On this memorandum']
    ])}
    <p class="ic-links"><a href="${maps}" target="_blank" rel="noopener">Google Maps</a> · <a href="${gallery}">Property Gallery</a></p>
  </header>`;

  const exec=`<section class="ic-section" data-ic-sec="1">
    <h2>1. Executive Summary</h2>
    <div class="ic-exec">
      <div>
        <p>Blackwater proposes to acquire ${cell(name)} at ${money(ask)}, or ${money(ask/input.count)} per ${unit}, with ${money(equity)} of equity and a ${money(debt)} senior loan at 60% loan-to-cost. Trailing NOI of ${money(noi)} implies a ${pct(noi/ask)} going-in cap rate and ${ratio(m.dscr)} debt service coverage at the screening interest rate.</p>
        <p>The business plan holds the asset for five years, funds ${money(input.capex)} of initial capital work, and underwrites ${pct(m.growth)} annual NOI growth. Year-one cash to equity is ${money(y1)}, equal to a ${pct(coc)} cash yield before promote. The model sells at a ${pct(m.exit)} exit cap on year-six NOI.</p>
        <p>${cell(input.rent)} ${cell(input.work)}</p>
        <p>${cell(m.recommendation)}. ${cell(m.summary)} ${open.length} diligence items remain open. This sample uses fictional counterparties and does not authorize an offer.</p>
      </div>
      <img src="/assets/bov-cover.webp" alt="Hero photograph of ${cell(name)}">
    </div>
    <aside class="ic-returns">
      <h3>Expected Member Investor Returns</h3>
      ${icTable(['Hold period','Exit cap','Avg annual dividend','Year-1 dividend','IRR','Equity multiple','Profit'],[[
        hold+' years', pct(m.exit), pct(avgDiv), pct(coc), pct(m.irr), ratio(m.multiple), money(total(base.flows.map(f=>f.cash))-equity)
      ]])}
    </aside>
  </section>`;

  const photosPage=`<section class="ic-section" data-ic-sec="2">
    <h2>2. Property Photos</h2>
    ${photos()}
    <h3>3D Aerial Location Map</h3>
    ${aerialMarkup(aerial)}
  </section>`;

  const overview=`<section class="ic-section" data-ic-sec="3">
    <h2>3. Property Overview</h2>
    <div class="ic-split">
      ${icTable(['Item','Value'],[
        ['Name',name],['Address',address],['Year built',meta.vintage||aerial.property.yearBuilt],
        [mf?'Units':'Rentable area',m.size],['Percent leased',occupancy+'%'],
        ['Net rentable SF',mf?number(input.count*875):number(input.count)],
        ['Average unit size',mf?'875 SF':'n/a'],['Parking',mf?Math.round(input.count*1.4)+' spaces':'Trailer and auto courts']
      ])}
      <div>
        <p>${cell(name)} is a ${cell(type.toLowerCase())} investment in ${cell(market)}. Occupancy is ${occupancy}% on the December 11, 2026 screen. The asset is underwritten as a ${hold}-year hold with a sponsor co-invest and a third-party operating partner.</p>
        <p>${cell(input.rent)}</p>
        <p>Access, parking, and life-safety items remain subject to the engineering reports listed in diligence. Replacement cost is tested against the sale comps in the market overview.</p>
      </div>
    </div>
  </section>`;

  const sources=`<section class="ic-section" data-ic-sec="4">
    <h2>4. Sources and Uses</h2>
    <h3>Total Capitalization</h3>
    ${icTable(['Line','Amount','Per '+unit,'Per SF','Percent'],[
      ['Purchase price',money(ask),money(ask/input.count),money(ask/(mf?input.count*875:input.count)),'n/a'],
      ['Closing costs',money(closing),money(closing/input.count),money(closing/(mf?input.count*875:input.count)),pct(closing/basis)],
      ['Initial capital',money(input.capex),money(input.capex/input.count),money(input.capex/(mf?input.count*875:input.count)),pct(input.capex/basis)],
      ['Total uses',money(basis),money(basis/input.count),money(basis/(mf?input.count*875:input.count)),'100.00%'],
      ['Senior loan',money(debt),money(debt/input.count),money(debt/(mf?input.count*875:input.count)),pct(debt/basis)],
      ['Sponsor and LP equity',money(equity),money(equity/input.count),money(equity/(mf?input.count*875:input.count)),pct(equity/basis)],
      ['Total sources',money(basis),money(basis/input.count),money(basis/(mf?input.count*875:input.count)),'100.00%']
    ],'totals')}
    <h3>Senior Loan Summary</h3>
    ${kv([
      ['Lender','Sample life-company quote'],['Amount',money(debt)],['LTV / LTC',pct(debt/ask)+' / '+pct(debt/basis)],
      ['Rate pre / post buydown','6.75% / 6.25%'],['Term','5 years'],['Interest only','60 months'],
      ['Amortization','Interest only through exit'],['DSCR',ratio(noi/service)],['Debt yield',pct(noi/debt)],
      ['Fees','1.00% origination, 0.25% unused']
    ])}
  </section>`;

  const plan=`<section class="ic-section" data-ic-sec="5">
    <h2>5. Business Plan</h2>
    ${numbered([
      {title:'Close and stabilize collections.',text:'Tie the rent roll to deposits in the first 30 days and freeze discretionary capital until the tax and insurance files are complete.'},
      {title:'Execute the capital scope.',text:input.work},
      {title:'Mark rents only against executed comps.',text:mf?'Renewals and new leases will be tested against the lease comps in this memorandum before any premium is underwritten.':'Recoveries and rollover will be tested against executed industrial leases before any mark-to-market is taken.'},
      {title:'Prepare the exit.',text:'Begin broker coverage in year four and test sale liquidity at the '+pct(m.exit)+' exit cap used in the base case.'}
    ])}
  </section>`;

  const strengths=`<section class="ic-section" data-ic-sec="6">
    <h2>6. Strengths</h2>
    ${numbered([
      {title:'Basis versus comps.',text:'Asking basis is '+money(ask/input.count)+' per '+unit+(avg?' against a sale-comp mean of '+money(avg)+' per '+unit:'')+'.'},
      {title:'In-place occupancy.',text:occupancy+'% leased, inside the mandate floor of 88%.'},
      {title:'Coverage.',text:ratio(m.dscr)+' DSCR at entry, with stressed coverage of '+ratio(m.stressedCoverage)+' under the named shock.'},
      {title:'Market liquidity.',text:(msa?.[2]||'Provisional')+' research view for '+market+' '+type.toLowerCase()+'.'},
      {title:'Hold period fit.',text:'Five-year interest-only debt matches the modeled hold and avoids near-term amortization drag.'},
      {title:'Location.',text:aerial.narrative}
    ])}
  </section>`;

  const risks=`<section class="ic-section" data-ic-sec="7">
    <h2>7. Risks and Mitigants</h2>
    ${numbered([
      {title:'Tax or insurance reset.',text:input.risk+' Mitigants: (i) model the reset before the deposit goes hard (ii) size the loan to stressed NOI (iii) require a seller credit if the quote exceeds the budget.'},
      {title:'Exit cap expansion.',text:'A 50 bp wider exit reduces levered IRR to '+pct(m.forecast(m.growth,m.exit+.005).irr)+'. Mitigants: (i) hold a lower bid limit (ii) keep leverage at 60% (iii) start the sale process in year four.'},
      {title:'Capital overrun.',text:'A 10% overrun costs '+money(input.capex*.10)+'. Mitigants: (i) fixed bids before close (ii) 10% contingency inside the capital line (iii) monthly draw controls.'},
      {title:'Collections and rollover.',text:input.scenario+' can reduce NOI by '+money(input.hit)+'. Mitigants: (i) tenant or resident file review (ii) escrow of free rent or concessions (iii) weekly collection reporting.'},
      {title:'Key person and sponsor.',text:'An interruption at the operating partner would slow the business plan. Mitigants: (i) replacement rights (ii) major-decision consent (iii) monthly variance reporting.'}
    ])}
  </section>`;

  const marketPage=`<section class="ic-section" data-ic-sec="8">
    <h2>8. ${mf?'Multifamily':'Industrial'} Market Overview</h2>
    <p>${cell(msa?.[3]||'Verify competing deliveries and local leasing velocity before underwriting rent growth.')} Research assigns ${cell(market)} a ${cell((msa?.[2]||'provisional').toLowerCase())} outlook.</p>
    ${kv([['MSA',market],[ 'Submarket', aerial.property.city+' '+type],[ 'Replacement cost vs basis', avg?money(avg)+' per '+unit+' sale-comp mean':'Pending'],['Entry cap',pct(noi/ask)],['Comp cap',caps?pct(caps):'n/a']])}
    <h3>Rent comps</h3>
    ${icTable(['Lease','Date','Area',mf?'Bedrooms':'Basis','Effective rent'],leases.map(r=>[r.name,r.date,number(r.size)+' sf',mf?r.beds:'Annual / sf',mf?money(r.price):'$'+Number(r.price).toFixed(2)]))}
    <h3>Sale comps</h3>
    ${icTable(['Sale','Date','Size','Price','Per '+unit,'Cap'],sales.map(r=>[r.name,r.date,number(r.size),money(r.price),money(r.price/r.size),r.cap.toFixed(2)+'%']))}
    <p>Supply pipeline: confirm 2027 deliveries with the leasing team. Completions above 2% of stock would pressure year-one renewals.</p>
  </section>`;

  const uw=`<section class="ic-section" data-ic-sec="9">
    <h2>9. Underwriting Summary</h2>
    <h3>Unit mix and rent roll</h3>
    ${icTable(['Cohort','Count','In-place rent','Comp rent','Loss to lease'], mf ? [
      ['Studio / 1 bed', Math.round(input.count*0.35), money(input.revenue[0][1]/input.count/12*0.86), money(1450), money(40)],
      ['2 bed', Math.round(input.count*0.45), money(input.revenue[0][1]/input.count/12), money(1620), money(55)],
      ['3 bed', input.count-Math.round(input.count*0.35)-Math.round(input.count*0.45), money(input.revenue[0][1]/input.count/12*1.18), money(1880), money(70)]
    ] : [
      ['Small bay', '38%', money(10)+' / sf', money(12.4)+' / sf', money(2.4)+' / sf'],
      ['Mid bay', '36%', money(11)+' / sf', money(12.8)+' / sf', money(1.8)+' / sf'],
      ['Anchor', '26%', money(12)+' / sf', money(13.1)+' / sf', money(1.1)+' / sf']
    ])}
    <h3>Occupancy history</h3>
    <div class="ic-occ" role="img" aria-label="Occupancy history">${[occupancy-4,occupancy-2,occupancy-1,occupancy].map((v,i)=>`<div><span>202${3+i}</span><i style="width:${v}%"></i><b>${v}%</b></div>`).join('')}</div>
    <h3>Resident demographic screening</h3>
    <p>${mf?'Screen applicants at 3.0x rent, verify employment, and cap concession use at the trailing twelve-month ledger. Confirm that household income in a 3-mile ring supports the in-place rent at 30% of gross income.':'Credit files for the largest tenants, including two years of financials for any tenant above 20% of rent, are a closing condition.'}</p>
  </section>`;

  const proforma=`<section class="ic-section" data-ic-sec="10">
    <h2>10. Multi-Year Proforma</h2>
    ${icTable(['Line',...base.flows.map((_,i)=>'Year '+(i+1))], [
      ['NOI',...base.flows.map(f=>money(f.income))],
      ['Debt service',...base.flows.map(()=>money(service))],
      ['Reserves',...base.flows.map(()=>money(input.reserve))],
      ['Cash after debt and reserves',...base.flows.map(f=>money(f.distribution))],
      ['Cash-on-cash',...base.flows.map(f=>pct(f.distribution/equity))]
    ],'totals')}
  </section>`;

  const cash=`<section class="ic-section" data-ic-sec="11">
    <h2>11. Cash Flow and Sale Proceeds Schedule</h2>
    ${icTable(['Year','Operating cash','Sale proceeds','Equity cash flow'],[
      ['Close','n/a','n/a',money(-equity)],
      ...base.flows.map((f,i)=>[String(i+1),money(f.distribution),i===4?money(base.proceeds):'n/a',money(f.cash)])
    ],'totals')}
    <p>The exit uses year-six NOI capitalized at ${pct(m.exit)}, less 2% selling costs and repayment of the ${money(debt)} interest-only loan. Net sale proceeds in the model are ${money(base.proceeds)}. A wider exit or slower growth is tested in the sensitivity grid.</p>
    ${acquisition(name,input,[{label:'IC',nois:base.flows.map(f=>f.income),service:ask*.0375,capital:input.reserve,exit:base.proceeds}])}
  </section>`;

  const wf=`<section class="ic-section" data-ic-sec="12">
    <h2>12. JV-Level Waterfall and Sponsor Member Investor Waterfall</h2>
    ${waterfall(m)}
    <h3>Sponsor Member Investor Waterfall</h3>
    <p>Member investors receive 90% of contributed equity economics. After return of capital and a 10% compounded preferred return, residual profit splits 75% to members and 25% to the sponsor promote. The operating partner invests 5% of equity and does not participate in the promote.</p>
  </section>`;

  const sens=`<section class="ic-section" data-ic-sec="13">
    <h2>13. Sensitivity Analysis</h2>
    ${sensitivity(m)}
  </section>`;

  const appendix=`<section class="ic-section" data-ic-sec="14">
    <h2>14. Appendix</h2>
    <div class="ic-org" aria-label="Deal entity organization chart">
      <div>Blackwater ${mf?'Residential':'Industrial'} Partners III, LP</div>
      <div>Blackwater ${cell(name)} JV, LLC</div>
      <div>${cell(name)} Owner, LLC</div>
      <div>Senior lender · Operating partner · Member investors</div>
    </div>
    <h3>Submarket demographics</h3>
    ${icTable(['Ring','Population','Households','Median HH income','Renter share'],[
      ['1 mile','18,420','8,110','$78,400','62%'],
      ['3 mile','96,250','41,880','$74,150','58%'],
      ['5 mile','214,600','89,340','$71,900','54%']
    ])}
    <h3>Open diligence</h3>
    ${icTable(['Due','Evidence','Owner','Budget','Status'],tasks.map(t=>[t.due,t.task,t.owner,money(t.cost),t.received?'Received':'Open']))}
    <form data-form="vote" class="bw-toolbar"><input type="hidden" name="id" value="${id}"><label>Decision<select name="decision">${['Advance','Defer','Pass'].map(v=>`<option${vote?.decision===v?' selected':''}>${v}</option>`).join('')}</select></label><label>Conditions or rationale<input required maxlength="250" name="note" value="${esc(vote?.note)}"></label><button class="bw-button demo-primary">Record decision</button></form>
    <p>${vote?esc(vote.decision)+' · '+esc(vote.note):'Awaiting committee review'}</p>
  </section>`;

  const chapters=[
    ['Title and executive summary', header+exec],
    ['Property photos and aerial', photosPage],
    ['Property overview', overview],
    ['Sources and uses', sources],
    ['Business plan', plan],
    ['Strengths', strengths],
    ['Risks and mitigants', risks],
    ['Market overview', marketPage],
    ['Underwriting summary', uw],
    ['Multi-year proforma', proforma],
    ['Cash flow and sale', cash],
    ['Waterfall', wf],
    ['Sensitivity', sens],
    ['Appendix', appendix]
  ];

  return `<div class="bw-toolbar">${link('pipeline','Back to Acquisition Pipeline')}${link('committee','Committee book')}${action('Print / Save PDF','ic-print',id)}${action('Download memo','ic-save',id)}</div>
    <article class="ic-book">
      <div class="bw-toolbar ic-controls"><label>Jump to section<select data-ic-nav><option value="">Select a section</option>${chapters.map(([label],i)=>`<option value="${i}">${i} · ${label}</option>`).join('')}</select></label>${link('workbench/'+id,'Open underwriting')}${link('diligence/'+id,'Open diligence')}</div>
      ${chapters.map(([,body],i)=>`<div class="ic-page" data-ic-chapter="${i}" tabindex="-1">${body}</div>`).join('')}
    </article>`;
}

if(typeof document!=='undefined'){
  const go=i=>{
    const el=document.querySelector('.ic-page[data-ic-chapter="'+i+'"]');
    el?.focus({preventScroll:true});el?.scrollIntoView();
  };
  document.addEventListener('change',e=>{if(e.target.matches('[data-ic-nav]')&&e.target.value){go(e.target.value);e.target.value='';}});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ic-print]'))window.print();
    const btn=e.target.closest('[data-ic-save]');
    if(!btn)return;
    const doc=document.querySelector('.ic-book').cloneNode(true);
    doc.querySelectorAll('.bw-toolbar').forEach(el=>el.remove());
    download(btn.dataset.icSave+'-IC-memo.html','<!doctype html><meta charset="utf-8"><title>IC Memorandum</title><link rel="stylesheet" href="/assets/aerial-map.css"><style>body{font:15px/1.55 Inter,system-ui;margin:5% auto;max-width:980px;padding:16px;background:#f4f6f9;color:#102033}table{border-collapse:collapse;width:100%}th,td{padding:6px;text-align:right}th:first-child,td:first-child{text-align:left}h2,h3{break-after:avoid}</style>'+doc.outerHTML,'text/html');
  });
  const hydrate=()=>mountAerialMaps(document).catch(()=>{});
  window.addEventListener('hashchange',()=>setTimeout(hydrate,0));
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hydrate);
  else setTimeout(hydrate,0);
}

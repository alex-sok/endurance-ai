import { portfolio } from './blackwater-portfolio.js';
import { assetRecords } from './blackwater-asset-records.js';
import { card, escapeHtml as esc, link, money, pct, sumBy, table, title } from './real-estate-ui.js';

const quarters = [
  {label:'Q2 2026', months:['2026-04','2026-05','2026-06'], period:'Q2-2026'},
  {label:'Q1 2026', months:['2026-01','2026-02','2026-03'], period:'Q1-2026'},
  {label:'Q4 2025', months:['2025-10','2025-11','2025-12'], period:'Q4-2025'}
];
const properties = portfolio.filter(p=>['harlow','larkspur','coppervine','foundry','sagebrush'].includes(p.id));
const letters = quarters.flatMap((q,index)=>properties.map(p=>({id:p.id+'-'+q.period, quarter:index, q, p})));
const labelMonth = month => new Date(month+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
const displayDate = date => new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const signedMoney = n => (n<0?'−':n>0?'+':'')+money(Math.abs(n));
const bps = n => (n>0?'+':'')+Math.round(n*100)+' bps';

function letter(record){
  const {p,q}=record;
  const asset=assetRecords[p.id];
  const monthly=asset.monthly.filter(row=>q.months.includes(row.m));
  const budget=asset.budget.filter(row=>q.months.includes(row.m));
  const cash=asset.cashFlow.filter(row=>q.months.includes(row.m));
  const distribution=asset.distributions.find(row=>row.period===q.period);
  const first=monthly[0], close=monthly.at(-1);
  const actual=sumBy(monthly,'noi'), plan=sumBy(budget,'noi'), variance=actual-plan;
  const egi=sumBy(monthly,'egi'), service=sumBy(cash,'ads'), capex=sumBy(cash,'capex'), available=sumBy(cash,'net');
  const occupancyChange=close.occ-first.occ;
  const focuses=[
    ['The Harlow','Review concessions against signed leases and prioritize high-intent tours for vacant homes.'],
    ['Larkspur Flats','Confirm renewal offers by floor plan and compare effective rent with nearby properties.'],
    ['Copper & Vine','Review the unit-turn schedule and reconcile renovation invoices against approved scopes.'],
    ['Foundry Row','Audit recurring maintenance spend and track the effect of turns on leasing availability.'],
    ['Sagebrush Commons','Model renewal pricing alongside expected vacancy and monitor insurance and reserve requirements.']
  ];
  const focus=focuses[properties.indexOf(p)][1];
  return `<article class="quarter-letter">
    <header class="letter-masthead"><div class="letter-name"><span aria-hidden="true">BP</span> Blackwater Partners</div><p>Investor relations · Sample letter</p>
    <h2>Quarterly investor letter</h2><p class="letter-subject">${esc(p.name)} <span>· ${esc(p.market)} · ${q.label}</span></p>
    <p>Issued ${displayDate(distribution.date)} · ${p.units} homes</p></header>
    <div class="letter-body">
      <p>Dear Partners,</p>
      <p>Here is our ${q.label} update for ${esc(p.name)}. The property closed the quarter at ${pct(close.occ)} occupancy on ${labelMonth(close.m)}. Quarterly net operating income was ${money(actual)}, ${money(Math.abs(variance))} ${variance<0?'below':variance>0?'above':'from'} the approved plan.</p>
      <dl class="letter-kpis"><div><dt>Closing occupancy</dt><dd>${pct(close.occ)}</dd></div><div><dt>Quarterly NOI</dt><dd>${money(actual)}</dd></div><div><dt>NOI vs. budget</dt><dd>${signedMoney(variance)}</dd></div><div><dt>Property distribution</dt><dd>${money(distribution.total)}</dd></div></dl>
      <section><h3>Leasing and property operations</h3><p>Occupancy moved ${bps(occupancyChange)} from the first monthly close to quarter-end. Average in-place monthly rent moved from ${money(first.rent_inplace)} to ${money(close.rent_inplace)}. Effective gross income totaled ${money(egi)}.</p>
      ${table(['Monthly close','Occupancy','In-place rent','Effective gross income','Operating expenses','NOI','NOI budget'],monthly.map(row=>[labelMonth(row.m),pct(row.occ),money(row.rent_inplace),money(row.egi),money(row.egi-row.noi),money(row.noi),money(budget.find(b=>b.m===row.m)?.noi)]))}</section>
      <section><h3>Cash flow, debt and capital spending</h3><p>The property cash-flow schedule shows ${money(service)} in debt service and ${money(capex)} in capital spending. The cash-flow schedule reports ${money(available)} after those items. That figure is before any separate reserve movements or investor allocations.</p>
      ${table(['Monthly close','Debt service','Capital spending','Net cash flow'],cash.map(row=>[labelMonth(row.m),money(row.ads),money(row.capex),money(row.net)]))}</section>
      <section><h3>Distributions</h3><p>The distribution register shows a property-level payment of ${money(distribution.total)} on ${displayDate(distribution.date)}, allocated ${money(distribution.pref)} to preferred return and ${money(distribution.splits)} to residual distributions. Individual proceeds depend on the participation agreement.</p></section>
      <section><h3>Next quarter</h3><p>${focus} We will compare the next monthly close with budget and review the effect on operating cash and reserves before recommending the next distribution.</p></section>
      <p>Regards,<br><strong>Morgan Price</strong><br>Managing Partner, Blackwater Partners</p>
      <footer>Fictional investor communication · Prepared from synthetic AppFolio-style operating statements, the Asset Book budget and cash-flow schedule, and the property distribution register.</footer>
    </div>
  </article>`;
}

export function quarterlyLetters(){
  return title('Letter Builder','Review quarterly investor letters by property and reporting period.')+
    `<div class="letter-library">
      <div class="bw-toolbar"><label>Property<select data-letter-property><option value="">All properties</option>${properties.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
      <label>Quarter<select data-letter-quarter><option value="">All quarters</option>${quarters.map((q,i)=>`<option value="${i}">${q.label}</option>`).join('')}</select></label>
      ${link('letter/compose','Draft account update')}</div>
      <div class="letter-layout"><aside aria-label="Quarterly letter library"><p data-letter-count aria-live="polite"></p><div data-letter-list></div></aside>
      <div><div class="bw-toolbar letter-actions"><button class="bw-button" data-letter-print>Print / Save PDF</button><a class="bw-button" data-letter-asset>Open property record</a></div><div data-letter-page></div></div></div>
      ${card('Report sources','<p>The demo groups synthetic AppFolio-style monthly records into fiscal quarters and joins them to the matching Asset Book budget, cash-flow schedule and dated distribution record.</p>')}
    </div>`;
}

export function bindQuarterlyLetters(root,initialId){
  const initial=letters.find(item=>item.id===initialId);
  const property=root.querySelector('[data-letter-property]');
  const quarter=root.querySelector('[data-letter-quarter]');
  const page=root.querySelector('[data-letter-page]');
  const print=root.querySelector('[data-letter-print]');
  const propertyLink=root.querySelector('[data-letter-asset]');
  const list=root.querySelector('[data-letter-list]');
  let selected=initial?.id;
  function render(){
    const visible=letters.filter(r=>(!property.value||r.p.id===property.value)&&(quarter.value===''||r.quarter===Number(quarter.value)));
    const current=visible.find(r=>r.id===selected)||visible[0];
    selected=current?.id;
    root.querySelector('[data-letter-count]').textContent=visible.length+' '+(visible.length===1?'letter':'letters');
    list.innerHTML=visible.map(r=>`<button type="button" data-letter-id="${r.id}" aria-pressed="${selected===r.id}"><strong>${esc(r.p.name)}</strong><span>${r.q.label} · ${esc(r.p.market)}</span></button>`).join('');
    page.innerHTML=current?letter(current):'<p>No letters match these filters.</p>';
    print.hidden=propertyLink.hidden=!current;
    if(current)propertyLink.href='#asset/'+current.p.id+'/financials';
  }
  property.addEventListener('change',render);
  quarter.addEventListener('change',render);
  list.addEventListener('click',event=>{
    const button=event.target.closest('[data-letter-id]');
    if(!button)return;
    selected=button.dataset.letterId;
    history.replaceState(null,'','#letter/'+selected);
    render();
    list.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  });
  print.addEventListener('click',()=>window.print());
  render();
}

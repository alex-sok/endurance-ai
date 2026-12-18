import { investors, contacts, demoDate } from './real-estate-model.js';
import { action, card, compact, downloadCsv, escapeHtml, link, money, pct, safeCells, stats, table, title } from './real-estate-ui.js';

const stages=['Introduction','Initial review','Due diligence','Document review','Soft circle','Signed','Passed'];
const weights=[.1,.25,.5,.75,.9,1,0];
const prospects=[
  ['Harbor Ridge Foundation','Foundation','Kelsey Diaz',8,2,'2026-12-14','Provide operating report','Annual grant liquidity limits exposure to long lockups.','West'],
  ['Mesa Community Trust','Community trust','Rory Flynn',5,1,'2026-12-16','Schedule strategy discussion','Prefers stabilized income and a quarterly distribution policy.','Southwest'],
  ['Granite Grove Advisors','RIA','Toni Singh',12,3,'2026-12-11','Confirm data room access','Needs look-through asset leverage and fee disclosure for its platform.','Northeast'],
  ['Bay Oaks Retirement','Pension','Scout Holt',18,4,'2026-12-15','Obtain final investment committee date','Requires a side letter covering information rights and a debt ceiling.','Southeast'],
  ['Juniper Family Capital','Family office','Tam Reed',6,0,'2026-12-18','Confirm preferred ticket size','Interested in co-investment rights and Western growth markets.','West'],
  ['Fieldstone University','Endowment','Robin Diaz',10,2,'2026-12-10','Share valuation policy','Trustees requested sensitivity to exit cap rates and occupancy.','Midwest'],
  ['Oak Ferry Advisors','RIA','Rene Walsh',4,6,'2027-04-01','Revisit after next allocation cycle','No new private allocations this quarter.','Southeast'],
  ['Elm Point Trust','Trust','Jules Noel',7,1,'2026-12-22','Send sample capital statement','Investment team requires annual audited financials.','Northeast']
].map(([name,type,person,size,stage,due,next,mandate,region],i)=>({id:'PR-'+(201+i),name,type,person,amount:size*1e6,stage,due,next,mandate,region}));
const updates=new Map(),activity=[];
const pipeline=()=>prospects.map(p=>({...p,...updates.get(p.id)}));
const weighted=rows=>rows.reduce((total,r)=>total+r.amount*weights[r.stage],0);
const gross=rows=>rows.reduce((total,r)=>total+r.amount,0);
const active=rows=>rows.filter(r=>r.stage<5);
const target=50e6;
const headers=['Organization','Relationship','Region','Contact','Stage','Indication','Weighted','Due','Action'];
const prospectCells=r=>[r.name,r.type,r.region,r.person,stages[r.stage],r.amount,Math.round(r.amount*weights[r.stage]),r.due,r.next];
const stageOpts=selected=>stages.map((label,i)=>`<option value="${i}" ${i===selected?'selected':''}>${label}</option>`).join('');
function groupSummary(rows) {
  return table(['Stage','Prospects','Gross','Probability','Weighted'],stages.map((label,i)=>{
    const group=rows.filter(r=>r.stage===i);
    return [label,group.length,money(gross(group)),pct(weights[i]*100),money(weighted(group))];
  }));
}
function snapshot(rows) {
  const open=active(rows);
  const signed=gross(rows.filter(r=>r.stage===5));
  const expected=weighted(open)+signed;
  return stats([['New commitments target',compact(target)],['Signed',compact(signed)],['Open indications',compact(gross(open))],['Weighted open',compact(weighted(open))]])+
    card('Next close · March 31, 2027',`<p>${pct(100*expected/target)} of target covered by signed commitments and probability-weighted indications. ${money(Math.max(0,target-expected))} still to source.</p>
    <progress value="${Math.min(target,expected)}" max="${target}" style="width:100%;accent-color:var(--demo-accent)" aria-label="Expected coverage"></progress>
    <p class="bw-note">Signed prospects remain separate from the funded investor register until closing. Stage weights are illustrative.</p>`);
}
function queue(rows) {
  return table(['Prospect','Stage','Amount','Follow-up','Next step'],rows.toSorted((a,b)=>a.due.localeCompare(b.due)).map(r=>[
    link('fundraising/'+r.id,r.name),stages[r.stage],money(r.amount),r.due+(r.due<demoDate&&r.stage<5?' · Past due':''),escapeHtml(r.next)
  ]));
}
function prospect(r) {
  return link('fundraising','← Capital Raising')+title(r.name,r.type+' · '+r.region+' · '+r.person)+
    stats([['Stage',stages[r.stage]],['Indication',compact(r.amount)],['Probability',pct(weights[r.stage]*100)],['Expected',compact(weighted([r]))]])+
    card('Investment mandate',`<p>${r.mandate}</p><div class="bw-toolbar">${link('reports','Investor materials')}${link('management','Operating report')}${link('debt','Debt schedule')}</div>`)+
    card('Coverage plan',`<form class="bw-toolbar" data-ir-prospect="${r.id}">
      <label>Stage<select name="stage">${stageOpts(r.stage)}</select></label>
      <label>Indication ($)<input type="number" min="1" max="100000000" name="amount" value="${r.amount}" required></label>
      <label>Follow-up<input type="date" name="due" value="${r.due}" required></label>
      <label>Next step<input name="next" value="${escapeHtml(r.next)}" maxlength="120" required></label>
      <button class="bw-button demo-primary">Update pipeline</button>
    </form><p class="bw-note">Updates change this session’s pipeline and CRM history.</p>`)+activityPanel(r.id);
}
export function capitalRaising(id) {
  const rows=pipeline();
  const r=rows.find(item=>item.id===id);
  if(r) return `<div data-ir-record>${prospect(r)}</div>`;
  return title('Capital Raising','Track institutions from introduction to subscription and test coverage of the next close.')+
    snapshot(rows)+card('Relationship pipeline',`<div class="bw-toolbar">
      <label>Stage<select data-ir-stage><option value="">All stages</option>${stageOpts()}</select></label>
      <label>Filter relationships<input type="search" placeholder="Name, region or type" data-ir-search></label>
      ${action('Export view','ir-download','pipeline')}${link('crm','Open CRM')}</div>
      <div data-ir-queue>${queue(rows)}</div>`)+card('Pipeline by stage',groupSummary(rows))+link('investors','Review funded accounts');
}
function selectedRows() {
  const stage=document.querySelector('[data-ir-stage]').value;
  const q=document.querySelector('[data-ir-search]').value.toLowerCase().trim();
  return pipeline().filter(r=>(stage===''||Number(stage)===r.stage)&&prospectCells(r).join(' ').toLowerCase().includes(q));
}
export function activityPanel(id) {
  const rows=activity.filter(a=>!id||a.id===id);
  return card('Relationship activity',rows.length?table(['Date','Organization','Stage change','Indication','Next action'],rows.map(a=>[
    demoDate,link('fundraising/'+a.id,a.name),stages[a.prior]+' → '+stages[a.stage],money(a.amount),escapeHtml(a.next)+' · '+escapeHtml(a.due)
  ])):'<p class="bw-note">Changes to a prospect’s coverage plan will appear here.</p>');
}
export function relationshipTable(search) {
  const rows=contacts.map(row=>[...row]);
  for(const row of rows) {
    const account=investors.find(r=>r.name===row[2]);
    if(account) row.push('investor/'+account.id);
  }
  for(const r of pipeline()) rows.push([r.id,r.person,r.name,r.type,r.due+' · '+r.next,'fundraising/'+r.id]);
  return table(['Contact ID','Contact','Organization','Relationship','Next step'],rows.filter(row=>row.join(' ').toLowerCase().includes(search)).map(row=>{
    const cells=safeCells(row.slice(0,5));
    if(row[5]) cells[2]=link(row[5],row[2]);
    return cells;
  }));
}
export function initPipeline() {
  document.addEventListener('input',event=>{
    if(event.target.matches('[data-ir-stage],[data-ir-search]')) document.querySelector('[data-ir-queue]').innerHTML=queue(selectedRows());
  });
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-reset]')) {updates.clear(); activity.length=0;}
    if(event.target.closest('[data-ir-download]')) downloadCsv('capital-pipeline.csv',headers,selectedRows().map(r=>prospectCells(r).map(v=>typeof v==='string' && /^[\s]*[=+@-]/.test(v)?"'"+v:v)));
  });
  document.addEventListener('submit',event=>{
    const id=event.target.dataset.irProspect;
    if(!id) return;
    event.preventDefault();
    const before=pipeline().find(r=>r.id===id);
    const {stage,due,next,amount}=Object.fromEntries(new FormData(event.target));
    const row={...before,stage:Number(stage),amount:Number(amount),due,next};
    updates.set(id,row);
    activity.unshift({...row,prior:before.stage});
    document.querySelector('[data-ir-record]').innerHTML=prospect(row);
  });
}

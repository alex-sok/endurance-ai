"use strict";
// All activity is confined to this page. Planning edits never overwrite snapshot balances.
const crPlan = { growth: 12, profit: 29, crew: 30, rate: 64, markup: 20, retention: 5, pipeline: 100, delay: 0, month: 8 };
const crDone = new Set();
const crEstimates = {};
const crTabs = ["Overview","Budget & EAC","Billing","Change orders","Schedule","Engineering","Compliance","Reports"];
const crScope = [
  ["Isolation room pressure controls","Validate negative pressure alarms against sequence M-612","Dec 18","West wing startup"],
  ["After-hours classroom access","Confirm evening labor allowance and reconcile extra conduit","Feb 19","Wing B rough-in"],
  ["Tenant meter expansion","Resolve panel routing at riser 3","Jan 15","Level 4 controls"],
  ["Dock sensor network","Confirm gateway handoff with warehouse IT","Mar 26","Gateway delivery"],
  ["Atrium daylight controls","Confirm sensor zoning at skylight","Apr 30","Shop drawing release"],
  ["Additional training session","Verify O&M manual receipt","Sep 25","Owner training"]
];
const crAmount = p=>Math.round(p.contract*p.progress/100);
const crField = (key,label,min,max,value=crPlan[key])=>`<label>${label}<input type="number" min="${min}" max="${max}" data-plan="${key}" required value="${value}"></label>`;
const crControls = fields=>`<div class="cr-controls">${fields}</div>`;
const crAction = (key,label,done='Complete')=>`<button class="cr-task" aria-pressed="${crDone.has(key)}" data-task="${key}">${crDone.has(key)?'✓ '+done+' · Undo':label}</button>`;
const crOpen = p=>`<button class="cr-open" data-detail="${p.id}">${p.name}</button>`;
const crBlock = (title,desc,content)=>`<section class="card cr-register"><h2>${title}</h2><p class="subtitle">${desc}</p>${content}</section>`;
function crTable(labels,data){
  const cols=labels.split('|');
  return `<div class="cr-scroll" tabindex="0"><table><thead><tr>${cols.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${data.map(row=>'<tr>'+row.map((v,i)=>`<td data-label="${cols[i]}">${v}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
function crProject(p,tab=0){
  const idx=projects.indexOf(p),[scope,rfi,due,milestone]=crScope[idx],closed=p.progress===100;
  const earned=crAmount(p), billed=billedByProject[p.id]??p.contract;
  const budget=Math.round(p.contract*.75), base=Math.round(p.contract*(1-p.margin/100));
  const estimate=crEstimates[p.id]??base-p.cost, fac=p.cost+estimate;
  const co=12000+idx*3700, approved=crDone.has(p.id+'co');
  const open=invoices.filter(i=>i.name===p.name);
  const retained=Math.round(billed*crPlan.retention/100);
  const phases=["Design","Materials","Installation","Commissioning"];
  const shares=[.15,.35,.40,.10];
  const name = key=>p.id+key;
  const sections=[
    ()=>rows([["Project manager",p.pm],["Contract",money(p.contract)],["Progress",p.progress+"%"],["Cost to date",money(p.cost)],["Projected margin",p.margin+"%"],["Earned at reported progress",money(earned)],["Cumulative billings",money(billed)],["Earned less billed",money(earned-billed)],["Status",p.status]])+
      `<div class="detail-note">${p.margin<25?"Margin is below the 25% plan. Review remaining labor and the open change before signing off.":rfi+'.'}</div><button class="button" data-go="projects">View project portfolio →</button>`,
    ()=> (!closed?crControls(crField('etc','Cost to complete ($)',0,5000000,estimate)):'')+
      rows([['Budget at 25% margin',money(budget)],['Cost to date',money(p.cost)],['Estimate at completion',money(fac)],['Budget remaining after EAC',money(budget-fac)],['Scenario margin',((1-fac/p.contract)*100).toFixed(1)+'%']])+
      crTable('Cost code|Budget|Actual|EAC',['Labor','Materials','Subcontracts','Equipment'].map((s,i)=>[s,...[budget,p.cost,fac].map(v=>money(v*shares[[2,1,0,3][i]]))]))+
      '<div class="detail-note">Planning scenario only. The cost split uses a fixed allocation. The published WIP stays at its original forecast.</div>',
    ()=>crControls(crField('retention','Retainage (%)',0,20))+
      rows([['Contract sum',money(p.contract)],['Gross billed to date',money(billed)],['Retainage',money(retained)],['Net certified',money(billed-retained)],['Remaining incl. retainage',money(p.contract-billed+retained)]])+
      crTable('Schedule of values|Contract|Billed',phases.map((s,i)=>[s,money(p.contract*shares[i]),money(billed*shares[i])]))+
      '<p class="detail-note">Draft continuation sheet · proportional billing by scope. Select an open invoice for collections.</p>'+open.map(i=>`<button class="button" data-detail="${i.id}">${i.number} · ${money(i.amount)}</button>`).join(''),
    ()=>rows([['CO-00'+(idx+1),scope],['Labor',money(co*.5)],['Equipment',money(co*.3)],['Overhead & fee',money(co*.2)],['Proposed change',money(co)],['Contract if approved',money(p.contract+co)],['Review',closed?'Declined':approved?'Awaiting owner':"PM review"]])+
      (closed?'':crAction(name('co'),'Route to owner','Routed'))+'<div class="detail-note">Only signed changes enter the WIP. Routing stays inside this demo.</div>',
    ()=>rows([['Current milestone',milestone],['Completion',due+(idx===0||closed?' 2026':' 2027')],['Lead',p.pm]])+phases.map((s,i)=>{
      const pct=Math.max(0,Math.min(100,Math.round((p.progress-shares.slice(0,i).reduce((a,b)=>a+b*100,0))/shares[i])));
      return `<p class="cr-stage">${s} · ${pct}%<progress value="${pct}" max="100"></progress></p>`;
    }).join('')+(closed?'':crAction(name('lookahead'),'Confirm two-week lookahead','Confirmed')),
    ()=>rows([['RFI-01'+idx,rfi],['Assigned to',p.pm],['Response',closed?'Closed':'Due Oct '+(8+idx)],['Submittal 23 09 00',closed?'Accepted':scope],['Control points',105+idx*18],['Panels',4+idx]])+(closed?'':crAction(name('rfi'),'Log RFI response','Response logged')),
    ()=>crTable("Requirement|Due|Review",['Subcontractor COI','Certified payroll','Conditional lien waiver','Closeout manuals'].map((s,i)=>[s,i===3?due:'Oct '+(9+i*7),closed?'Filed':crAction(name('doc'+i),'Verify','Verified')]))+
      '<p class="detail-note">The project manager checks coverage, payroll and signed releases before billing. Closeout documentation follows final commissioning.</p>',
    ()=>rows([['Client',p.name],['Period','October 2026'],['Package','Billing summary, schedule of values, open invoices'],['Retainage',crPlan.retention+'%']])+
      `<button class="button primary" data-package="${p.id}">Download payment package ↓</button>`
  ];
  return `<p class="eyebrow">JOB BOOK / ${p.initial} · ${p.type}</p><h2 id="detail-title">${p.name}</h2><div class="cr-choices">${crTabs.map((s,i)=>`<button aria-pressed="${tab===i}" data-cr-tab="${i}">${s}</button>`).join('')}</div><div id="cr-section" data-job="${p.id}" data-section="${tab}">${sections[tab]()}</div>`;
}
function crRegister(page=state.page){
  const active=projects.filter(p=>p.progress<100);

  const {growth,profit,crew,rate,retention,delay,month}=crPlan;
  if(page==='billing')return heading("Billing register","October 2026 · cumulative applications and outstanding documentation.")+
    crBlock('Pay applications','Select a job to inspect its schedule of values and export the payment package.',crControls(crField('retention','Retainage (%)',0,20))+
    crTable('Job|Billed|Held|Net certified|Checks|Approval|Package',active.map(p=>{
      const billed=billedByProject[p.id],held=Math.round(billed*retention/100);
      return [crOpen(p),money(billed),money(held),money(billed-held),[0,1,2,3].filter(i=>crDone.has(p.id+'doc'+i)).length+'/4',crCertify(p),`<button class="cr-task" data-package="${p.id}">CSV ↓</button>`];
    })));
  if(page==='pipeline'){
    return crPipeline();
  }
  if(page==='service')return heading('Service division','Track recurring work, dispatch calls and plan service handoffs.')+
    crBlock('Maintenance agreements','October · $210,000 monthly recurring revenue across six customer accounts.',crTable('Account|Trade|Monthly|Annualized|Renewal|Review',projects.map((p,i)=>{
      const fee=[49000,32000,36000,43000,19000,31000][i];
      return [crOpen(p),['Controls','HVAC','Plumbing'][i%3],money(fee),money(12*fee),['Oct','Nov','Dec'][i%3]+' '+(12+i),crAction('renew'+i,'Prepare renewal','Drafted')];
    })))+crBlock('Dispatch board','Wednesday, October 7 · local time',crTable('Account|Call|Window|Lead|Dispatch',projects.slice(0,4).map((p,i)=>[crOpen(p),['Sensor fault','Air balance','Leak check','Panel restart'][i],(10+i*2)+':00',p.pm,crChain('call'+i,['Dispatch','Confirm arrival','Resolve'])])))+crServiceMix();
  if(page==='budget')return heading('Budget vs. actual','Monthly close through September 2026 · flag variances of 5% or more.')+
    crBlock('Operating review','Budget assumes a 28% gross margin. Select a month to inspect its drivers.',`<div class="cr-choices">${months.slice(0,9).map((m,i)=>`<button data-cr-month="${i}" aria-pressed="${i===month}">${m}</button>`).join('')}</div>`+
    crTable('Line|Budget|Actual|Variance|Change vs. prior month', ['Revenue','Job costs','Gross profit'].map((s,i)=>{
      const b=(.86+month*.032)*[1,.72,.28][i],actual=j=>[revenue[j],costs[j],revenue[j]-costs[j]][i],a=actual(month),v=(a/b-1)*100;
      return [s,money(b*1e6),money(a*1e6),v.toFixed(1)+'%'+(Math.abs(v)>=5?' · Review':''),month?money((a-actual(month-1))*1e6):'–'];
    }))+crAction('month'+month,'Mark review complete','Reviewed'));
  if(page==='manpower')return heading('Manpower & EAC','Plan field staffing and review outstanding timecards.')+
    crBlock('Staffing outlook','Labor uses 30% of forecast revenue, with 154.8 productive hours per field employee.',crControls(crField('crew','Field employees',1,200)+crField('rate','Loaded rate ($/hr)',10,250))+
    crTable('Period|Revenue|Hours|People needed|Gap',[128,134,146,139].map((v,i)=>{
      const hours=Math.ceil(v*3000/rate),n=Math.ceil(hours/154.8);
      return [['Oct','Nov','Dec','Jan'][i],money(v*10000),hours,n,n>crew?(n-crew)+' short':(crew-n)+' spare'];
    })))+crBlock('Timecards','Week ending October 4 · review cost estimates in each job book.',crTable('Project|Lead|Regular|Overtime|Loaded cost|Timecard',active.map((p,i)=>{
      const h=120+i*8,o=[4,18,8,5,0][i];
      return [crOpen(p),p.pm,h,o,money((h+o*1.5)*rate),crChain('week'+i,['Manager','Office','Controller'])];
    })));
  if(page==='forecast')return crBlock('Five-year growth model','Annualized October run rate of $15.36M. Adjust the assumptions to model organic expansion.',crControls(crField('growth','Annual growth (%)',-30,100)+crField('profit','Gross margin (%)',0,80))+
    crTable('Year|Revenue|Gross profit|Incremental sales',Array.from({length:5},(_,i)=>{
      const b=15360000*(1+growth/100)**i,r=b*(1+growth/100);
      return [2027+i,money(r),money(r*profit/100),money(r-b)];
    })));
  if(page==='cash')return crBlock('Collections stress test','Model a delay in October receipts. Disbursements remain at $830,000.',crControls(crField('delay','Receipts slipping to November (%)',0,100))+rows([['Delayed receipts',money(10900*delay)],['October ending cash',money(680000-10900*delay)],['Headroom above $250K reserve',money(430000-10900*delay)]]));
  return '';
}
function crRedraw(tab){
  const box=document.querySelector('#detail[open] #cr-section');
  if(box){
    const p=projects.find(p=>p.id===box.dataset.job);
    document.querySelector('#detail-body').innerHTML=crProject(p,tab??Number(box.dataset.section));
    if(tab!==undefined) document.querySelector('#detail').scrollTop=0;
  }
  render();
}
document.addEventListener('change',e=>{
  const input=e.target,key=input.dataset.plan;
  if(!key)return;
  if(!input.reportValidity())return;
  if(key==='etc')crEstimates[input.closest('#cr-section').dataset.job]=input.valueAsNumber;
  else crPlan[key]=input.valueAsNumber;
  if(key==='retention')projects.forEach(p=>crStages.delete('cert'+p.id));
  crRedraw();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {crTab,task,crMonth}=b.dataset;
  if(crTab!==undefined)crRedraw(Number(crTab));
  if(crMonth!==undefined){crPlan.month=Number(crMonth);render()}
  if(task){
    if(crDone.has(task))crDone.delete(task);else crDone.add(task);
    if(task.startsWith('invoice'))openDetail(task.slice(7));
    else crRedraw();
  }
  if(b.dataset.package){
    const p=projects.find(p=>p.id===b.dataset.package),gross=billedByProject[p.id]??p.contract,held=Math.round(gross*crPlan.retention/100);
    const content=[["Canyon Ridge sample",p.name],["October 2026","Draft"],["Contract",p.contract],["Earned",crAmount(p)],["Gross billed",gross],["Retainage",held],["Net certified",gross-held],[],["Scope","Contract","Billed"],...["Design","Materials","Installation","Commissioning"].map((s,i)=>[s,p.contract*[.15,.35,.4,.1][i],gross*[.15,.35,.4,.1][i]].map(v=>typeof v==="number"?Math.round(v):v)),[],["Invoice","Open balance","Due"],...invoices.filter(i=>i.name===p.name).map(i=>[i.number,i.amount,i.due])];
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([content.map(a=>a.join(',')).join('\r\n')],{type:'text/csv'}));
    link.download=p.initial+'-October-2026.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  }
});

// Entry points called by the workspace page.
Object.assign(window, { crRegister });

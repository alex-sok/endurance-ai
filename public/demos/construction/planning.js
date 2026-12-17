"use strict";
const crBids=[['Millstone Clinic','Controls',380000,15],['Grandview Lodge','HVAC',620000,35],['Trinity Hall','Energy',495000,65],['Harbor Annex','Retrofit',284000,35],['City Market','Plumbing',216000,15]];
// Single-session review ledger. No external, payment or signature requests.
const crStages = new Map();
const crStep = id => crStages.get(id) || 0;
const crNext = (id,label,disabled=false)=>`<button class="cr-task" data-step="${id}" ${disabled?'disabled':''}>${label}</button>`;
function crChain(id,steps,disabled=false,done="Approved"){
  const i=crStep(id);
  return `<div class="cr-steps">${i===steps.length?`<b>✓ ${done}</b>`:crNext(id,steps[i],disabled)}
    <small>${i}/${steps.length}</small>${i?`<button class="cr-open" data-back="${id}">Undo</button>`:''}</div>`;
}
function crCertify(p){
  const missing=[0,1,2,3].some(i=>!crDone.has(p.id+'doc'+i));
  return missing?`<button class="cr-open" data-docs="${p.id}">Verify documents →</button>`:crChain('cert'+p.id,['Office','Controller','CFO'],'','Certified');
}
function crChoices(id,options,active){
  return `<div class="cr-choices">${options.map((o,i)=>`<button data-choice="${id}" data-index="${i}" aria-pressed="${active===i}">${o}</button>`).join('')}</div>`;
}
const crSelection = {bid:0,tab:0,job:0};
const crInputs = (key,label,value,max=100)=>`<label>${label}<input type="number" required data-model="${key}" min="0" max="${max}" value="${value}"></label>`;
const crProposals = crBids.map(([name,trade,cost,prob],i)=>({
  name,trade,cost,prob,allowance:0,bond:1,escalation:2,
  quantity:[126,468,92,174,68][i],unit:['points','duct ft','meters','dampers','fixtures'][i],
  issue:['Isolation sensors added to scope','Gauge schedule revised','Closed substitution list','Fire ratings increased','After-hours tie-ins required'][i]
}));
function crPrice(b,i){
  const base=b.cost+b.allowance;
  const price=Math.round(base*(100+crPlan.markup+b.bond+b.escalation)/100);
  const probability=[b.prob,Math.max(b.prob,35),65,100][crStep('bid'+i)];
  return {price,probability,factored:Math.round(price*probability/100)};
}
function crPipeline(){
  const prices=crProposals.map(crPrice);
  const sum=prices.reduce((s,p)=>s+p.factored,0);
  return heading('Bid pipeline','Review addenda and model proposals before awarding work.')+
    crBlock(money(sum)+' weighted value','Risk-adjusted prices feed the workbook. Changing shared markup reopens all approvals.',
    crControls(crField('markup','Markup on cost (%)',0,80))+
    crTable('Project|Trade|Price|Stage|Win odds|Weighted|Review',crProposals.map((b,i)=>{
      const {price,probability,factored}=prices[i];
      return [`<button class="cr-open" data-bid="${i}">${b.name}</button>`,b.trade,money(price),({15:'Draft',35:'Submitted',65:'Decision',100:'Awarded'})[probability],probability+'%',money(factored),crAction('list'+i,'Shortlist','Listed')];
    })))+
    crBlock('Proposal shortlist','Labor, materials and contingency are allocated at 45%, 50% and 5% of the estimate.',
    crProposals.some((b,i)=>crDone.has('list'+i))?crTable('Project|Labor|Materials|Contingency|Allowance|Price',crProposals.flatMap((b,i)=>crDone.has('list'+i)?[[b.name,...[.45*b.cost,.5*b.cost,.05*b.cost,b.allowance,prices[i].price].map(money)]]:[])):'<p class="subtitle">Shortlist a project above to see its cost breakdown.</p>');
}
function crBidDesk(){
  const i=crSelection.bid,b=crProposals[i],{price,factored}=crPrice(b,i);
  const flags=[['Addendum 02 · M-'+(501+i),b.issue,'Reprice '+b.quantity+' '+b.unit],['Contract §8.4','Uncapped delay damages','Request cap at 5%'],['Specification 01 21 00','Allowance excluded','Confirm owner responsibility']];
  const reviewed=flags.every((_,j)=>crDone.has('flag'+i+j));
  return heading('Bid review & pricing','Sample document extracts · review every exception before signing off.')+
    crChoices('bid',crProposals.map(p=>p.name),i)+
    crBlock(b.name+' · '+b.trade,'Estimate '+(410+i)+' · '+(62+i*8)+' drawings · 2 addenda · extracted quantity of '+b.quantity+' '+b.unit,
      crTable('Reference|Finding|Disposition|Estimator',flags.map(([s,t,r],j)=>[s,t,r,crAction('flag'+i+j,'Accept','Reviewed')])))+
    crBlock('Proposal preview','Markup is shared across proposals. Bond and escalation apply to direct cost plus allowance.',
    crControls(crField('markup','Markup (%)',0,80)+crInputs('allowance','Allowance ($)',b.allowance,500000)+crInputs('bond','Bond (%)',b.bond,15)+crInputs('escalation','Escalation (%)',b.escalation,50))+
    crTable('Estimate|Allowance|Markup|Bond|Escalation|Bid|Weighted',[[b.cost,b.allowance,...[crPlan.markup,b.bond,b.escalation].map(v=>v*(b.cost+b.allowance)/100),price,factored].map(money)])+
    '<p class="subtitle">'+(reviewed?'Demo approval only. Pricing edits invalidate all related approvals.':'Accept all three findings to enable approval.')+'</p>'+
    crChain('bid'+i,['PM sign-off','Route to customer','Accept award'],!reviewed,'Awarded')+
    '<button class="cr-task" data-print-bid>Print estimate</button> <button class="cr-open" data-go="pipeline">View pipeline →</button>');
}
const crSheets = Array.from({length:5},(_,i)=>Array.from({length:7},(_,d)=>d<5?24+i+(d<3?i:0):d===5?[4,18,8,5,0][i]:0));
function crTimesheets(){
  const i=crSelection.job,p=projects[i],sheet=crSheets[i],hours=sheet.reduce((a,b)=>a+b),id='field'+i;
  const steps=['Submit crew time','Manager review','Office check','Controller approval'];
  return heading('Field timesheets','Week ending October 11, 2026 · select a crew to enter combined hours.')+
    crChoices('job',projects.slice(0,5).map(p=>p.name),i)+
    crBlock(p.name, p.pm+' · Crew '+(i+1)+' · 23 09 00 · Controls installation',
      (crStep(id)?crTable('Mon|Tue|Wed|Thu|Fri|Sat|Sun',[sheet]):crControls(sheet.map((h,d)=>crInputs('day'+d,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d],h,72)).join('')))+
      crTable('Combined hours|Regular|Over 120 h|Loaded rate|Estimated cost',[[hours,Math.min(hours,120),Math.max(0,hours-120),money(crPlan.rate),money((hours+.5*Math.max(hours-120,0))*crPlan.rate)]])+
      crChain(id,steps,!hours,'Export ready')+
      (crStep(id)===4?`<button class="cr-task" data-export-time>Export time CSV ↓</button>`:'')+
      '<p class="subtitle">Three-person crew. Time locks on submission. Undo all approvals to revise hours.</p>')+
    crBlock('Office review','Service records are read-only. Select a construction crew to review its week.',crTable('Crew|Hours|Status',[
      ...crSheets.map((s,j)=>[`<button class="cr-open" data-choice="job" data-index="${j}">${projects[j].name}</button>`,s.reduce((a,b)=>a+b),steps[crStep('field'+j)]||'Approved']),
      ['Service technicians',168,'ServiceTitan · Locked']
    ]));
}
function crWorkbook(fixed,title="Forecast workbook"){
  const tabs=['Job estimates','Total summary','Sales summary','Construction spread','Construction forecast','Labor','Manpower'];
  const live=projects.slice(0,5),weights=[3,5,4,6,7];
  const orders=crProposals.map(crPrice);
  const forecast=Array.from({length:13},(_,m)=>{
    const booked=live.map((p,j)=>m<weights[j]?(p.contract-crAmount(p))/weights[j]:0);
    const total=booked.reduce((s,v)=>s+v,0);
    const weighted=orders.reduce((s,o,i)=>s+(m>=i+1&&m<=i+8?o.factored/8:0),0);
    const revenue=total+weighted+210000,hours=Math.ceil((total+weighted)*.3/crPlan.rate),heads=Math.ceil(hours/154.8);
    const label=new Date(2026,9+m,1).toLocaleString('en-US',{month:'short',year:'2-digit'});
    return {booked,total,weighted,revenue,hours,heads,label};
  });
  const sheets=[
    ()=>crTable('Job|Contract|Actual cost|EAC|To earn',live.map(p=>[crOpen(p),money(p.contract),money(p.cost),money(p.cost+(crEstimates[p.id]??Math.round(p.contract*(1-p.margin/100))-p.cost)),money(p.contract-crAmount(p))])),
    ()=>crTable('Month|Booked|Weighted|Service|Total',forecast.map(f=>[f.label,...[f.total,f.weighted,210000,f.revenue].map(money)])),
    ()=>crTable('Bid|Price|Odds|Weighted',orders.map((o,i)=>[crProposals[i].name,money(o.price),o.probability+'%',money(o.factored)])),
    ()=>crTable('Month|'+live.map(p=>p.initial).join('|')+'|Total',forecast.map(f=>[f.label,...f.booked.map(money),money(f.total)])),
    ()=>crTable('Month|Construction|Gross profit|Cost',forecast.map(f=>[f.label,...[1,crPlan.profit/100,1-crPlan.profit/100].map(n=>money(n*(f.total+f.weighted)))])),
    ()=>crTable('Month|Labor allocation|Loaded rate|Hours',forecast.map(f=>[f.label,money(.3*(f.total+f.weighted)),money(crPlan.rate),f.hours])),
    ()=>crTable('Month|Required|Available|Open roles',forecast.map(f=>[f.label,f.heads,crPlan.crew,Math.max(0,f.heads-crPlan.crew)]))
  ];
  return heading(title,'October 2026 through October 2027 · a bottom-up scenario across five jobs and five proposals.')+
    crBlock(money(forecast.reduce((s,f)=>s+f.revenue,0))+' modeled revenue','Remaining work spreads evenly through completion month. Weighted bids run eight months each with staggered starts. Service renews at $210K per month. Labor uses 30% of construction revenue and 154.8 productive hours per employee.',
      crControls(crField('profit','Gross margin (%)',0,80)+crField('rate','Loaded rate ($/h)',10,250)+crField('crew','Field employees',1,200))+
      (fixed===undefined?crChoices('tab',tabs,crSelection.tab):'')+sheets[fixed??crSelection.tab]());
}
function crShop(){
  return heading('Fabrication','October 7 · shop floor and job handoffs.')+
    crBlock('Production queue','Advance each assembly from model review to site delivery. Undo a step to reopen quality review.',
      crTable('Job|Assembly|Pieces|Weight|Due|Next step',projects.slice(0,5).map((p,i)=>[crOpen(p),['Transitions','VAV drops','Duct risers','Plenums','Elbows'][i],18+6*i,(18+6*i)*(12+i)+' lb','Oct '+(9+2*i),crChain('fab'+i,['Release BIM','Cut','Assemble','QA check','Deliver'],false,'Delivered')])))+
    crBlock('Daily capacity','One shift · 150 pieces. Work leaves the fabrication queue after assembly.',crTable('Line|Queue|Capacity', ['Cutting','Assembly'].map((line,j)=>{
      const n=projects.slice(0,5).reduce((s,p,i)=>s+(crStep('fab'+i)===j+1?18+6*i:0),0);
      return [line,n,`<progress max="150" value="${n}"></progress>${Math.round(n/1.5)}%`];
    })));
}
function crServiceMix(){
  return crBlock('Service mix','Monthly revenue by trade. Only maintenance contracts feed recurring revenue.',
    crTable('Trade|Maintenance|On demand|Small projects',['Controls','HVAC','Plumbing'].map((s,i)=>[s,money([92000,51000,67000][i]),money(8000+3500*i),money(13000+9000*i)])))+
    crBlock('Service handoffs','Prepare post-construction coverage as the crew finishes commissioning.',
    crTable('Job|Progress|Service lead|Handoff',projects.filter(p=>p.progress>=60).map(p=>[crOpen(p),p.progress+'%',p.pm,crChain('handoff'+p.id,['Review warranty','Price maintenance','Schedule startup'],false,'Scheduled')])));
}
function crResetBids(){
  crProposals.forEach((b,i)=>crStages.delete('bid'+i));
}
document.addEventListener('change',e=>{
  const t=e.target,k=t.dataset.model;
  if(t.dataset.plan==='markup'&&t.checkValidity()){crResetBids();render()}
  if(!k)return;
  if(!t.reportValidity()){render();return}
  if(k.startsWith('day'))crSheets[crSelection.job][Number(k.slice(3))]=t.valueAsNumber;
  else {crProposals[crSelection.bid][k]=t.valueAsNumber;crStages.delete('bid'+crSelection.bid)}
  render();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {step,back,choice,index,bid,docs,task}=b.dataset;
  if(task?.startsWith('flag'))crStages.delete('bid'+crSelection.bid);
  else if(task?.includes('doc'))crStages.delete('cert'+task.split('doc')[0]);
  else if(step||back)crStages.set(step||back,crStep(step||back)+(step?1:-1));
  else if(choice)crSelection[choice]=Number(index);
  else if(bid!==undefined){crSelection.bid=Number(bid);navigate('bids');return}
  else if(docs){openDetail(docs);crRedraw(6);return}
  else if(b.hasAttribute('data-print-bid')){window.print();return}
  else if(b.hasAttribute('data-export-time')){
    const j=crSelection.job,a=document.createElement('a');
    a.download='crew-'+(j+1)+'-2026-10-11.csv';
    a.href=URL.createObjectURL(new Blob(['Job,Cost code,Mon,Tue,Wed,Thu,Fri,Sat,Sun\r\n'+[projects[j].name,'23 09 00',...crSheets[j]].join(',')],{type:'text/csv'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
  } else return;
  render();
});

// Entry points called by the workspace page.
Object.assign(window, { crCertify, crPipeline, crBidDesk, crTimesheets, crWorkbook, crShop, crServiceMix });

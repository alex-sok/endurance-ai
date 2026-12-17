// Primary workspace rows. The current module owns its page list.
const crModules=[
 ['Home','overview',[['overview','Home']]],
 ['Sales','pipeline',[['sales','Command Center'],['pipeline','Pipeline'],['bids','Bid review & pricing']]],
 ['Jobs','projects',[['projects','All Jobs'],['contracts','Contracts'],['completion','% Complete'],['shop','Fabrication'],['timecards','Field timesheets']]],
 ['Billing','billing',[['billing','This Month'],['reports','Progress Reports']]],
 ['Finance','wip',[['wip-report','WIP Report'],['wip','WIP Schedule'],['cash','Cash Position'],['weekly','12-Week Cash Flow'],['receivables','AR Collections'],['payables','Payables']]],
 ['Forecast','forecast',[['forecast','Overview'],['monthly','Monthly Forecast'],['close','Close the month'],['jobforecast','Job Forecast'],['budget','Budget'],['plan','5-Year Plan'],['setup','Setup'],['workbook','Forecast workbook'],['mine','My jobs'],['manpower','My crew needs']]],
 ['Service','service',[['service','Service Division'],['servicepack','Service Pack']]],
 ['Analytics','analytics',[['analytics','Analytics']]]
];
const crPages=crModules.flatMap(([label,root,children])=>children.map(([id,name])=>[id,name,root,label]));
function drawModules(){
 const nav=document.querySelector('#navigation');
 const current=crPages.find(p=>p[0]===state.page);
 const child=([id,label])=>'<a href="#'+id+'" '+(state.page===id?'aria-current="page"':'')+'>'+label+(id==='receivables'?'<span class="nav-count">3</span>':'')+'</a>';
 const links=crModules.map(([label,id,items])=>{
   const active=current[2]===id;
   return '<a class="nav-link '+(active?'active':'')+'" title="'+label+'" aria-label="'+label+'" '+(active&&items.length===1?'aria-current="page"':'')+' href="#'+id+'">'+icon(id)+'<span>'+label+'</span></a>'+
    (active&&items.length>1?'<div class="cr-sub">'+items.map(child).join('')+'</div>':'');
 }).join('');
 nav.innerHTML=links+'<details class="cr-tools"><summary>All tools</summary>'+crModules.filter(([,id,items])=>id!==current[2]&&items.length>1).map(([label,,items])=>'<strong>'+label+'</strong><div class="cr-sub">'+items.map(child).join('')+'</div>').join('')+'</details>';
 document.querySelector('#crumb').textContent=current[1]===current[3]?current[1]:current[3]+' / '+current[1];
}
function crModuleView(){
 const id=state.page;
 const tab=crPages.find(p=>p[0]===id);
 const head=heading(tab[1],tab[3]+' · Canyon Ridge Construction');
 const jobs=projects.filter(p=>id!=='mine'||p.pm==='Jordan Lee');
 const earned=p=>Math.round(p.contract*p.progress/100);
 const billed=p=>billedByProject[p.id]??p.contract;
 const sum=items=>items.reduce((a,b)=>a+b,0);
 const panel=(label,desc,cols,rows)=>head+crBlock(label,desc,crTable(cols,rows));
 switch(id){
 case 'sales':{
   const items=crProposals.map(crPrice);
   return panel('Sales outlook',money(sum(items.map(o=>o.factored)))+' weighted pipeline · Select a bid to review pricing.','Opportunity|Trade|Price|Probability|Weighted',items.map((o,i)=>['<button class="cr-open" data-bid="'+i+'">'+crProposals[i].name+'</button>',crProposals[i].trade,money(o.price),o.probability+'%',money(o.factored)]));
 }
 case 'contracts':return panel('Contract register','Open a project to review signed terms and changes.','Project|Manager|Scope|Contract|Billed|Left to bill',jobs.map(p=>[crOpen(p),p.pm,p.type,money(p.contract),money(billed(p)),money(p.contract-billed(p))]));
 case 'completion':return panel('Progress by job','Reported field progress for the six featured contracts.','Project|Manager|Complete|Earned|Backlog',jobs.map(p=>[crOpen(p),p.pm,'<progress value="'+p.progress+'" max="100"></progress> '+p.progress+'%',money(earned(p)),money(p.contract-earned(p))]));
 case 'reports':return panel('Monthly billing review','Check supporting records before releasing a progress report.','Job|Complete|Earned|Billed|Earned less billed|Review',jobs.map(p=>[crOpen(p),p.progress+'%',money(earned(p)),money(billed(p)),money(earned(p)-billed(p)),crAction('rep'+p.id,'Mark reviewed','Reviewed')]));
 case 'weekly':{
   let balance=920000;
   return panel('12-week outlook','Starting balance $920,000 · October through December 2026. Receipts shift with the Cash Position delay assumption.','Week of|Opening cash|Receipts|Disbursements|Ending cash',Array.from({length:12},(_,i)=>{
    const start=balance,receipts=[260000,305000,215000,310000][i%4],lag=crPlan.delay/100;
    const cash=Math.round(receipts*(1-lag)+(i?[260000,305000,215000,310000][(i-1)%4]*lag:0)),out=[240000,185000,255000,150000][i%4];
    balance+=cash-out;
    return [new Date(2026,9,5+i*7).toLocaleDateString('en-US',{month:'short',day:'numeric'}),...[start,cash,out,balance].map(money)];
   }));
 }
 case 'payables':return panel('Open invoices','Synthetic vendor register · Review holds before the next payment run.','Invoice|Vendor|Job|Due|Amount|Review',jobs.map((p,i)=>['AP-'+(1081+i),['Orchard Controls','Pine Supply','Lake Electric','Juniper Mechanical','Bridge Metals','Moss Systems'][i],crOpen(p),'Oct '+(12+i*3),money(Math.round(.09*p.cost)),crAction('ap'+i,'Review','Reviewed')]));
 case 'servicepack':return panel('Service agreements','Annualized revenue from the six service agreements.','Customer|Monthly|Annual|Renewal|Packet',jobs.map((p,i)=>{const fee=[49000,32000,36000,43000,19000,31000][i];return [crOpen(p),money(fee),money(12*fee),['Oct','Nov','Dec'][i%3]+' '+(12+i),crAction('pack'+i,'Prepare','Prepared')]}));
 case 'plan':return head+crRegister('forecast');
 case 'setup':return head+crBlock('Planning assumptions','Changes recalculate this session’s workbook and staffing outlook.',crControls(crField('growth','Annual growth (%)',0,60)+crField('profit','Gross margin (%)',0,80)+crField('rate','Loaded rate ($/h)',10,250)+crField('crew','Field employees',1,200)));
 case 'monthly':return crWorkbook(1,'Monthly Forecast');
 case 'close':return panel('October 2026 close','Review each item and record completion for this session.','Review|Owner|Status',[['Billing','billing','Project controls'],['WIP','wip','Controller'],['Receivables','receivables','Credit manager'],['Payables','payables','Accounts payable'],['Budget variance','budget','Finance']].map(([label,key,owner])=>['<button class="cr-open" data-go="'+key+'">'+label+'</button>',owner,crAction('close'+key,'Sign off','Signed off')]));
 case 'mine':
 case 'jobforecast':return panel(id==='mine'?'Jordan Lee · assigned jobs':'Job forecasts','Open Budget & EAC in the job book to revise cost to complete.','Project|Cost to date|Cost to complete|Estimated final cost|Projected profit',jobs.map(p=>{const etc=crEstimates[p.id]??Math.max(0,Math.round(p.contract*(1-p.margin/100))-p.cost);return [crOpen(p),money(p.cost),money(etc),money(p.cost+etc),money(p.contract-p.cost-etc)]}));
 }
}

// Entry points called by the workspace page.
Object.assign(window, { drawModules, crModuleView });

"use strict";
// The queue and its history are separate from the frozen DMS snapshot.
mem.ops = store.get(K('ops'), {});
const dealerWork = STORES.flatMap((s,i)=>{
  const rows=[];
  const random=rng('operations:'+s.slug);
  const add=(area,source,title,owner,due,reference,facts,steps,link)=>{
    const id=String(101+i)+'-'+String(1001+rows.length);
    rows.push({id,s,area,source,title,owner,due,reference,facts,steps,link});
  };
  const n=Math.max(1,Math.round(s.cit/(s.asp*.9)));
  const shares=Array.from({length:n},()=>btw(random,.68,1.32));
  const base=sum(shares);
  let left=s.cit;
  shares.forEach((share,j)=>{
    const balance=j===n-1?left:Math.round(share*s.cit/base);
    left-=balance;
    const days=j?Math.max(1,Math.floor(random()*s.citOld)):s.citOld;
    const lender=pick(random,['Juniper Auto Finance','Vista Valley Credit','Pioneer Road Bank']);
    const hold=pick(random,['Missing lienholder endorsement','Proof of insurance outstanding','Trade payoff mismatch','Unsigned delivery form','Odometer discrepancy']);
    add('Funding','sales',hold,'F&I manager',5-days,'CIT-'+(41000+i*100+j),
      {'Unfunded balance':money(balance),'Lender':lender,'Delivered':fmtDate(daysAgo(days)),'In transit':days+' days','Store CIT':money(s.cit),'Escalation':'5 days after delivery'},
      ['Match the buyer’s order to the signed retail contract','Reconcile the funding hold with '+lender,'Verify the deposit against the funding advice']);
    Object.assign(rows.at(-1), {balance,lender,days});
  });
  for(let j=0;j<s.openSched;j++){
    const schedule=['Bank reconciliation','Warranty receivables','Parts clearing','Vehicle receivables','Floorplan payable','Payroll accruals'][j]||('Clearing account '+(j+1));
    const gl=Math.round(btw(random,51000,210000)),diff=Math.round(btw(random,390,3900));
    add('Close','financials',schedule,'Controller',i%3-1,'GL-'+(3200+j),
      {'Period':'Oct 2026','Ledger':money(gl),'Subledger':money(gl-diff),'Unreconciled':money(diff),'Prepared by':'Store accounting','Review':'Controller'},
      ['Identify the unmatched posting for '+money(diff),'Match the source document and reconcile cutoff','Record the adjusting entry reference and controller sign-off']);
  }
  add('Compliance','command','Title packet review','Title clerk',i%9-3,'TTL-'+(5900+i),
    {'Delivery state':STATES[s.state],'Delivered':fmtDate(daysAgo(17-i%9)),'Exception':'Lien release pending','Queue':'Trade-in titles','Policy':'14-day internal review','Evidence':'Payoff confirmation'},
    ['Verify payoff amount and receipt','Match lien release to trade VIN','Confirm filing receipt and archive title packet']);
  add('Compliance','security','Quarterly system access review','Compliance lead',i%13+1,'IAM-'+(5100+i),
    {'DMS':'CDK','Headcount':num(s.headcount),'Review sample':num(Math.ceil(s.headcount*.2))+' accounts','Period':'Q4 2026','Scope':'Manager permissions','Evidence':'HR roster and access log'},
    ['Match active accounts to the payroll roster','Review manager overrides and departed users','Document exceptions and obtain GM approval']);
  for(let j=0;j<3;j++){
    const hours=+(btw(random,1,6)).toFixed(1), parts=Math.round(btw(random,130,1200));
    const repair=['Cooling system','Electrical diagnosis','Suspension'][j];
    add('Warranty','fixed',repair+' claim','Service director',i%7+j-3,'RO-'+(16000+i*100+j),
      {'Claim':money(hours*s.elrPosted+parts),'Labor':hours+' h × '+money(s.elrPosted),'Parts':money(parts),'OEM':s.brand,'Store rejection rate':pct(s.warrRej),'Return reason':['Missing test result','Labor code mismatch','Missing parts invoice'][j]},
      ['Match technician notes to the repair order','Correct the return reason and attach supporting evidence','Verify OEM resubmission receipt']);
  }
  const u=UNITS.filter(u=>u.store===s.slug).sort((a,b)=>b.days-a.days)[0];
  add('Floorplan','inventory',u.year+' '+u.model,'Inventory director',90-u.days,u.stock,
    {'Age':u.days+' days','List price':money(u.price),'Cost':money(u.cost),'Holding cost':money(holdDay(u))+'/day','Next 30 days':money(holdDay(u)*30),'Margin after carry':money(u.price-u.cost-holdDay(u)*u.days)},
    ['Verify current wholesale bid and retail comparables','Compare transfer cost to another 30 days of carry','Record a price change, transfer or wholesale decision'],'unit:'+u.stock);
  add('Incentives','oem','Q4 co-op reimbursement','Marketing director',56,'COOP-'+(2610+i),
    {'Allocation':money(s.oem.coop),'Used':pct(s.oem.coopUsed),'Available':money(s.oem.coop*(1-s.oem.coopUsed)),'Program':s.oem.program,'Quarter':'Q4','Expiration':'Dec 31, 2026'},
    ['Match approved creative with proof of placement','Reconcile vendor invoices to the unused allocation','Record the OEM claim number']);
  add('Staffing','people','Technician coverage','General manager',i%7+1,'HR-'+(2600+i),
    {'Technician turnover':pct(turn(s,'Technicians')),'Certified technicians':pct(s.certTechs),'Efficiency':pct(s.techEff),'Open roles':num(s.openReqs),'Hours per repair':s.hpr.toFixed(2),'Absorption':pct(s.absorption)},
    ['Review booked hours against staffed bays','Identify certification gaps by shift','Approve the training and hiring plan']);
  add('Lead response','leads',s.leadsDisconnected?'Restore CRM feed':'Internet lead coverage','BDC manager',s.leadResp>15||s.leadsDisconnected?-1:3,'CRM-'+(2700+i),
    s.leadsDisconnected?{'CRM':'Disconnected','Coverage':s.city,'Source':'Internet leads'}:
    {'First response':Math.round(s.leadResp)+' min','Target':'15 min','Annual leads':num(s.leadsYr),'Appointment':pct(s.apptRate),'Show':pct(s.showRate),'Close':pct(s.closeRate)},
    s.leadsDisconnected?['Verify CRM authorization','Run a sample import','Reconcile the missing period']:['Sample after-hours response times','Review missed appointments and follow-up owners','Approve response coverage for the next seven days']);
  return rows;
});

const dealerVisible=()=>dealerWork.filter(x=>(role().tabs.includes(x.source)||(x.area==='Funding'&&role().tabs.includes('financials')))&&inScope(x.s.slug));
const dealerStatus=x=>mem.ops[x.id]?.status||'Open';
const dealerOwner=x=>mem.ops[x.id]?.owner||x.owner;
const dealerLate=x=>x.due<0&&dealerStatus(x)!=='Resolved';
function dealerAudit(){
  return dealerVisible().flatMap(x=>mem.ops[x.id]?.log||[]).sort((a,b)=>b.t-a.t);
}
const fundingBands=['1–5 days','6–10 days','11+ days'];
const fundingAge=x=>fundingBands[x.days>10?2:x.days>5?1:0];
function dealerResetFilters(){
  for(const k of ['ops','opsStore','opsOwner','opsAge','opsLender','opsQuery'])delete st.filt[k];
  st.page.ops=0;
}
function dealerFundingBridge(){
  const all=dealerVisible().filter(x=>x.area==='Funding');
  const value=rows=>sum(rows,x=>x.balance);
  const byLender=[...new Set(all.map(x=>x.lender))].sort();
  const drill=(rows,lender,age='')=>rows.length?
    '<button class="btn sm" data-funding-lender="'+esc(lender)+'" data-funding-age="'+age+'" aria-label="Review '+(lender||'all lenders')+' '+(age||'all ages')+' '+money(value(rows))+'">'+money(value(rows))+'</button>':'—';
  const grid=table('citBridge',[...byLender,''],[
    {h:'Lender',ent:1,v:l=>esc(l||'All lenders')},
    ...fundingBands.map(age=>({h:age,num:1,v:l=>drill(all.filter(x=>(!l||x.lender===l)&&fundingAge(x)===age),l,age)})),
    {h:'Balance',num:1,v:l=>drill(all.filter(x=>!l||x.lender===l),l)}
  ],{label:'Contract balances by age and lender'});
  const stale=all.filter(x=>x.days>10),waiting=stale.filter(x=>dealerStatus(x)!=='Resolved');
  return '<div class="section"><div class="panel-head"><h2>Funding by lender</h2><span class="count">'+num(all.length)+' contracts · '+fmtDate(TODAY)+'</span></div>'+
    '<p class="desc">'+money(value(stale))+' over 10 days · '+money(value(waiting))+' awaiting review. Select a balance to inspect the contracts. Reviews leave the DMS snapshot unchanged.</p>'+grid+'</div>';
}
function dealerRows(s){
  const rows=dealerVisible().filter(x=>!s||x.s===s);
  const area=st.tab.ops;
  return rows.filter(x=>!area||area==='All'||x.area===area)
    .filter(x=>!st.filt.ops||st.filt.ops==='Any status'||(st.filt.ops==='Overdue'?dealerLate(x):dealerStatus(x)===st.filt.ops))
    .filter(x=>!st.filt.opsOwner||dealerOwner(x)===st.filt.opsOwner)
    .filter(x=>!st.filt.opsLender||x.lender===st.filt.opsLender)
    .filter(x=>!st.filt.opsAge||(x.balance&&fundingAge(x)===st.filt.opsAge))
    .filter(x=>!st.filt.opsQuery||[x.reference,x.title,x.s.name,x.lender].join(' ').toLowerCase().includes(st.filt.opsQuery.toLowerCase()))
    .filter(x=>!st.filt.opsStore||s||x.s.slug===st.filt.opsStore);
}
function dealerDesk(s){
  const rows=dealerVisible().filter(x=>!s||x.s===s);
  const areas=['All',...new Set(rows.map(x=>x.area))];
  if(!areas.includes(st.tab.ops)) st.tab.ops='All';
  if(!scoped().some(x=>x.slug===st.filt.opsStore)) st.filt.opsStore='';
  const visible=dealerRows(s);
  const open=visible.filter(x=>dealerStatus(x)!=='Resolved');
  const late=open.filter(dealerLate);
  const funding=open.filter(x=>x.balance);
  const totals=[kpi('Outstanding',num(open.length),num(visible.length)+' reviews in view'),kpi('Overdue',num(late.length),'As of Nov 5'),kpi('Due today',num(open.filter(x=>!x.due).length),'Pending review'),
    funding.length?kpi('Pending funding review',big(sum(funding,x=>x.balance)),num(funding.length)+' contracts'):kpi('Resolved',num(visible.length-open.length),'In this browser')];
  const labels={ops:'Status',opsStore:'Store',opsOwner:'Reviewer',opsLender:'Lender',opsAge:'Contract age'};
  const choices=(rows,fn,label)=>[['',label],...[...new Set(rows.map(fn).filter(Boolean))].sort().map(t=>[t,t])];
  const select=(key,options)=>'<select class="input" aria-label="'+labels[key]+'" data-desk-filter="'+key+'">'+options.map(([v,label])=>'<option value="'+esc(v)+'" '+(st.filt[key]===v?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
  if(st.page.ops*10>=visible.length) st.page.ops=0;
  const cards=visible.length?table('ops',visible,[
    {h:'Review',k:'t',sv:x=>x.title,v:x=>'<button class="btn sm" data-go="review:'+x.id+'">'+esc(x.reference)+'</button><span class="tsub">'+esc(x.title)+(x.balance?' · '+esc(x.lender)+' · '+money(x.balance):'')+'</span><span class="tsub">'+esc(x.s.name)+'</span>',ent:1},
    {h:'Due',k:'due',sv:x=>x.due,v:x=>fmtDate(daysAgo(-x.due)).split(',')[0]+'<span class="tsub">'+(dealerLate(x)?badge('danger',-x.due+'d late'):esc(dealerStatus(x)))+'</span>'},
    {h:'Workstream',k:'a',sv:x=>x.area,v:x=>esc(x.area)+'<span class="tsub">'+esc(dealerOwner(x))+'</span>',opt:1},
    {h:'Evidence',k:'e',sv:x=>x.balance||0,v:x=>esc(Object.values(x.facts)[0])+'<span class="tsub">'+esc(Object.keys(x.facts)[0])+'</span>',opt:1},
    {h:'Status',k:'s',sv:dealerStatus,v:x=>badge(dealerStatus(x)==='Resolved'?'success':'info',dealerStatus(x)),opt:1}
  ],{per:10,def:{k:'due',d:1},go:x=>'review:'+x.id,quiet:1,label:'Operations reviews'}):'<p class="panel">No reviews match this selection. <button class="btn sm" data-desk-clear>Clear filters</button></p>';
  return '<div class="tabs" style="flex-wrap:wrap;gap:4px 18px">'+areas.map(a=>'<button class="'+(st.tab.ops===a?'on':'')+'" data-desk-area="'+a+'">'+esc(a)+'</button>').join('')+'</div>'+
    '<div class="toolbar">'+(s?'':select('opsStore',[['','All stores in scope'],...scoped().map(x=>[x.slug,x.name])]))+select('ops',['Any status','Open','Overdue','In review','Escalated','Resolved'].map(v=>[v,v]))+
    select('opsOwner',choices([...dealerWork,{owner:'Regional VP'},{owner:'Compliance lead'}],x=>x.owner,'All reviewers'))+
    (st.tab.ops==='Funding'?select('opsLender',choices(dealerWork,x=>x.lender,'All lenders'))+select('opsAge',[['','All ages'],...fundingBands.map(a=>[a,a])]):'')+
    '</div><form class="toolbar" id="dealer-search"><input type="search" placeholder="Reference, store or issue" aria-label="Reference, store or issue" class="input" style="min-width:0;max-width:100%" maxlength="80" name="query" value="'+esc(st.filt.opsQuery)+'"><button class="btn">Search</button><button class="btn" type="button" data-desk-clear>Reset</button></form><div class="toolbar"><button class="btn" data-desk-export '+(visible.length?'':'disabled')+'>Export CSV</button></div>'+
    '<div class="kpis">'+totals.join('')+'</div><div class="section">'+cards+'</div><p class="desc">Review decisions stay in this browser. The original accounting snapshot remains available for comparison.</p>';
}
PAGES.operations=()=>heading('Operations desk','Review deadlines, reconcile contracts and assign exceptions across the group.')+scopeBar()+dealerDesk();
PAGES.review=id=>{
  const x=dealerVisible().find(x=>x.id===id);
  const back='<button class="btn sm" data-go="operations">← Operations desk</button>';
  if(!x)return back+'<p>Review outside the current scope.</p>';
  const item=mem.ops[id]||{};
  const owners=[...new Set([x.owner,'General manager','Controller','Regional VP','Compliance lead'])];
  return back+heading(esc(x.title),esc(x.s.name)+' · '+x.reference+' · '+esc(x.area))+
    '<div class="grid"><section class="panel c6"><div class="panel-head"><h2>Source record</h2>'+badge(dealerLate(x)?'warning':'info',dealerStatus(x))+'</div>'+
    '<div class="facts">'+Object.entries({...x.facts,'Due date':fmtDate(daysAgo(-x.due))}).map(([k,v])=>'<div class="fact"><div class="k">'+esc(k)+'</div><div class="v" style="font-size:15px">'+esc(v)+'</div></div>').join('')+'</div>'+
    '<div class="section toolbar"><button class="btn sm" data-go="'+(x.link||(role().tabs.includes(x.source)?x.source:'financials'))+'">'+(x.link?'View vehicle':esc(TABS[role().tabs.includes(x.source)?x.source:'financials'].label))+' →</button>'+(role().tabs.includes('stores')||role().tabs.includes('command')?'<button class="btn sm" data-go="store:'+x.s.slug+':ops">Store reviews</button>':'')+'</div>'+
    '<h2>Activity</h2>'+(item.log||[]).map(l=>'<p class="desc">'+esc(l.at)+' · '+esc(l.role)+'<br>'+esc(l.a)+'<br>'+esc(l.note)+'</p>').join('')+'<p class="desc">Opened from the '+esc(TABS[x.source].label)+' snapshot.</p></section>'+
    '<form class="panel c6" id="dealer-review"><h2>Review checklist</h2>'+x.steps.map((step,j)=>'<label class="list-row" style="cursor:pointer"><input name="step" value="'+j+'" type="checkbox" '+(item.steps?.includes(String(j))?'checked':'')+'>'+esc(step)+'</label>').join('')+
    '<label class="desc" style="display:block">Assigned to<select name="owner" class="input" style="display:block;width:100%;min-width:0">'+owners.map(o=>'<option '+(dealerOwner(x)===o?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>'+
    '<label class="desc" style="display:block">Decision note<textarea name="note" class="input" maxlength="500" style="min-width:0" placeholder="Add evidence or explain a handoff"></textarea></label>'+
    '<div class="toolbar"><button class="btn" value="In review">Save progress</button><button class="btn" value="Escalated">Escalate</button><button class="btn primary" value="Resolved">Resolve</button></div>'+
    '<p class="desc">Resolution requires all three checks and a note. Save progress to reopen a review. No external systems are updated.</p></form></div>';
};
document.addEventListener('submit',e=>{
  if(e.target.id==='dealer-search'){
    e.preventDefault();st.filt.opsQuery=e.target.elements.query.value.trim();st.page.ops=0;render();return;
  }
  if(e.target.id!=='dealer-review')return;
  e.preventDefault();
  const x=dealerVisible().find(x=>x.id===st.param);
  if(!x)return;
  const form=new FormData(e.target),steps=form.getAll('step'),owner=form.get('owner'),note=form.get('note').trim(),status=e.submitter?.value||'In review';
  if(status==='Resolved'&&steps.length!==x.steps.length)return toast('Complete every checklist item first.');
  if(status!=='In review'&&!note){e.target.elements.note.focus();return toast('Add a decision note first.');}
  const entry={t:Date.now(),at:nowStr(),u:presenter()||'Guest',role:role().label,a:status+' · '+owner+' · '+steps.length+'/3 checks',o:x.reference,src:'This browser',note};
  mem.ops[x.id]={status,steps,owner,log:[entry,...(mem.ops[x.id]?.log||[])]};
  store.set(K('ops'),mem.ops);
  st.page.ops=0;render();toast('Review updated in the demo.');
});
document.addEventListener('change',e=>{
  const key=e.target.dataset.deskFilter;
  if(key){st.filt[key]=e.target.value;st.page.ops=0;render();}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-funding-lender')){
    dealerResetFilters(); st.tab.ops='Funding';
    st.filt.opsAge=b.dataset.fundingAge; st.filt.opsLender=b.dataset.fundingLender;
    nav('operations');return;
  }
  if(b.hasAttribute('data-desk-export')){
    const rows=dealerRows(st.route==='store'?S[st.param]:null);
    const lines=[['Store','Reference','Area','Title','Owner','Due','Status','CIT balance','Lender','Age (days)'],...rows.map(x=>[x.s.name,x.reference,x.area,x.title,dealerOwner(x),fmtDate(daysAgo(-x.due)),dealerStatus(x),x.balance||'',x.lender||'',x.days||''])];
    const csv=lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='suncrest-reviews.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
  }
  if(b.dataset.deskArea||b.hasAttribute('data-desk-clear')){
    st.tab.ops=b.dataset.deskArea||'All';st.page.ops=0;
    delete st.filt.opsAge;delete st.filt.opsLender;
    if(!b.dataset.deskArea||b.hasAttribute('data-desk-open'))dealerResetFilters();
    if(b.hasAttribute('data-desk-open')){st.filt.ops='';st.filt.opsStore='';nav('operations');}
    else render();
  }
});
function dealerShortcut(route){
  const area=({command:'All',financials:'Funding',sales:'Funding',inventory:'Floorplan',fixed:'Warranty',leads:'Lead response',people:'Staffing',oem:'Incentives',security:'Compliance',stores:'All'})[route];
  if(!area)return '';
    const rows=dealerVisible().filter(x=>area==='All'||x.area===area);
    if(!rows.length)return '';
    const open=rows.filter(x=>dealerStatus(x)!=='Resolved');
    const bar='<div class="toolbar"><button class="btn sm" data-desk-open data-desk-area="'+area+'">'+(area==='All'?'Operations desk':area+' reviews')+' →</button><span class="count">'+open.length+' open · '+open.filter(dealerLate).length+' overdue</span></div>';
  return bar;
}

// Entry points called by the workspace page.
Object.assign(window, { dealerAudit, dealerFundingBridge, dealerShortcut });

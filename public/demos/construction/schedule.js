// Synthetic contract book. No company records or ledger connections.
function mountSchedule(host,projects,billings,initial){
 const round=Math.round, fmt=v=>v<0?'('+(-v).toLocaleString('en-US')+')':v===0?'—':v.toLocaleString('en-US');
 const pct=v=>(v*100).toFixed(2)+'%';
 const names=['Juniper','Slate Hill','Mesa','Falcon','Cedar Ridge','Sandstone','Granite','Pinecrest','Lakeshore','Briar','Highland','Ridgeline'];
 const scopes=['Medical Pavilion','School Expansion','Research Labs','Data Center','Distribution Hub','Community College','Civic Plaza','Water Plant','Hotel Renovation','Transit Center'];
 const managers=['Jordan Lee','Morgan Ellis','Sam Carter','Casey Ross','Ari West','Taylor Beck'];
 let seed=7213;
 const random=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
 const book=Array.from({length:120},(_,i)=>{
   const p=projects[i],closed=p?p.progress===100:i%5===0;
   const year=i%4===0?2025:2026;
   const contract=p?.contract??(125+random(4200))*1000;
   const total=p?round(p.cost*100/p.progress):round(contract*(i%19===0?1.04:(67+random(24))/100));
   const cost=p?.cost??(closed?total:round(total*(9+random(87))/100));
   const billed=p?(billings[p.id]??contract):closed?contract:Math.min(contract,round(contract*cost/total*(.86+random(39)/100)));
   const start=year===2025?0:1+random(6),end=closed?7+random(4):11+random(10);
   const change=round(contract*random(12)/100);
   return {id:'CR'+String(year).slice(2)+String(i+1).padStart(4,'0'),year,name:p?.name??names[i%12]+' '+scopes[Math.floor(i/12)],pm:p?.pm??managers[random(6)],contract,change,total,cost,billed,start,end,original:p?p.margin/100:(16+random(18))/100,prior:year===2025?(12+random(42))/100:0};
 });
 const edits=new Map();
 function row(j,m){
   const f=m===0?j.prior:j.prior+(1-j.prior)*Math.max(0,Math.min(1,(m-j.start+1)/(Math.min(10,j.end)-j.start+1)));
   const cost=round(j.cost*f),billed=round(j.billed*f);
   const closed=m>=j.end;
   const etc=closed?0:edits.get(j.id+'-'+m)??j.total-cost;
   const total=cost+etc;
   const progress=closed?1:total?round(cost/total*10000)/10000:0;
   const earned=round(j.contract*progress);
   const gp=earned-cost;
   return {...j,cost,billed,closed,etc,total,progress,earned,gp,margin:1-total/j.contract,under:Math.max(0,earned-billed),over:Math.min(0,earned-billed),backlog:j.contract-earned,toBill:j.contract-billed};
 }
 const list=book.map(j=>({j,prior:row(j,0)}));
 let month=10,mode=initial,status='',query='',pm='',detail='',sort='',direction=1;
 const cols={year:'Job yr',id:'Job #',name:'Contract',contract:'Contract value',cost:'Cost to date',etc:'Est. cost to complete',total:'Total est. costs',progress:'% complete',earned:'Earned to date',gp:'Gross profit (loss)',margin:'Current GP %',original:'Original GP %',billed:'Billings to date',under:'Asset · underbilled',over:'Liability · overbilled',backlog:'Revenue backlog',toBill:'Remaining to bill',pm:'Manager',yrRev:'YTD revenue',yrCost:'YTD costs',yrGP:'YTD gross profit',moRev:'Month revenue',moCost:'Month costs',moGP:'Month gross profit'};
 const schedule=Object.keys(cols).slice(0,18);
 const project=['year','id','name','contract','cost','etc','total','progress','earned','gp','margin','original','yrRev','yrCost','yrGP','moRev','moCost','moGP'];
 const textKeys=['name','id','pm','year'],ratios=['margin','original','progress'];
 const display=(r,k)=>textKeys.includes(k)?r[k]:ratios.includes(k)?pct(r[k]):fmt(r[k]);
 function total(rows){
   const t={};for(const k in cols)if(!textKeys.includes(k))t[k]=rows.reduce((v,r)=>v+r[k],0);
   t.margin=t.contract?1-t.total/t.contract:0;t.progress=t.total?t.cost/t.total:0;
   t.original=t.contract?rows.reduce((v,r)=>v+r.contract*r.original,0)/t.contract:0;
   return t;
 }
 const periods=['July','August','September','October'];
 const nav={schedule:'WIP schedule',projects:'Project schedule',earnings:'Earnings'};
 const checks={'':'All jobs',open:'In progress',closed:'Completed',under:'Underbilled',over:'Overbilled',loss:'Projected loss',fade:'Margin fade'};
 host.innerHTML='<div class="ws-tools"><div class="ws-nav">'+Object.entries(nav).map(([k,v])=>'<button data-mode="'+k+'">'+v+'</button>').join('')+'</div><select id="ws-month" aria-label="Schedule month">'+periods.map((n,i)=>'<option value="'+(7+i)+'" '+(i===3?'selected':'')+'>'+n+' 2026</option>').join('')+'</select></div>'+
 '<div class="ws-tools"><input type="search" placeholder="Find job number or contract" aria-label="Search jobs"><select aria-label="Job filter" id="ws-status">'+Object.entries(checks).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><select aria-label="Manager" id="ws-pm"><option value="">All managers</option>'+managers.map(n=>'<option>'+n+'</option>').join('')+'</select><button data-clear>Clear filters</button><button data-download>Export CSV ↓</button></div><div id="ws-result"></div>';
 const view=host.querySelector('#ws-result');
 let exportData=[];
 function report(){
   const rows=list.map(({j,prior})=>{
     const r=row(j,month),prev=row(j,month-1);
     return {...r,prior,yrRev:r.earned-prior.earned,yrCost:r.cost-prior.cost,yrGP:r.gp-prior.gp,moRev:r.earned-prev.earned,moCost:r.cost-prev.cost,moGP:r.gp-prev.gp};
   }).filter(r=>(!pm||r.pm===pm)&&(r.id+' '+r.name+' '+r.pm).toLowerCase().includes(query)&&(!status||({open:!r.closed,closed:r.closed,under:r.under>0,over:r.over<0,loss:r.margin<0,fade:r.margin<r.original})[status]));
   if(sort)rows.sort((a,b)=>direction*(typeof a[sort]==='string'?a[sort].localeCompare(b[sort]):a[sort]-b[sort]));
   const closed=rows.filter(r=>r.closed),open=rows.filter(r=>!r.closed),all=total(rows);
   const date=periods[month-7]+' 2026';
   const source=document.querySelector('.source-status');
   if(source)source.textContent=date+(month===10?' · Projected month-end positions':' · Synthetic month-end close');
   const target=round(all.billed*.10);
   const group=[['Jobs in progress',open],['Jobs completed this year',closed]];
   const kpis=[['Contract value',all.contract],['Gross profit earned',all.gp],['Underbillings',all.under],['Overbillings',all.over]];
   const keys=mode==='schedule'?schedule:project;
   let body='';
   if(mode==='earnings'){
    const prior=total(rows.map(r=>r.prior)),before=total(closed),active=total(open);
    const ledger=[['Contracts completed',before.earned,before.cost],['Contracts in progress',active.earned,active.cost],['Less prior years',-prior.earned,-prior.cost],['Current year',all.yrRev,all.yrCost],['Unallocated job costs',0,round(all.yrCost*.003)],['Trial balance',all.yrRev,all.yrCost+round(all.yrCost*.003)],['Current month only',all.moRev,all.moCost]];
    exportData=[['Earnings · '+date,'Revenue earned','Cost of revenue','Gross profit'],...ledger.map(([label,r,c])=>[label,r,c,r-c])];
    body='<div class="ws-scroll"><table><thead><tr>'+exportData[0].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+exportData.slice(1).map(([l,...v])=>'<tr><th>'+l+'</th>'+v.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Illustrative trial balance includes unallocated costs of 0.30% of year-to-date job costs. Figures follow the current filters.</p>';
   }else{
    exportData=[['Period','Status',...keys.map(k=>cols[k])]];
    const totals=(label,t)=>'<tr class="ws-total"><th colspan="3">'+label+'</th>'+keys.slice(3).map(k=>'<td>'+(k==='pm'?'':display(t,k))+'</td>').join('')+'</tr>';
    body='<div class="ws-scroll" tabindex="0" role="region" aria-label="Job schedule"><table><thead><tr>'+keys.map(k=>'<th><button data-sort="'+k+'">'+cols[k]+(sort===k?(direction===1?' ↑':' ↓'):'')+'</button></th>').join('')+'</tr></thead><tbody>';
    for(const [label,set] of group){
      if(!set.length)continue;
      body+='<tr class="ws-group"><th colspan="3">'+label+' · '+set.length+'</th><td colspan="'+(keys.length-3)+'"></td></tr>';
      for(const r of set){
        exportData.push([date,label,...keys.map(k=>ratios.includes(k)?pct(r[k]):r[k])]);
        body+='<tr>'+keys.map(k=>'<td>'+(k==='name'?'<button data-job="'+r.id+'">'+r.name+'</button>':display(r,k))+'</td>').join('')+'</tr>';
      }
      body+=totals('Subtotal · '+set.length+' jobs',total(set));
    }
    body+='</tbody><tfoot>'+totals('Grand total · '+rows.length+' jobs',all)+'</tfoot></table></div>';
   }
   const r=rows.find(x=>x.id===detail);
   host.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
   view.innerHTML='<div class="ws-metrics">'+kpis.map(([k,v])=>'<div>'+k+'<strong>'+fmt(v)+'</strong></div>').join('')+'</div>'+
    '<div class="ws-paper"><h2>Canyon Ridge Construction</h2><p>'+nav[mode]+' · '+date+' · '+rows.length+' of 120 jobs · USD</p>'+
    (r?detailView(r):'')+body+'<p>Net earned less billed <b>'+fmt(all.earned-all.billed)+'</b> · Overbilling target (10% of billings) <b>'+fmt(target)+'</b> · Shortfall <b>'+fmt(Math.max(0,target+all.over))+'</b></p>'+
    '<details><summary>Calculation notes</summary><p>Estimated cost equals cost incurred plus cost to complete. Completion is cost divided by estimated cost, rounded to four decimals. Earned revenue is contract value times completion rounded to whole dollars. Negative billing positions are liabilities. Current margin uses estimated final cost. Select a contract to test a revised cost estimate for this month only. Edits apply to this session.</p></details></div>';
 }
 function detailView(r){
   const j=book.find(x=>x.id===r.id);
   const months=Array.from({length:month},(_,k)=>{
     const end=row(j,k+1),prev=row(j,k);
     return '<tr><td>'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'][k]+'</td>'+[end.earned-prev.earned,end.cost-prev.cost,end.gp-prev.gp,end.billed-prev.billed,end.earned-end.billed].map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>';
   }).join('');
   return '<div class="ws-focus"><button data-dismiss>Close ×</button><h3>'+r.id+' · '+r.name+'</h3><p>'+r.pm+' · Original contract $'+fmt(r.contract-r.change)+' · Signed changes $'+fmt(r.change)+' · Projected GP '+pct(r.margin)+'</p>'+
    (r.closed?'Completed contract': '<form id="ws-revision"><label>Cost to complete ($) <input required type="number" min="0" max="99999999" value="'+r.etc+'"></label><button>Recalculate</button><button type="button" data-restore>Restore estimate</button></form>')+
    '<p>Cost to date '+fmt(r.cost)+' · Earned '+fmt(r.earned)+' · Billed '+fmt(r.billed)+' · Remaining to bill '+fmt(r.toBill)+'</p><details><summary>Monthly activity · 2026</summary><div class="ws-history"><table><thead><tr><th>Month</th><th>Earned</th><th>Cost</th><th>GP</th><th>Billed</th><th>Closing position</th></tr></thead><tbody>'+months+'</tbody></table></div></details></div>';
 }
 host.oninput=e=>{if(e.target.type==='search'){query=e.target.value.trim().toLowerCase();report()}};
 host.onchange=e=>{if(e.target.tagName!=='SELECT')return;if(e.target.id==='ws-month')month=+e.target.value;if(e.target.id==='ws-status')status=e.target.value;if(e.target.id==='ws-pm')pm=e.target.value;report()};
 host.onsubmit=e=>{e.preventDefault();e.stopPropagation();edits.set(detail+'-'+month,+e.target.querySelector('input').value);report()};
 host.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.type==='submit'&&b.form)return;
   const d=b.dataset;
   if(d.mode)mode=d.mode;
   if(d.sort){direction=sort===d.sort?-direction:1;sort=d.sort}
   if(d.job)detail=d.job;
   if('dismiss'in d)detail='';
   if('restore'in d)edits.delete(detail+'-'+month);
   if('clear'in d){pm=query=status=sort=detail='';host.querySelectorAll('input[type=search],#ws-status,#ws-pm').forEach(x=>x.value='')}
   if('download'in d){
    const csv=exportData.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=mode+'-2026-'+month+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
   }
   report();
   if(d.job)view.querySelector('.ws-focus')?.scrollIntoView({block:'nearest'});
 };
 report();
}

// Entry points called by the workspace page.
Object.assign(window, { mountSchedule });

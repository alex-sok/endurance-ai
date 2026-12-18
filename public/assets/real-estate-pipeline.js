import {dealCashFlow} from './real-estate-cashflow.js';
import {dealInbox,qualifies} from './chat-scenarios.js';
import {memos,buildMemo} from './real-estate-memos.js';
import {compact,downloadCsv,escapeHtml as esc,link,money,number,pct,ratio,stats,table,title} from './real-estate-ui.js';

const markets='Charlotte, NC|Raleigh, NC|Tampa, FL|Orlando, FL|Jacksonville, FL|Miami, FL|Phoenix, AZ|Mesa, AZ|Chandler, AZ|Atlanta, GA|Savannah, GA|Austin, TX|San Antonio, TX|Dallas, TX|Houston, TX|Fort Worth, TX|Tucson, AZ|Greensboro, NC|Durham, NC|El Paso, TX'.split('|');
const owners=['Nora Bell','Emery Cole','Clark Avery','Alex Ruiz','Taylor Quinn','Rowan Yang','Ash Miller','Jamie Lane'];
const brokers=['Ember Ridge','Tidal','Granite Row','Waypoint','Elmstead','Hearth','Rainier','Quarry Hill','Cordova','Cypress','Suncrest','Red Willow','Keystone','Meadowbrook','Aspen','Ivory Rock'];
const prefixes='Oakwood Bayview Palisade Redwood Conifer Fairmont Camden Briarwood Beacon Arbordale Sage Oakmont Sunset Brixton Camdenhill Birch Cedar Pinecrest Stone Oakridge Hazel Willow Summit Fieldstone Pecan Ashford Driftwood Fern Copper Meridian Northgate'.split(' ');
const places='Terrace Point River Landing Creek Hill Harbor Heights Junction Springs Bluff Park Heightside Trail Ridge Bend Glen Brook Village Meadow Hollow Quay Lake Valley Crossing Garden Prairie Cove Knoll Bluffside Mesa Canyon Path Row Orchard Crest Wells District Basin Strand Grove'.split(' ');
const sources=['Broker auction','Direct owner','Operating partner','Broker exclusive','Loan sale'];
export const stages=['Inbox','Screened','Underwriting','LOI','Diligence','Committee','Closed','Lost','Passed'];
const archived=['Closed','Passed','Lost'];
const reference=Date.UTC(2026,11,11);
const day=offset=>new Date(reference+offset*86400000).toISOString().slice(0,10);
let seed=92455;
const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const pick=list=>list[rand(list.length)];
const reasons=d=>[
  d[3]==='Office'&&'Office is outside the mandate',
  d[5]<15&&'Below $15M minimum',d[5]>35&&'Above $35M maximum',
  d[6]<1.25&&'Coverage below 1.25×',d[7]<88&&'Occupancy below 88%'
].filter(Boolean);
export const deals=[...dealInbox];
export const details={};
function termSheet(d){
  const [id,name,market,type,sizeK,price,dscr,occupancy]=d;
  const mf=type==='Multifamily',ask=Math.round(price*1e6),count=mf?sizeK:sizeK*1000;
  const noi=Math.round(ask*.0375*dscr),cost=Math.round(noi*(mf?.61+rand(20)/100:.22+rand(18)/100));
  const taxes=Math.round(cost*.42),insurance=Math.round(cost*.17),egi=noi+cost,gross=Math.round(egi*100/occupancy);
  const hit=Math.round(noi*(10+rand(14))/100);
  const actions=mf?[
    ['Property tax reset','Reassess the tax basis using the county sales ratio and parcel record.'],
    ['Concessions and bad debt','Trace concessions to signed leases and reconcile write-offs to deposits.'],
    ['Wind and flood insurance','Obtain a binding renewal quote and inspect deductible exposure.']
  ]:[
    ['Anchor tenant default','Review rollover, estoppels and parent guaranties for the largest lease.'],
    ['CAM recovery shortfall','Reconcile expense caps and exclusions to prior-year reimbursements.'],
    ['Downtime at renewal','Price replacement leasing commissions and downtime for the next expirations.']
  ];
  const [scenario,risk]=pick(actions),capex=Math.round(count*(mf?1200+rand(4000):1+rand(4)));
  const unit=mf?'unit':'sf',size=number(count)+' '+(mf?'units':'sf');
  const input={id,name,market,type,count,unit,size,ask,dscr,occupancy,capex,hit,scenario,risk,
    growth:(20+rand(26))/1000,exit:Math.round((noi/ask+.001+rand(6)/1000)*10000)/10000,
    reserve:Math.round(count*(mf?300:.32)),rent:'Modeled gross rent of '+money(gross/count/(mf?12:1))+' per '+unit+(mf?' per month':' annually')+' before '+(100-occupancy)+'% vacancy. Validate this against signed leases.',
    revenue:[['Gross scheduled rent',gross],['Vacancy',egi-gross]],expenses:[['Property tax',taxes],['Insurance',insurance],['Management, maintenance and utilities',cost-taxes-insurance]],
    work:'Reserve '+money(capex)+' for '+(mf?'turnovers, common areas and building repairs.':'dock repairs, roof work and tenant improvements.'),
    requests:[['Asset management','Dec 15',risk,3500+rand(9)*500],['Engineering','Dec 18',mf?'Sample occupied and vacant homes and validate the turn budget.':'Inspect loading bays, clear heights and roof warranty.',6000+rand(7)*500],['Legal','Dec 21','Review title, access rights and permitted use in '+market+'.',4500]],
    summary:name+' in '+market+' offers '+size+' at '+money(ask/count)+' per '+unit+'. '+scenario+' could reduce annual NOI by '+money(hit)+', taking coverage to '+ratio((noi-hit)/(ask*.0375))+'. '+risk};
  const m=buildMemo(input);
  m.recommendation=m.irr<.12?'Reprice before submitting an offer':m.stressedCoverage<1.25?'Require downside protection before advancing':'Advance subject to confirmatory diligence';
  return m;
}
for(let i=0;i<1250;i++){
  let d=deals[i],age;
  if(!d){
    age=5+Math.floor((i-11)*340/1239);
    const market=pick(markets),type=pick(['Multifamily','Multifamily','Industrial','Industrial','Multifamily','Industrial','Office']);
    const mf=type==='Multifamily',size=mf?72+rand(151):65+rand(165);
    const price=+(size*(mf?135+rand(110):95+rand(115))/1000).toFixed(1);
    const name=prefixes[i%prefixes.length]+' '+places[Math.floor(i/prefixes.length)]+' '+pick(mf?['Flats','Residences','Apartments']:type==='Industrial'?['Trade Center','Logistics Park','Distribution']:['Plaza','Offices']);
    d=['D-'+(241+i),name,market,type,size,price,(108+rand(61))/100,80+rand(20),day(-age),''];
    d[9]=reasons(d).join('. ')||(mf?'Confirm monthly collections and unit renovation premiums.':'Obtain tenant financials and review lease rollover.');
    deals.push(d);
    if(qualifies(d))memos[d[0]]=termSheet(d);
  }else age=11-Number(d[8].slice(-2));
  const id=d[0], fit=qualifies(d);
  const phase=!fit?'Passed':i<11?([0,1,3].includes(i)?'Committee':'Screened'):age>105?(rand(12)===0?'Closed':'Lost'):
    age<15?pick(['Inbox','Screened','Underwriting']):age<45?pick(['Underwriting','LOI','Diligence','Lost']):pick(['Committee','LOI','Diligence','Lost']);
  const due=day(archived.includes(phase)?-age+(fit?80:0):rand(23)-Math.min(4,age));
  details[id]={owner:pick(owners),broker:pick(brokers)+' '+pick(['Advisors','Realty','Capital Markets']),source:i<11?'Broker exclusive':pick(sources),received:day(-age),due,age,phase,vintage:1974+rand(51)};
}
export const stage=(d,state)=>state.stages[d[0]]||details[d[0]].phase;
const nextStep={Inbox:'Confirm package',Screened:'Assign underwriting',Underwriting:'Review assumptions',LOI:'Submit terms',Diligence:'Resolve exceptions',Committee:'Schedule vote',Closed:'Complete handoff',Lost:'Review pricing gap',Passed:'Archive screen'};
const active=(d,state)=>!archived.includes(stage(d,state));
const labels={all:'All deals',active:'Active',qualified:'Meets mandate',late:'Past due',week:'Last five days',risk:'Stressed below 1.25×'};
const defaults={scope:'all',market:'',type:'',owner:'',stage:'',q:'',min:'',max:'',coverage:'',occ:'',sort:'Recent intake',page:0};
const matches=(d,state,f)=>{
  const [id,name,market,type,,ask,coverage,occ]=d,r=details[id];
  return (!f.stage||stage(d,state)===f.stage)&&(!f.market||market===f.market)&&(!f.type||type===f.type)&&(!f.owner||r.owner===f.owner)&&
    (!f.min||ask>=+f.min)&&(!f.max||ask<=+f.max)&&(!f.coverage||coverage>=+f.coverage)&&(!f.occ||occ>=+f.occ)&&
    (!f.q||[id,name,market,type,r.owner,r.broker,r.source].join(' ').toLowerCase().includes(f.q.trim().toLowerCase()))&&
    (f.scope==='all'||f.scope==='active'&&active(d,state)||f.scope==='qualified'&&qualifies(d)||f.scope==='week'&&r.age<5||f.scope==='late'&&active(d,state)&&r.due<day(0)||f.scope==='risk'&&memos[id]?.stressedCoverage<1.25);
};
function filtered(state){
 const f=state.filters;
 const rows=deals.filter(d=>matches(d,state,f));
 const sort={'Highest ask':(a,b)=>b[5]-a[5],'Highest IRR':(a,b)=>(memos[b[0]]?.irr??-2)-(memos[a[0]]?.irr??-2),'Lowest DSCR':(a,b)=>a[6]-b[6],'Next deadline':(a,b)=>details[a[0]].due.localeCompare(details[b[0]].due),'Recent intake':(a,b)=>details[a[0]].age-details[b[0]].age};
 return rows.sort(sort[f.sort]);
}

const select=(key,label,options,selected,placeholder='All')=>'<label>'+label+'<select data-pipe="'+key+'">'+(placeholder?'<option value="">'+placeholder+'</option>':'')+options.map(x=>'<option '+(x===selected?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>';
const unit=d=>d[3]==='Multifamily'?'unit':'sf';
const size=d=>d[3]==='Multifamily'?d[4]:d[4]*1000;
const pageSize=20;
function dealRow(d,state){
 const [id,name,market,type,,ask,dscr,occ]=d,r=details[id],m=memos[id],phase=stage(d,state);
 const late=active(d,state)&&r.due<day(0);
 return '<article class="pipe-record"><div class="pipe-line">'+
 '<div><a class="bw-link" href="#memo/'+id+'">'+esc(name)+'</a><small>'+id+' · '+market+' · '+type+'</small></div>'+
 '<div><b>'+compact(ask*1e6)+'</b><small>'+number(size(d))+' '+(unit(d)==='sf'?'sf':'units')+' · '+r.vintage+'</small></div>'+
 '<div><b>'+ratio(dscr)+'</b> DSCR<small>'+pct(occ)+' occupied</small></div>'+
 '<div><b>'+(m?pct(m.irr*100)+' IRR':'Outside criteria')+'</b><small>'+(m?compact(m.equity)+' equity':reasons(d)[0])+'</small></div>'+
 '<div><span class="asset-status" data-level="'+(late?'Overdue':phase==='Committee'?'Reviewed':'')+'">'+phase+'</span><small>'+r.owner+'</small></div>'+
 '<button class="bw-button" data-inspect="'+id+'" aria-expanded="'+(state.expanded===id)+'">'+(state.expanded===id?'Close':'Details')+'</button></div>'+
 (state.expanded===id?'<div class="pipe-detail"><h3>'+nextStep[phase]+' · '+(active(d,state)?(late?'Overdue since ':'Due '):'Disposition ')+r.due+'</h3><p>'+esc(d[9])+'</p>'+
 '<p>'+r.source+' via '+r.broker+' · Received '+r.received+' · '+money(ask*1e6/size(d))+' per '+unit(d)+'</p>'+
 (m?stats([['NOI',compact(m.noi)],['Stress DSCR',ratio(m.stressedCoverage)],['12% bid limit',compact(m.bid)],['Equity multiple',ratio(m.multiple)]])+'<p>'+esc(m.summary)+'</p>':'<p>Screen exceptions · '+reasons(d).join(' · ')+'</p>')+
 '<div class="bw-toolbar">'+link('memo/'+id,m?'IC memo':'Screening brief',true)+link('workbench/'+id,'Underwrite')+link('diligence/'+id,'Diligence')+
 ['sale','lease'].map(k=>link(k+'-comps/'+encodeURIComponent(market)+'/'+type,k==='sale'?'Sale comps':'Lease comps')).join('')+'</div>'+
 '<form class="bw-toolbar" data-pipe-form="'+id+'"><label>Stage<select name="phase">'+stages.map(s=>'<option '+(phase===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Owner<select name="owner">'+owners.map(x=>'<option '+(x===r.owner?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Action date<input type="date" name="due" required value="'+r.due+'"></label><label>Deal note<input name="note" maxlength="240" value="'+esc(r.note||'')+'"></label><button class="bw-button demo-primary">Save changes</button></form>'+dealCashFlow(d,state)+'</div>':'')+'</article>';
}
function breakdown(rows,state){
 const field=state.breakdown||'stage';
 const groups=new Map();
 for(const deal of rows){
   const record=details[deal[0]];
   const key=field==='stage'?stage(deal,state):field==='market'?deal[2]:record[field];
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(deal);
 }
 const summary=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length).map(([name,list])=>{
   const live=list.filter(d=>active(d,state));
   const models=live.map(d=>memos[d[0]]).filter(Boolean);
   const amount=live.reduce((sum,d)=>sum+d[5]*1e6,0);
   const qualified=list.filter(qualifies).length;
   return ['<button class="bw-button" data-focus="'+esc(name)+'">'+esc(name)+'</button>',number(list.length),pct(qualified/list.length*100),number(live.length),compact(amount),compact(models.reduce((s,m)=>s+m.equity,0)),number(live.filter(d=>details[d[0]].due<day(0)).length)];
 });
 return '<details class="pipe-rollup" '+(state.rollup?'open':'')+'><summary>Review volume, equity needs and deadlines by stage, market or owner</summary><div class="bw-toolbar">'+['stage','market','owner'].map(k=>'<button class="bw-button '+(field===k?'demo-primary':'')+'" data-group="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</button>').join('')+'</div>'+table(['Group','Deals','Mandate fit','Active','Active ask','Qualified active equity','Overdue'],summary)+'</details>';
}
function result(state){
 const f=state.filters,rows=filtered(state);
 f.page=Math.min(Math.max(0,Math.ceil(rows.length/pageSize)-1),f.page);
 const start=f.page*pageSize,open=rows.filter(d=>active(d,state)),total=list=>list.reduce((s,d)=>s+d[5]*1e6,0);
 const nav='<div class="pipe-pages"><span aria-live="polite">'+(rows.length?number(start+1)+'–'+number(Math.min(rows.length,start+pageSize))+' of '+number(rows.length)+' deals':'No matches. Try clearing the filters.')+'</span><button class="bw-button" data-turn="-1" '+(!start?'disabled':'')+'>Previous</button><button class="bw-button" data-turn="1" '+(start+pageSize>=rows.length?'disabled':'')+'>Next</button></div>';
 return stats([['Total ask',compact(total(rows))],['Active opportunities',number(open.length)],['Active ask',compact(total(open))],['Meet mandate',number(rows.filter(qualifies).length)]])+breakdown(rows,state)+nav+rows.slice(start,start+pageSize).map(d=>dealRow(d,state)).join('')+(rows.length>8?nav:'');
}
function scopes(state){
 return Object.entries(labels).map(([k,label])=>'<button class="bw-button" data-scope="'+k+'" aria-pressed="'+(state.filters.scope===k)+'">'+label+' · '+number(deals.filter(d=>matches(d,state,{scope:k})).length)+'</button>').join('');
}
const original=structuredClone(details);
export function resetPipeline(){for(const id in original)details[id]={...original[id]}}
export function pipeline(state){
 const f=state.filters??={...defaults};
 return title('Acquisition Pipeline','2026 sourcing history · 20 markets · Review each opportunity against the mandate, then open its underwriting and committee record.')+
 '<div class="bw-toolbar pipe-scopes">'+scopes(state)+'</div>'+
 '<div class="bw-card pipe-desk"><div class="bw-toolbar"><label>Search opportunities<input type="search" data-pipe="q" placeholder="Name, ID or broker" value="'+esc(f.q)+'"></label>'+
 select('stage','Stage',stages,f.stage)+select('market','Market',[...markets].sort(),f.market)+select('type','Asset class',['Industrial','Multifamily','Office'],f.type)+select('owner','Owner',owners,f.owner)+select('sort','Sort by',['Recent intake','Highest ask','Highest IRR','Lowest DSCR','Next deadline'],f.sort,'')+
 '<button class="bw-button" data-clear-pipe>Reset</button><button class="bw-button" data-pipe-export>Export pipeline</button></div>'+
 '<details '+(['min','max','occ','coverage'].some(k=>f[k])?'open':'')+'><summary>Screen by price, coverage and occupancy</summary><div class="bw-toolbar">'+[['min','Min ask ($M)'],['max','Max ask ($M)'],['coverage','Min DSCR'],['occ','Min occupancy (%)']].map(([k,label])=>'<label>'+label+'<input type="number" min="0" step="any" data-pipe="'+k+'" value="'+esc(f[k])+'"></label>').join('')+'</div><p>Mandate · Sun Belt multifamily and industrial, $15M–$35M, 1.25× DSCR and 88% occupancy. Filters narrow the list without changing the mandate.</p></details>'+
 '<div data-pipe-results>'+result(state)+'</div></div>';
}
export function bindPipeline(host,state,announce){
 const refresh=()=>{
   host.querySelector('[data-pipe-results]').innerHTML=result(state);
   host.querySelector('.pipe-scopes').innerHTML=scopes(state);
 };
 host.addEventListener('toggle',e=>{if(e.target.matches('.pipe-rollup')&&e.target.isConnected)state.rollup=e.target.open},true);
 host.oninput=e=>{
  const key=e.target.dataset.pipe;
  if(!key)return;
  Object.assign(state.filters,{[key]:e.target.value,page:0});
  refresh();
 };
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {scope,inspect,turn}=b.dataset;
  if(b.hasAttribute('data-clear-pipe')){state.filters={...defaults};state.expanded=null;state.rollup=false;host.innerHTML=pipeline(state);return}
  if(b.hasAttribute('data-pipe-export')){
    return downloadCsv('acquisitions.csv',['Deal ID','Deal','Market','Type','Units or sf','Vintage','Received','Source','Broker','Owner','Stage','Action date','Ask','DSCR','Occupancy %','NOI','Equity','IRR %','Bid limit','Screen exceptions','Note'],filtered(state).map(d=>{
      const [id,name,market,type,,ask,dscr,occ]=d,r=details[id],m=memos[id];
      return [id,name,market,type,size(d),r.vintage,r.received,r.source,r.broker,r.owner,stage(d,state),r.due,Math.round(ask*1e6),dscr,occ,m?.noi,m?.equity,m?(m.irr*100).toFixed(2):'',m?Math.round(m.bid):'',reasons(d).join(' / '),(r.note||'').replace(/^\s*[=+@-]/,"'$&")];
    }));
  }
  if(b.dataset.group){
    state.breakdown=b.dataset.group;state.rollup=true;
  }else if(b.dataset.focus){
    const field=state.breakdown||'stage';
    state.filters[field]=b.dataset.focus;state.filters.page=0;state.rollup=false;
    host.querySelector('[data-pipe="'+field+'"]').value=b.dataset.focus;
  }else if(scope)Object.assign(state.filters,{scope,page:0});
  else if(inspect)state.expanded=state.expanded===inspect?null:inspect;
  else if(turn)state.filters.page+=Number(turn);
  else return;
  refresh();
  if(turn)host.querySelector('.pipe-pages').scrollIntoView({block:'center'});
  if(inspect)host.querySelector('[data-inspect="'+inspect+'"]').focus({preventScroll:true});
 };
 host.onsubmit=e=>{
   const id=e.target.dataset.pipeForm;if(!id)return;
   e.preventDefault();
   const {phase,owner,due,note}=Object.fromEntries(new FormData(e.target));
   state.stages[id]=phase;Object.assign(details[id],{owner,due,note});
   announce('Opportunity updated',id);
   refresh();
 };
}

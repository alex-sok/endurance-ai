// Local question engine. Each render reads only the current demo's permitted rows.
import {portfolio} from './blackwater-portfolio.js';
import {metrics} from './real-estate-model.js';
import {additionalLoads} from './freight-fixtures.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format;
const number = new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format;
const percent = n=>number(n)+'%';
const ratio = n=>n.toFixed(2)+'×';
const sum = (rows,key)=>rows.reduce((s,r)=>s+r[key],0);
const dateKey = date=>date&&Number.isFinite(+new Date(date))?new Date(date).toISOString().slice(0,10):'';
const profiles = {
  logistics:{
    title:'Freight',unit:'loads',primary:'revenue',group:'broker',
    prompts:['Revenue by broker','Show loads below 15% margin','Top 5 lanes by profit','Loads by status','Revenue by day'],
    measures:{
      margin:['Margin',/margin/,percent,'revenue'],profit:['Gross profit',/profit|gross/,usd],
      revenue:['Revenue',/revenue|sales|billings/,usd],cost:['Carrier cost',/cost|carrier pay/,usd],
      count:['Loads',/loads?|shipments?|count|how many/,number]
    },
    dimensions:{broker:'Broker',lane:'Lane',status:'Status',day:'Pickup day',id:'Load'},
    prepare:r=>{
      const revenue=r.revenue??r.customer, cost=r.cost??r.carrier;
      return {...r,name:r.id,lane:r.lane??r.route,revenue,cost,profit:revenue-cost,
        margin:revenue>0?100*(revenue-cost)/revenue:null,day:dateKey(r.pickupAt),
        late:r.deliveryAt&&r.actualDeliveryAt?new Date(r.actualDeliveryAt)>new Date(r.deliveryAt):/late/i.test(r.status)};
    }
  },
  construction:{
    title:'Construction',unit:'jobs',primary:'contract',group:'name',
    prompts:['Contract value by project manager','Jobs below 25% margin','Show costs by project','Highest progress','Jobs by status'],
    measures:{
      margin:['Forecast margin',/margin/,percent,'contract'],progress:['Progress',/progress|completion|percent complete/,percent,'contract'],
      cost:['Cost to date',/cost|spent|spend/,usd],contract:['Contract value',/contract|value/,usd],
      count:['Jobs',/jobs?|projects?|count|how many/,number]
    },
    dimensions:{name:'Project',pm:'Project manager',status:'Status'}
  },
  dealership:{
    title:'Dealership',unit:'stores',primary:'sales',group:'name',
    prompts:['Top 5 stores by sales','Aged inventory by state','Gross by store','Inventory by state','Stores with sales above 100'],
    measures:{
      aged:['Aged inventory',/aged|aging/,number],inventory:['Inventory',/inventory|stock/,number],
      gross:['Gross profit',/gross|profit/,usd],sales:['Retail units',/sales|sold|retail|units/,number],
      count:['Stores',/stores?|dealerships?|count|how many/,number]
    },
    dimensions:{name:'Store',state:'State'}
  },
  'real-estate':{
    title:'Real estate',unit:'properties',primary:'noi',group:'name',
    prompts:['Top 5 properties by NOI','Show DSCR below 1.4','Occupancy by state','Debt by market','Lowest cap rates'],
    measures:{
      dscr:['DSCR',/dscr|debt service coverage/,ratio,'mean'],cap:['Cap rate',/cap rate/,percent,'valuation'],
      occupancy:['Occupancy',/occupancy|occupied/,percent,'units'],noi:['Annual NOI',/noi|net operating income/,usd],
      balance:['Debt balance',/debt|balance|loan/,usd],valuation:['Valuation',/value|valuation/,usd],
      units:['Units',/units/,number],count:['Properties',/propert|assets?|count|how many/,number]
    },
    dimensions:{name:'Property',market:'Market',state:'State'},
    prepare:r=>({...r,state:r.market.split(', ').at(-1),cap:r.valuation>0?100*metrics(r.noi,r.valuation,0,0,30,.06,0,0).cap:null})
  }
};
const fallback={
  logistics:additionalLoads,'real-estate':portfolio,
  construction:[
    ['Westhaven Medical Center','Jordan Lee',1240000,614000,72,31.2],
    ['Riverside School District','Morgan Ellis',865000,362000,48,19.8],
    ['Oakridge Business Park','Sam Carter',780000,340000,61,28.6],
    ['Northline Distribution','Jordan Lee',690000,163000,34,30.4],
    ['Cedar Point Library','Morgan Ellis',795000,104000,18,27.1],
    ['Summit Community Center','Sam Carter',420000,297360,100,29.2]
  ].map(([name,pm,contract,cost,progress,margin])=>({name,pm,contract,cost,progress,margin,status:progress===100?'Complete':margin<25?'Review margin':'On track'})),
  dealership:[
    ['Copper Gate Toyota','TX',146,324000,156,18],['Prairie Bend Ford','TX',118,296000,126,16],
    ['Peachline Hyundai','GA',91,196000,112,9],['Saguaro Basin Kia','AZ',129,286000,121,12]
  ].map(([name,state,sales,gross,inventory,aged])=>({name,state,sales,gross,inventory,aged}))
};
const states={TX:'texas',AZ:'arizona',GA:'georgia',CA:'california',FL:'florida',UT:'utah',CO:'colorado',ID:'idaho',NV:'nevada',OR:'oregon',WA:'washington',MT:'montana',NM:'new mexico',TN:'tennessee',NC:'north carolina'};
const normalized = s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function aggregate(rows,key,mode){
  if(key==='count')return rows.length;
  if(!mode)return sum(rows,key);
  if(mode==='mean')return sum(rows,key)/rows.length;
  const weight=sum(rows,mode);
  return weight?rows.reduce((s,r)=>s+r[key]*r[mode],0)/weight:null;
}
function answer(p,source,question){
  const q=question.toLowerCase(), words=' '+normalized(q)+' ';
  const has=s=>s&&words.includes(' '+normalized(s)+' ');
  const available=Object.entries(p.measures);
  const fields=available.filter(([,m])=>m[1].test(q));
  const unsupported='Try a listed question or ask for '+available.map(([,m])=>m[0].toLowerCase()).join(', ')+'.';
  if(!fields.length||/forecast next|tomorrow|next (month|year)|yesterday|last (month|year)|year over year|last week|today|this month|quarter|trend over/.test(q))
    return {message:'This demo can answer questions about the current snapshot only. '+unsupported};
  const [key,[label,,fmt,mode]]=fields[0];
  const data=source.map(r=>p.prepare?p.prepare(r):r);
  const dims=Object.entries(p.dimensions);
  const explicit=dims.slice().sort((a,b)=>b[1].length-a[1].length).find(([k,title])=>
    ['by ','per ','each ','grouped by '].some(prefix=>q.includes(prefix+title.toLowerCase())||q.includes(prefix+k)))?.[0];
  const group=explicit || (p.dimensions.day&&/daily|trend/.test(q)?'day':
    p.dimensions.lane&&/\blanes?\b/.test(q)?'lane':
    p.dimensions.broker&&/\bbrokers?\b/.test(q)?'broker':
    p.dimensions.id&&/\b(loads?|shipments?)\b/.test(q)?'id':
    p.dimensions.pm&&/project managers?|\bpm\b/.test(q)?'pm':
    p.dimensions.state&&has('states')?'state':p.group);
  if(/\bby (month|year|week|region|department|customer|zip|brand|city|hour|quarter)\b/.test(q))
    return {message:'Available groupings include '+Object.values(p.dimensions).join(', ')+'.'};
  const filters=[];
  let rows=data;
  const apply=(name,predicate)=>{filters.push(name);rows=rows.filter(predicate)};
  for(const [dim] of dims){
    if(dim==='day')continue;
    const values=[...new Set(data.map(r=>r[dim]).filter(Boolean))];
    const matches=values.filter(value=>{
      const text=String(value);
      if(dim==='state')return has(states[text])||question.split(/[^A-Za-z]+/).includes(text);
      if(dim==='status'&&text==='Review margin'&& !has(text))return false;
      return has(text)||(['name','market','broker','pm','lane'].includes(dim)&&text.split(/[, →]/).some((token,i)=>token.length>=4&&(dim!=='name'||i===0)&&has(token)));
    });
    if(matches.length)apply(matches.join(' or '),r=>matches.includes(r[dim]));
  }
  if(p.dimensions.state&&!filters.length&&Object.entries(states).some(([code,state])=>has(state)||question.split(/[^A-Za-z]+/).includes(code)))
    return {message:'No matching state in the available records.'};
  if(p.dimensions.day){
    if(has('late')&&!data.some(r=>r.status==='Late'))apply('Late deliveries',r=>r.late);
    const lookback=q.match(/last (\d+) days?/);
    if(lookback){
      const end=data.map(r=>dateKey(r.snapshot)).filter(Boolean).sort().at(-1)||'2026-12-11';
      const start=dateKey(+new Date(end)-(Number(lookback[1])-1)*86400000);
      apply('Pickup '+start+' to '+end,r=>r.day>=start&&r.day<=end);
    }
    const dates=q.match(/\d{4}-\d{2}-\d{2}/g);
    if(dates)apply('Pickup '+dates.join(' to '),r=>dates.length===1?r.day===dates[0]:r.day>=dates[0]&&r.day<=dates[1]);
  }
  if(p.dimensions.pm&&has('active'))apply('Active',r=>r.progress<100);
  const condition=q.match(/(below|under|less than|above|over|more than|at least|at most|>=|<=|>|<)\s*\$?([\d,.]+)\s*([km])?\b/i);
  if(condition){
    const [,op,num,scale]=condition;
    const n=Number(num.replaceAll(',',''))*(scale==='m'?1e6:scale==='k'?1000:1);
    if(!Number.isFinite(n)||key==='count')return {message:'Specify a numeric measure for the threshold. '+unsupported};
    apply(label+' '+op+' '+fmt(n),r=>Number.isFinite(r[key])&&(
      /at least|>=/.test(op)?r[key]>=n:/at most|<=/.test(op)?r[key]<=n:/below|under|less than|</.test(op)?r[key]<n:r[key]>n));
  }
  const matched=rows.length;
  rows=rows.filter(r=>r[group]&&(key==='count'||Number.isFinite(r[key]))&&(!mode||mode==='mean'||Number.isFinite(r[mode])));
  if(!rows.length)return {message:'No matching '+p.unit+' with this data. '+filters.join(' · '),empty:true};
  const average=/average|mean/.test(q)&&key!=='count';
  const method=average?'mean':mode;
  const groups=new Map();
  for(const r of rows){
    if(!groups.has(r[group]))groups.set(r[group],[]);
    groups.get(r[group]).push(r);
  }
  const ascending=/lowest|bottom|smallest|worst|least |ascending/.test(q)&&!has('at least');
  const ranked=Array.from(groups,([name,records])=>({name,records,value:aggregate(records,key,method)}))
    .filter(x=>Number.isFinite(x.value))
    .sort((a,b)=>group==='day'?a.name.localeCompare(b.name):(ascending?1:-1)*(a.value-b.value));
  const limit=Number(q.match(/(?:top|bottom|highest|lowest)\s+(\d+)/)?.[1])||ranked.length;
  const visible=ranked.slice(0,limit);
  if(!visible.length)return {message:'The selected records have no usable values.'};
  const total=aggregate(rows,key,method);
  const basis=method==='mean'?'Average':method?'Weighted by '+p.measures[method][0].toLowerCase():'Total';
  const notes=[...filters,matched>rows.length?(matched-rows.length)+' incomplete rows excluded':'',visible.length<ranked.length?'Showing '+visible.length+' of '+ranked.length+' groups':''].filter(Boolean);
  const unitLabel=p.dimensions[group];
  const table=/table|list|show|details|records|which/.test(q)||!!condition;
  const extra=available.filter(([k])=>k!==key&&k!=='count').slice(0,3);
  return {label,unitLabel,basis,total,fmt,notes,visible,group,extra,table,matched:rows.length,key};
}

function render(p,a){
  if(a.message)return '<p class="da-message">'+escape(a.message)+'</p>';
  const {label,unitLabel,basis,total,fmt,notes,visible,group,extra,table,matched,key}=a;
  const first=visible[0], chart=visible.slice(0,10);
  const max=Math.max(1,...chart.map(r=>Math.abs(r.value)));
  const headers=[unitLabel,label,...extra.map(([,m])=>m[0])];
  const tableRows=visible.map(({name,value,records})=>{
    const cells=[name,fmt(value),...extra.map(([k,m])=>{
      const v=aggregate(records,k,m[3]);
      return Number.isFinite(v)?m[2](v):'–';
    })];
    return '<tr>'+cells.map((cell,i)=>i?'<td>'+escape(cell)+'</td>':'<th scope="row">'+escape(cell)+'</th>').join('')+'</tr>';
  }).join('');
  const grid='<div class="da-grid" role="region" aria-label="Results table" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+tableRows+'</tbody></table></div>';
  const bars='<div class="da-plot">'+chart.map(({name,value})=>
    '<div class="da-bar"><span>'+escape(name)+'</span><progress max="'+max+'" value="'+Math.abs(value)+'" aria-label="'+escape(name)+'" aria-valuetext="'+escape(fmt(value))+'" class="'+(value<0?'da-negative':'')+'"></progress><b>'+escape(fmt(value))+'</b></div>'
  ).join('')+'</div>';
  return `<div class="da-caption"><h3>${escape(label)} by ${escape(unitLabel.toLowerCase())}</h3>
    <span>${matched} ${p.unit} · Sample data</span></div>
    ${notes.length?'<p class="da-notes">'+escape(notes.join(' · '))+'</p>':''}
    <div class="da-stats">
      <div><span>${escape(basis)} · all matches</span><strong>${fmt(total)}</strong></div>
      <div><span>${escape(group==='day'?'First day':unitLabel+' · first result')}</span><strong>${escape(first.name)}</strong></div>
      <div><span>${escape(label)} · first result</span><strong>${fmt(first.value)}</strong></div>
    </div>
    ${table?grid:bars}
    ${!table&&visible.length>chart.length?'<p class="da-notes">Chart shows the first 10 results.</p>':''}
    <details><summary>${table?'Compare as bars':'View data table'} (${table?chart.length:visible.length})</summary>${table?bars:grid}</details>
    <p class="da-notes">${key==='margin'&&p===profiles.logistics?'Gross profit equals revenue less booked carrier cost. ':''}Calculated locally from fictional records. ${group==='day'?'Pickup dates use UTC. ':''}Totals and averages include every match before ranking.</p>`;
}

const instances=new WeakMap();
export function mountAnalytics(kind,{provider,host}={}){
  if(kind==='freight')kind='logistics';
  const p=profiles[kind];
  if(!p)throw new Error('Unknown analytics workspace');
  const target=host||document;
  if(instances.has(target))return instances.get(target);
  const root=document.createElement(host?'section':'dialog');
  root.className='da-root';
  root.setAttribute('aria-label',p.title+' analytics');
  root.innerHTML=`<div class="da-head"><div><small>${p.title} / Sample workspace</small><h2>Analytics</h2></div>
    ${host?'':'<button type="button" aria-label="Close analytics" class="da-close">×</button>'}</div>
    <div class="da-scroll">
      <form><label>Ask about your ${p.unit}<span class="da-input"><input type="text" maxlength="180" autocomplete="off" placeholder="${p.prompts[0]}" required><button type="submit">Analyze ↗</button></span></label></form>
      <div class="da-prompts">${p.prompts.map(q=>'<button type="button">'+escape(q)+'</button>').join('')}</div>
      <div class="da-result" aria-live="polite"></div>
    </div>`;
  (host||document.body).append(root);
  const input=root.querySelector('input');
  const results=root.querySelector('.da-result');
  function run(q){
    input.value=q;
    const read=provider||window.brainOSAnalyticsRecords;
    const data=read?read():fallback[kind];
    root.querySelectorAll('.da-prompts button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.textContent===q)));
    results.innerHTML=render(p,answer(p,data,q.trim()));
  }
  function open(q){
    run(typeof q==='string'&&q?q:input.value||p.prompts[0]);
    if(!host&&!root.open){root.showModal();input.focus();input.select()}
    if(host)root.hidden=false;
  }
  function close(){if(host)root.hidden=true;else root.close()}
  function activate(e){
    const trigger=e.target.closest('[data-demo-analytics]');
    if(trigger){e.preventDefault();open(trigger.dataset.question)}
  }
  root.addEventListener('submit',e=>{e.preventDefault();run(input.value)});
  root.addEventListener('click',e=>{
    const btn=e.target.closest('.da-prompts button');
    if(btn)run(btn.textContent);
    if(e.target.closest('.da-close'))close();
  });
  if(host)open();
  else document.addEventListener('click',activate);
  const api={open,close,destroy(){
    document.removeEventListener('click',activate);
    root.remove();
    instances.delete(target);
  }};
  instances.set(target,api);
  return api;
}

const autoKind=globalThis.document?.body?.dataset?.demoAnalyticsKind;
if(autoKind)mountAnalytics(autoKind);

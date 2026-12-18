import { icon } from './icons.js';
import { mountChat } from './brain-chat.js';
import { additionalLoads, additionalInvoices, additionalAccounts } from './freight-fixtures.js';
import { enrichInitialLoad, sampleSnapshot, snapshotLabel } from './freight-board-data.js';
import { createFreightWorkspaceSamples } from './workflow-samples-freight-workspace.js';


const sections = {
  'app-store':['App Store','grid','Browse and try automations.'],
  connections:['Connectors','plug','Explore sample connections.'],
  settings:['Settings','grid','Workspace preferences and sample data'],
  overview:['Home', 'grid', 'One view of loads, billing, customer activity, and pay.'],
  loads:['Load Board', 'truck', 'Triage loads that are late, untracked, or ready to bill.'],
  control:['Mission Control', 'grid', 'See how each load moves from booking to delivery, billing, and payout.'],
  'invoice-audit':['Carrier Invoice Audit', 'invoice', 'Match carrier charges to approved rates and supporting documents.'],
  commissions:['Commissions', 'calc', 'Calculate earned pay, reconcile adjustments, and prepare a weekly payout.'],
  analytics:['Analytics', 'bars', 'Compare revenue, margin, and shipment volume across sample weeks.'],
  carriers:['Carrier Network','truck','Compare capacity, delivery performance and documentation across assigned shipments.'],
  lanes:['Lane Pricing','truck','Compare completed freight and test a contract quote against higher carrier costs.'],
  followups:['Sales Tasks','users','Prioritize customer commitments across the sales pipeline.'],
  crm:['CRM', 'users', 'Keep track of your accounts, open opportunities, and follow-ups.'],
  'agent-portal':['Agent Portal', 'users', 'Check your book of business and download this week’s sample pay statement.'],
  'rate-confirmation':['Rate Confirmation', 'check', 'Review agreed rates and confirm the supporting record.'],
  'payment-inbox':['Payment Inbox', 'inbox', 'Review payment inquiries with an invoice, load record, and draft reply.'],
  assistant:['BrainOS Chat', 'spark', 'Ask a sample question and see the records behind the answer.']
};

const sampleLoads = [
  {id:'MF-1063', route:'Salt Lake City → Boise', account:'Juniper Foods', broker:'Jordan Ellis', status:'Needs coverage', customer:2600, carrier:2040, pod:false},
  {id:'MF-1066', route:'Seattle → Portland', account:'Harborline Fixtures', broker:'Avery Chen', status:'Awaiting confirmation', customer:1700, carrier:1320, pod:false},
  {id:'MF-1042', route:'Reno → Phoenix', account:'Juniper Foods', broker:'Avery Chen', status:'In transit', customer:4800, carrier:3600, pod:false},
  {id:'MF-1048', route:'Tulsa → Dallas', account:'Northbank Supply', broker:'Jordan Ellis', status:'Delivered', customer:2700, carrier:2100, pod:true},
  {id:'MF-1051', route:'Denver → Omaha', account:'Harborline Fixtures', broker:'Robin Bell', status:'Running late', customer:3400, carrier:2550, pod:false},
  {id:'MF-1059', route:'Boise → Spokane', account:'Juniper Foods', broker:'Avery Chen', status:'Ready to bill', customer:4100, carrier:3180, pod:true},
  {id:'MF-1061', route:'Fresno → Reno', account:'Northbank Supply', broker:'Robin Bell', status:'Untracked', customer:2800, carrier:2030, pod:false}
];
const sampleInvoices = [
  {id:'CF-8114', load:'MF-1048', carrier:'Granite Trail Transport', amount:2100, supported:2100, document:'Signed proof of delivery and rate confirmation', status:'Matched'},
  {id:'CF-8121', load:'MF-1059', carrier:'Pine Crossing Haulage', amount:3310, supported:3180, document:'Signed rate confirmation. No receipt for the $130 additional charge.', status:'Review'},
  {id:'CF-8127', load:'MF-1051', carrier:'Cedar Mile Freight', amount:2550, supported:2550, document:'Rate confirmation on file. Pending proof of delivery.', status:'Review'}
];
const sampleAccounts = [
  {name:'Juniper Foods', owner:'Avery Chen', opportunity:'Regional refrigerated lane', stage:'Proposal', next:'Review route coverage'},
  {name:'Northbank Supply', owner:'Jordan Ellis', opportunity:'Quarterly contract renewal', stage:'Qualified', next:'Confirm forecast volumes'},
  {name:'Harborline Fixtures', owner:'Robin Bell', opportunity:'Multi-stop distribution', stage:'Discovery', next:'Schedule introduction'}
];
const initial = () => ({snapshot:sampleSnapshot,loads:structuredClone([...sampleLoads.map(enrichInitialLoad),...additionalLoads]), invoices:structuredClone([...sampleInvoices,...additionalInvoices]), accounts:structuredClone([...sampleAccounts,...additionalAccounts]), notes:{}, weeks:{}, rates:Object.fromEntries([...sampleLoads.map(enrichInitialLoad),...additionalLoads].filter(load=>load.rateConfirmed).map(load=>[load.id,true])), reviewed:{},quoted:{},tasks:{},proof:{},batch:{},ledger:{current:[{person:'Jordan Ellis',reason:'Prior-period correction',amount:25}],prior:[{person:'Jordan Ellis',reason:'Prior-period correction',amount:25}]},activity:[]});
const people = ['Avery Chen','Jordan Ellis','Robin Bell'];
const nav = document.querySelector('.ws-sidebar');
const main = document.querySelector('#portal-main');
const detail = document.querySelector('#detail');
const detailContent = document.querySelector('#detail-content');
const names = Object.keys(sections);
const extraPages = ['control','crm','followups','lanes','carriers','agent-portal','invoice-audit','payment-inbox'];
nav.querySelector('a[href="#rate-confirmation"]').insertAdjacentHTML('afterend',extraPages.map(k=>
  '<a class="ws-nav-link" href="#'+k+'" title="'+sections[k][0]+'">'+icon(sections[k][1])+'<span class="ws-nav-label">'+(k==='invoice-audit'?'Invoice Audit':sections[k][0])+'</span></a>'
).join(''));
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:2});
const money = number => usd.format(number);
const badge = value => '<span class="tag ' + (/review|late|untracked|pending|open/i.test(value) ? 'warn' : '') + '">' + value + '</span>';
const metrics = items => '<div class="cards">' + items.map(([label,value]) => '<div class="ds-metric"><dl><dt>' + label + '</dt><dd>' + value + '</dd></dl></div>').join('') + '</div>';
const table = (head, rows) => '<div class="portal-table"><table><thead><tr>' + head.map(item => '<th scope="col">' + item + '</th>').join('') + '</tr></thead><tbody>' +
  (rows.length ? rows.map(row => '<tr>' + row.map(item => '<td>' + item + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + head.length + '">No matching records.</td></tr>') +
  '</tbody></table></div>';
const record = (type,id,text=id) => '<button class="record-link" data-detail="' + type + '" data-id="' + id + '">' + text + '</button>';
const options = (choices, selected) => choices.map(([value,label]) => '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' + label + '</option>').join('');
const select = (label, type, choices, selected) => '<label>' + label + '<select class="select" data-choice="' + type + '">' + options(choices, selected) + '</select></label>';
const shipping = load => ['Delivered','Ready to bill'].includes(load.status);
let state = initial();
let filters = {load:'All loads',week:'current',metric:'revenue',agent:people[0],question:'billing'};
let message = '';
let returnFocus;

function currentPage() {
  const key = location.hash.slice(1).split('?')[0];
  return names.includes(key) ? key : 'overview';
}

function commissionRows(week = filters.week) {
  const adjustments=person=>Math.round(state.ledger[week].filter(r=>r.person===person).reduce((v,r)=>v+r.amount,0)*100)/100;
  if (week === 'prior') return [['Avery Chen', 2330, .2, 0], ['Jordan Ellis', 1870, .18, 0], ['Robin Bell', 1960, .18, 0]].map(([n,g,r])=>[n,g,r,adjustments(n)]);
  return people.map((person,index) => {
    const gross = state.loads.filter(load => load.broker === person && shipping(load) && load.pod && load.actualDeliveryAt >= '2026-12-07' && Date.parse(load.actualDeliveryAt) <= sampleSnapshot).reduce((sum,load) => sum + load.customer - load.carrier,0);
    return [person, gross, index === 0 ? .2 : .18, adjustments(person)];
  });
}

function payout(gross, rate, adjustment) {
  return (Math.round(gross * rate * 100) + Math.round(adjustment * 100)) / 100;
}

main.querySelector('.home-count').textContent = 3;
for (const key of ['control','invoice-audit']) {
  const [name,glyph,desc]=sections[key];
  main.querySelector('.home-rows').insertAdjacentHTML('beforeend','<a class="home-row" href="#'+key+'"><span class="home-row-icon">'+icon(glyph)+'</span><span class="home-row-copy"><strong>'+name+'</strong><span>'+desc+'</span></span></a>');
}
const homeTemplate = main.innerHTML;
function overview() {
  const now = new Date(sampleSnapshot);
  const timeZone = 'America/New_York';
  const hour = Number(now.toLocaleString('en-US',{timeZone,hour:'numeric',hourCycle:'h23'}));
  const welcome = hour >=5 && hour<12 ? 'morning' : hour >=12 && hour<17 ? 'afternoon' : 'evening';
  const date = snapshotLabel;
  return homeTemplate.replace(/Good (morning|afternoon|evening), Avery/,'Good '+welcome+', Avery')
    .replace(/(<p class="ds-eyebrow">)[^<]+/, '$1'+date);
}
function settings(){
  return '<div class="panel"><h2>Avery Chen</h2><p>Operator · Logistics Brokerage BrainOS</p><div class="portal-tools">' + select('Appearance','theme',[['light','Light'],['dark','Dark'],['system','System']],document.documentElement.dataset.theme || 'light') + '</div><a class="btn ghost" href="#control">Mission Control</a> <button class="btn ghost" data-collapse>Toggle compact navigation</button> <button class="btn ghost" id="reset">Reset sample workspace</button></div><div class="portal-box"><h2>More workspace tools</h2><div class="portal-tools"><a class="btn ghost" href="#crm">CRM</a><a class="btn ghost" href="#agent-portal">Agent Portal</a><a class="btn ghost" href="#invoice-audit">Carrier Invoice Audit</a><a class="btn ghost" href="#payment-inbox">Payment Inbox</a></div></div>';
}
function search(menu=false){
  const links = names;
  detailContent.innerHTML = '<h2 id="detail-title">'+(menu?'Workspace navigation':'Search')+'</h2><input class="input" type="search" placeholder="Pages, loads, people, customers" aria-label="Search workspace"><div id="results"></div>';
  const field = detailContent.querySelector('input');
  const update = () => {
    const q = field.value.toLowerCase().trim();
    const results = links.filter(k=>sections[k][0].toLowerCase().includes(q)).map(k=>'<a class="ws-nav-link" href="#'+k+'">'+sections[k][0]+'</a>');
    if(q) for (const [type, records] of [['load',state.loads],['account',state.accounts],['invoice',state.invoices]]) {
      records.forEach((r,i)=>{
        if(Object.values(r).join(' ').toLowerCase().includes(q)) results.push(record(type,r.id||i,r.name||r.id+' · '+(r.route||r.carrier)));
      });
    }
    detailContent.querySelector('#results').innerHTML = results.join('') || '<p>No matches</p>';
  };
  field.oninput = update;
  field.onkeydown = e=>{ if(e.key==='Enter') detailContent.querySelector('#results > *')?.click(); };
  update();
  detail.showModal();
  field.focus();
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();}
});
document.addEventListener('click',e=>{
  if(e.target.closest('.ws-skip')){main.tabIndex=-1;main.focus();}
  if(e.target.closest('.ws-search,.ws-header-search,.ws-mobile-toggle')) search(!!e.target.closest('.ws-mobile-toggle'));
  if(e.target.closest('.ws-collapse,[data-collapse]')){
    const sidebar=document.querySelector('.ws-sidebar');
    const compact = sidebar.dataset.compact !== 'true';
    sidebar.dataset.compact=String(compact);
    const btn=sidebar.querySelector('.ws-collapse');
    btn.title = compact?'Expand navigation':'Collapse navigation';
    btn.setAttribute('aria-label',btn.title);
    btn.querySelector('svg').style.transform=compact?'rotate(180deg)':'';
  }
  if(e.target.closest('.ws-account-button')){
    detailContent.innerHTML='<h2 id="detail-title">Avery Chen</h2><p>Operator</p><a href="#control" class="ws-nav-link">Mission Control</a><a href="#settings" class="ws-nav-link">Settings</a>';
    detail.showModal();
  }
  if(e.target.closest('#detail a')) detail.close();
});
function loads() {
  const statuses = ['All loads','In transit','Delivered','Running late','Ready to bill','Untracked','Follow-up recorded'];
  const rows = state.loads.filter(load => filters.load === 'All loads' || load.status === filters.load || (filters.load === 'Follow-up recorded' && state.notes[load.id])).map(load => [
    record('load',load.id), load.route, load.account, load.broker, badge(load.status) + (state.notes[load.id] ? ' ' + badge('Follow-up recorded') : '')
  ]);
  return '<div class="portal-tools">' + select('Status','load',statuses.map(status => [status,status]),filters.load) + '</div>' + table(['Load','Lane','Customer','Broker','Status'],rows);
}

function choice(label,key,values) {
  return select(label,key,values.map(v=>[v,v]),filters[key]||values[0]);
}
const matchesFilter=(key,value)=>!filters[key]||filters[key].startsWith('All ')||filters[key]===value;
const sum=(rows,get)=>rows.reduce((n,row)=>n+get(row),0);
const margin=l=>l.customer-l.carrier;
const pct=(n,d)=>d?(n*100/d).toFixed(1)+'%':'–';
const datetime=stamp=>stamp?new Date(stamp).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Pending';
const shipment=id=>state.loads.find(l=>l.id===id);
const boardLink=l=>'<a class="btn secondary sm" href="#loads?view=queue&history=yes&load='+l.id+'">Open in Load Board ↗</a>';
const tools=html=>'<div class="portal-tools">'+html+'</div>';
const section=(title,description)=>'<h2 class="portal-h2">'+title+'</h2><p class="ds-heading-description">'+description+'</p>';
const brokerFilter=key=>choice('Broker',key,['All brokers',...people]);
const rateStatus=l=>!l.carrierName?'Needs coverage':state.rates[l.id]?'Confirmed':'Awaiting signature';
const invoiceFor=l=>state.invoices.find(i=>i.load===l.id);
function workflow(l) {
  if(!state.rates[l.id]) return rateStatus(l);
  if(!shipping(l)) return ['Untracked','Running late'].includes(l.status)?'Dispatch exception':'Moving or scheduled';
  if(!l.pod) return 'Missing POD';
  if(l.billingHold) return 'Charge review';
  return l.billed?'Draft created':'Ready to bill';
}

function control() {
  const pool=state.loads.filter(l=>matchesFilter('dispatcher',l.broker));
  const rows=pool.filter(l=>matchesFilter('phase',workflow(l)));
  const ready=pool.filter(l=>workflow(l)==='Ready to bill');
  return tools(brokerFilter('dispatcher')+choice('Work queue','phase',['All phases','Needs coverage','Awaiting signature','Dispatch exception','Moving or scheduled','Missing POD','Charge review','Ready to bill','Draft created']))+
    metrics([['Open loads',pool.filter(l=>!shipping(l)).length],['Ready to bill',money(sum(ready,l=>l.customer))],['Billing holds',pool.filter(l=>l.billingHold).length],['Drafts',pool.filter(l=>l.billed).length]])+
    section('Order to settlement',rows.length+' records in this queue. Select a load for its schedule, economics and next action.')+
    table(['Load','Account','Work queue','Rate','Carrier invoice','Commission'],rows.map(l=>[
      record('load',l.id),l.account,badge(workflow(l)),record('rate',l.id,rateStatus(l)),
      invoiceFor(l)?record('payment',invoiceFor(l).id,invoiceFor(l).id):'–',shipping(l)&&l.pod?'Eligible':'Pending POD'
    ]))+
    (state.activity.length?section('Activity','Most recent sample changes first.')+table(['Record','Action'],state.activity):'');
}

function carrierRows() {
  return [...new Set(state.loads.map(l=>l.carrierName).filter(Boolean))].sort().map((name,index)=>{
    const loads=state.loads.filter(l=>l.carrierName===name);
    const delivered=loads.filter(shipping);
    const timely=delivered.filter(l=>Date.parse(l.actualDeliveryAt)<=Date.parse(l.deliveryAt)+15*60000);
    const missing=delivered.filter(l=>!l.pod).length;
    const atRisk=loads.filter(l=>['Untracked','Running late'].includes(l.status)).length;
    const gaps=sum(loads,l=>{const i=invoiceFor(l);return i?i.amount-i.supported:0});
    return {name,index,loads,delivered,timely,missing,atRisk,gaps,equipment:loads[0].equipment};
  });
}
function carriers(){
  const pool=carrierRows().filter(c=>matchesFilter('equipment',c.equipment));
  const rows=pool.filter(c=>!filters.risk||filters.risk==='All carriers'||(filters.risk==='Service issues'?c.atRisk:c.missing||c.gaps));
  return tools(choice('Equipment','equipment',['All equipment','Reefer','Flatbed','Dry van'])+choice('Review','risk',['All carriers','Service issues','Document or charge issues']))+
    metrics([['Carriers',rows.length],['Live exceptions',sum(rows,c=>c.atRisk)],['Missing PODs',sum(rows,c=>c.missing)],['Unsupported charges',money(sum(rows,c=>c.gaps))]])+
    section('Carrier scorecards','On time includes deliveries within 15 minutes of appointment. A dash means no completed moves.')+
    table(['Carrier','Equipment','Active','Delivered','On time','Late or stale','Missing POD','Excess billed'],rows.map(c=>[
      record('carrier',c.index,c.name),c.equipment,c.loads.length-c.delivered.length,c.delivered.length,pct(c.timely.length,c.delivered.length),c.atRisk,c.missing,money(c.gaps)
    ]));
}

function invoiceAudit() {
  return metrics([['Invoices in queue',state.invoices.length],['Needs review',state.invoices.filter(invoice => invoice.status === 'Review').length],['Supported charges',money(state.invoices.reduce((sum,invoice) => sum + invoice.supported,0))]]) +
    table(['Invoice','Carrier','Billed','Supported','Status'],state.invoices.map(invoice => [
      record('invoice',invoice.id),invoice.carrier,money(invoice.amount),money(invoice.supported),badge(invoice.status)
    ]));
}

function commissions() {
  const stage = state.weeks[filters.week] || 'draft';
  const rows = commissionRows();
  const total = rows.reduce((sum,[,gross,rate,adjustment]) => sum + payout(gross,rate,adjustment),0);
  return metrics([['Payees',rows.length],['Payout total',money(total)],['Run status',{draft:'Draft',calculated:'Calculated',approved:'Approved'}[stage]]]) +
    '<div class="portal-tools">' + select('Week ending','week',[['current','Dec 11, 2026'],['prior','Dec 4, 2026']],filters.week) +
    '<button data-action="calculate"' + (stage !== 'draft' ? ' disabled' : '') + '>Calculate sample run</button><button data-action="approve"' +
    (stage !== 'calculated' ? ' disabled' : '') + '>Approve run</button><button class="secondary-action" data-action="export"' +
    (stage !== 'approved' ? ' disabled' : '') + '>Download voucher CSV</button></div>' +
    table(['Payee','Gross margin','Rate','Adjustment','Payout'],rows.map(([name,gross,rate,adjustment]) => [
      filters.week==='current'?record('payee',people.indexOf(name),name):name,money(gross),Math.round(rate * 100) + '%',money(adjustment),stage === 'draft' ? 'Pending calculation' : money(payout(gross,rate,adjustment))
    ])) + (filters.week==='current'?section('Reconciliation','Select a payee for supporting loads. Signed proof of delivery unlocks commission.')+
      table(['Excluded load','Payee','Gross margin','Reason'],state.loads.filter(l=>shipping(l)&&!l.pod).map(l=>[record('load',l.id),l.broker,money(margin(l)),'Missing POD'])):'')+ledger();
}

function analytics() {
  const periods = [
    ['Dec 7–8','2026-12-07','2026-12-09'],['Dec 9–10','2026-12-09','2026-12-11'],
    ['Dec 11 · through 10:30 a.m. ET','2026-12-11','2026-12-12']
  ];
  const values = periods.map(([label,start,end])=>{
    const rows=state.loads.filter(load=>shipping(load) && load.actualDeliveryAt >= start &&
      load.actualDeliveryAt < end && Date.parse(load.actualDeliveryAt) <= sampleSnapshot);
    const revenue=rows.reduce((sum,load)=>sum+load.customer,0);
    const margin=rows.reduce((sum,load)=>sum+load.customer-load.carrier,0);
    return {label,loads:rows.length,revenue,margin};
  });
  const label = {revenue:'Delivered revenue',margin:'Delivered gross margin',loads:'Delivered shipments'}[filters.metric];
  const max = Math.max(1,...values.map(row=>row[filters.metric]));
  return '<div class="portal-box"><div id="freight-analytics-host"></div></div>' +
    '<div class="portal-tools">' + select('Metric','metric',[['revenue','Revenue'],['margin','Gross margin'],['loads','Shipments']],filters.metric) + '</div><div class="portal-box"><h2>' + label +
    '</h2><p>Completed shipments in the fictional December 7–11 reporting window. The latest day is partial.</p><div class="portal-chart">' + values.map(row => {
      const value=row[filters.metric];
      return '<div><b>' + (filters.metric === 'loads' ? value : money(value)) + '</b><i style="--bar:' + (value / max * 71) + '%"></i><span>' + row.label + '</span></div>';
    }).join('') + '</div></div>';
}

const salesStages=['Discovery','Qualified','Proposal','Negotiation','Won','Lost'];
function opportunity(a,i) {
  const loads=state.loads.filter(l=>l.account===a.name);
  const revenue=sum(loads,l=>l.customer);
  const volume=state.quoted[i]?.volume||[8,4,6,3][i%4];
  const sell=state.quoted[i]?.sell||Math.round(revenue/loads.length);
  const buy=state.quoted[i]?.buy||Math.round(sum(loads,l=>l.carrier)/loads.length);
  const probability=[10,30,55,80,100,0][salesStages.indexOf(a.stage)];
  return {...a,loads,volume,sell,buy,probability,i,annual:volume*sell*52,weighted:volume*sell*52*probability/100};
}
// The historical book is deterministic and kept separate from the current dispatch feed.
function laneHistory(load) {
  const seed=Number(load.id.split('-')[1]);
  return Array.from({length:24},(_,i)=>{
    const buy=Math.round(load.carrier*(.88+((seed+17*i)%29)/100));
    const sell=Math.round(buy/(.75+((seed+11*i)%17)/100));
    return {day:new Date(Date.UTC(2026,11,6-i*3)).toISOString().slice(0,10),
      id:'HX-'+seed+'-'+String(i+1).padStart(2,'0'), buy,sell};
  });
}
function lanes(){
  const l=shipment(filters.lane)||state.loads[0];
  const history=laneHistory(l).slice(0,Number(filters.windowSize||8));
  const middle=history.map(r=>r.buy).sort((a,b)=>a-b);
  const median=(middle[history.length/2]+middle[history.length/2-1])/2;
  const account=state.accounts.findIndex(a=>a.name===l.account);
  const saved=state.quoted[account];
  const fields=[['volume','Loads / week',saved?.volume||8,1,500],['buy','Carrier buy ($)',Math.round(median),1,100000],
    ['fuel','Extra costs ($)',0,0,5000],['target','Margin floor (%)',18,1,75],['stress','Buy increase (%)',5,0,100]];
  return tools(select('Reference load','lane',state.loads.map(x=>[x.id,x.id+' · '+x.route]),l.id)+
    select('History','windowSize',[['8','30 days'],['16','54 days'],['24','78 days']],filters.windowSize||'8'))+
    metrics([['Historical moves',history.length],['Median buy',money(median)],['Buy / mile',money(median/l.distance)],['Booked sell',money(l.customer)]])+
    section(l.account+' · '+l.equipment,l.route+' · '+l.distance+' miles. Price the next contract using fictional completed moves on this lane.')+
    '<form id="lane-offer" class="panel" data-company="'+account+'">'+tools(fields.map(([key,title,v,min,max])=>'<label>'+title+'<input class="input" name="'+key+'" type="number" min="'+min+'" max="'+max+'" required value="'+v+'"></label>').join(''))+
    '<div id="lane-summary" aria-live="polite"></div>'+tools(account>=0?'<button>Save pricing to CRM</button>':'')+'</form>'+
    section('Comparable shipments','Same equipment and endpoints. Saving updates the customer opportunity and leaves active loads unchanged.')+
    tools('<button class="secondary-action" data-history="'+l.id+'">Download lane history</button>')+
    table(['Delivery','Reference','Sell','Buy','Buy / mile','Gross profit','Margin'],history.map(r=>[r.day,r.id,money(r.sell),money(r.buy),money(r.buy/l.distance),money(r.sell-r.buy),pct(r.sell-r.buy,r.sell)]));
}
function priceLane(form) {
  const [volume,buy,extra,target,stress]=Array.from(new FormData(form).values(),Number);
  const cost=buy+extra;
  const sell=Math.ceil(cost/(1-target/100));
  const stressed=buy*(1+stress/100)+extra;
  const output=form.querySelector('#lane-summary');
  output.innerHTML=form.checkValidity()?metrics([['Quote per load',money(sell)],['Annual gross profit',money((sell-cost)*volume*52)],['Stressed margin',pct(sell-stressed,sell)],['Stress floor price',money(Math.ceil(stressed/(1-target/100)))]]):'Check the pricing inputs.';
  return {sell,buy:cost,volume};
}
function followups(){
  const tasks=state.accounts.map((a,i)=>{
    const t=state.tasks[i]||{day:'2026-12-'+(10+i%5),action:a.next};
    const status=t.done?'Completed':t.day<'2026-12-11'?'Overdue':t.day==='2026-12-11'?'Today':'Upcoming';
    return {...opportunity(a,i),...t,status};
  }).filter(t=>matchesFilter('rep',t.owner)&&matchesFilter('when',t.status)).sort((a,b)=>a.day.localeCompare(b.day));
  return tools(brokerFilter('rep')+choice('Due','when',['All tasks','Overdue','Today','Upcoming','Completed']))+
    metrics([['Tasks',tasks.length],['Due by Dec 11',tasks.filter(t=>['Today','Overdue'].includes(t.status)).length],['Open weighted revenue',money(sum(tasks,t=>t.done?0:t.weighted))]])+
    section('Friday, December 11','Open the account to review pricing or select the next step to reschedule, complete or reopen it.')+
    table(['Due','Status','Next step','Account','Owner','Stage','Annual value'],tasks.map(t=>[t.day,badge(t.status),record('task',t.i,t.action),record('account',t.i,t.name),t.owner,t.stage,money(t.annual)]));
}
function taskDetail(id){
  const a=state.accounts[id], t=state.tasks[id]||{day:'2026-12-'+(10+Number(id)%5),action:a.next};
  const actions=[...new Set([t.action,'Call decision maker','Request lane forecast','Review pricing','Confirm contract terms','Schedule kickoff'])];
  return [a.name,a.owner+' · '+a.stage+' · '+a.opportunity+
    '<form id="task-edit" data-account="'+id+'">'+tools('<label>Next step<select class="select" name="action">'+options(actions.map(v=>[v,v]),t.action)+'</select></label><label>Due date<input required class="input" name="day" type="date" min="2026-12-01" max="2027-12-31" value="'+t.day+'"></label><button>Save follow-up</button><button class="secondary-action" value="toggle">'+(t.done?'Reopen':'Complete task')+'</button>')+'</form>'+shipmentTable(opportunity(a,id).loads)];
}
function ledger(){
  const entries=state.ledger[filters.week], stage=state.weeks[filters.week]||'draft';
  return section('Adjustment ledger','Signed entries change the weekly payout. Editing a calculated run requires a fresh calculation. Approved periods are locked.')+
    (stage==='approved'?tools('<button data-batch>Prepare statement drafts</button>'):
    '<form id="correction">'+tools('<label>Payee<select class="select" name="person">'+options(people.map(p=>[p,p]))+'</select></label><label>Reason<select class="select" name="reason"><option>Prior-period correction</option><option>Escrow release</option><option>Loan recovery</option><option>Service bonus</option></select></label><label>Signed amount ($)<input required type="number" step=".01" min="-5000" max="5000" name="amount" class="input"></label><button>Add entry</button>')+'</form>')+
    table(['Entry','Payee','Reason','Signed amount','Action'],entries.map((r,i)=>['ADJ-'+(i+1),r.person,r.reason,money(r.amount),stage==='approved'?'Locked':r.reverse?'Reversal':r.voided?'Reversed':'<button data-reverse="'+i+'">Reverse</button>']))+
    (state.batch[filters.week]?section('Statement drafts','For internal review only. No email has been sent.')+table(['Recipient','Draft'],commissionRows().map(([name,g,r,a])=>[name,'Your payout of '+money(payout(g,r,a))+' includes '+money(g*r)+' earned commission and '+money(a)+' in adjustments.'])):'');
}
function updateLedger(entry){
  if(state.weeks[filters.week]==='approved')return;
  state.ledger[filters.week].push(entry);
  state.weeks[filters.week]='draft';
  message='Ledger updated for '+entry.person+'. Recalculate to review the new payout.';
  state.activity.unshift([entry.person,message]);
  render();
}
main.addEventListener('input',e=>{if(e.target.form?.id==='lane-offer')priceLane(e.target.form)});
main.addEventListener('click',e=>{
  const {history,reverse,batch}=e.target.dataset;
  if(history)download(history+'-comparables.csv','Delivery,Reference,Buy,Sell\n'+laneHistory(shipment(history)).slice(0,Number(filters.windowSize||8)).map(r=>[r.day,r.id,r.buy,r.sell].join(',')).join('\n'));
  if(reverse!==undefined&&state.weeks[filters.week]!=='approved'){
    const entry=state.ledger[filters.week][reverse];
    if(!entry.voided&&!entry.reverse){
      entry.voided=true;
      updateLedger({person:entry.person,reason:'Reversal of ADJ-'+(+reverse+1),amount:-entry.amount,reverse:true});
    }
  }
  if(batch!==undefined){state.batch[filters.week]=true;render()}
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(!['task-edit','correction','lane-offer'].includes(f.id))return;
  e.preventDefault();
  const data=Object.fromEntries(new FormData(f));
  if(f.id==='correction'){
    data.amount=Number(data.amount);
    if(!data.amount||data.reason==='Loan recovery'&&data.amount>0||data.reason==='Escrow release'&&data.amount<0){
      const field=f.elements.amount;
      field.setCustomValidity('Use a nonzero amount, negative for loan recovery and positive for escrow release.');
      field.oninput=()=>field.setCustomValidity('');
      f.elements.reason.onchange=()=>field.setCustomValidity('');
      f.reportValidity();return;
    }
    return updateLedger(data);
  }
  const id=f.dataset.company??f.dataset.account;
  const a=state.accounts[id];
  if(f.id==='task-edit'){
    data.done=e.submitter?.value==='toggle'&&!state.tasks[id]?.done;
    state.tasks[id]=data;
    a.next=data.done?'Completed · '+data.action:data.action;
    message=a.name+' · '+a.next+' · '+data.day;
    detail.close();
  }else{
    state.quoted[id]=priceLane(f);
    message=a.name+' · Saved '+money(state.quoted[id].sell)+' per load to CRM.';
  }
  state.activity.unshift([a.name,message]);
  render();
});

function crm() {
  const rows=state.accounts.map(opportunity).filter(a=>matchesFilter('seller',a.owner)&&matchesFilter('stage',a.stage));
  return tools(choice('Account owner','seller',['All owners',...people])+choice('Stage','stage',['All stages',...salesStages]))+
    metrics([['Opportunities',rows.length],['Annual value',money(sum(rows,a=>a.annual))],['Weighted revenue',money(sum(rows,a=>a.weighted))],['Weighted gross profit',money(sum(rows,a=>a.weighted*(a.sell-a.buy)/a.sell))]])+
    section('Sales pipeline','Open an account to price its opportunity and review shipment history. Weighted estimates use stage probability and 52 weeks.')+
    table(['Account','Opportunity','Stage','Win probability','Annual value','Owner','Next step'],rows.map(a=>[
      record('account',a.i,a.name),a.opportunity,badge(a.stage),a.probability+'%',money(a.annual),a.owner,a.next
    ]));
}
function agentPortal() {
  const agentLoads=state.loads.filter(l=>l.broker===filters.agent);
  const [,gross,rate,adjustment]=commissionRows('current').find(([name])=>name===filters.agent);
  return tools(select('Sample agent','agent',people.map(person=>[person,person]),filters.agent)+'<button data-action="statement">Download sample statement</button>')+
    metrics([['Assigned loads',agentLoads.length],['Delivered',agentLoads.filter(shipping).length],['Eligible margin',money(gross)],['Dec 11 payout estimate',money(payout(gross,rate,adjustment))]])+
    section('Book of business','Rates on uncovered moves are estimates. Payout includes only delivered loads with signed proof.')+
    shipmentTable(agentLoads);
}
function shipmentTable(rows){
  return table(['Load','Lane','Customer','Status','Sell','Buy','Margin'],rows.map(l=>[record('load',l.id),l.route,l.account,badge(l.status),money(l.customer),money(l.carrier),pct(margin(l),l.customer)]));
}
function rates() {
  const rows=state.loads.filter(l=>matchesFilter('confirmation',rateStatus(l))&&matchesFilter('rateBroker',l.broker)).sort((a,b)=>Number(!!state.rates[a.id])-Number(!!state.rates[b.id])||a.pickupAt.localeCompare(b.pickupAt));
  return tools(choice('Status','confirmation',['All statuses','Needs coverage','Awaiting signature','Confirmed'])+brokerFilter('rateBroker'))+
    metrics([['Loads',rows.length],['Open signatures',rows.filter(l=>rateStatus(l)==='Awaiting signature').length],['Uncovered',rows.filter(l=>!l.carrierName).length]])+
    section('Carrier agreements','Select an uncovered load to assign equipment and capacity. Buy rates are estimates until confirmed.')+
    table(['Load','Carrier','Lane','Pickup · ET','Buy','Gross margin','Confirmation'],rows.map(l=>[record('rate',l.id),l.carrierName||'Open',l.route,datetime(l.pickupAt),money(l.carrier),pct(margin(l),l.customer),badge(rateStatus(l))]));
}
const reason=i=>!shipment(i.load).pod?'Proof pending':i.amount>i.supported?'Charge discrepancy':'Payment timing';
function inbox() {
  const rows=state.invoices.filter(i=>matchesFilter('inquiry',reason(i))&&matchesFilter('reply',state.reviewed[i.id]?'Reviewed':'Open'));
  return tools(choice('Topic','inquiry',['All topics','Payment timing','Charge discrepancy','Proof pending'])+choice('Draft','reply',['All drafts','Open','Reviewed']))+
    metrics([['Inquiries',rows.length],['Awaiting review',rows.filter(i=>!state.reviewed[i.id]).length],['Excess billed',money(sum(rows,i=>i.amount-i.supported))]])+
    section('Carrier correspondence','Open a reference to review the evidence and suggested response. No email leaves this demo.')+
    table(['Invoice','Inquiry','Carrier','Load','Billed','Audit','Reply'],rows.map(i=>[record('payment',i.id),reason(i),i.carrier,record('load',i.load),money(i.amount),badge(i.status),badge(state.reviewed[i.id]?'Reviewed':'Open')]));
}

function assistant() {
  return '<div class="portal-box"><h2>Chat with the workspace</h2><p>Choose one of ten questions or type a question about a sample load, invoice, or commission run.</p><button class="bc-launch" type="button" data-brain-chat>Open BrainOS Chat</button></div>';
}

const chat = mountChat('logistics', {provider:()=>({
  loads:state.loads, invoices:state.invoices, rates:state.rates,
  commissions:commissionRows().map(row=>[...row,payout(...row.slice(1))])
})});

const workspaceSamples=createFreightWorkspaceSamples(()=>({
  loads:state.loads,invoices:state.invoices,rates:state.rates,commissions:commissionRows()
}));
let store;
const views = {lanes,followups,carriers,settings,overview,loads,control,'invoice-audit':invoiceAudit,commissions,analytics,crm,'agent-portal':agentPortal,'rate-confirmation':rates,'payment-inbox':inbox,assistant};
let detachWorkflow;
let renderVersion = 0;
function render() {
  const version = ++renderVersion;
  detachWorkflow?.();
  detachWorkflow = undefined;
  const page = currentPage();
  const [title,,description] = sections[page];
  for (const link of nav.querySelectorAll('.ws-nav-link')) {
    link.classList.toggle('is-current',link.hash === '#' + page);
    if (link.hash === '#' + page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('.ws-breadcrumb > span').textContent=title;
  if (page === 'loads' || page === 'invoice-audit') {
    main.className = 'portal-main';
    main.innerHTML = '<div class="portal-note" role="status"></div><div class="freight-workflow"></div>';
    main.firstElementChild.textContent = message;
    const host = main.lastElementChild;
    import('./freight-workflows.js').then(({mountFreightPage}) => {
      if (version === renderVersion) detachWorkflow = mountFreightPage(host,page,state,download);
    }).catch(() => {
      if (version === renderVersion) host.innerHTML = views[page]();
    });
    return;
  }
  if (page === 'app-store' || page === 'connections') {
    main.className = 'portal-main workspace-marketplace';
    if (!store) {
      main.textContent = 'Loading workspace…';
      import('./store.js').then(({createStore}) => {
        if (version!==renderVersion) return;
        store=createStore({workspaceSamples,logisticsWorkspace:true});
        render();
      }).catch(() => {
        if (version===renderVersion) main.textContent='Workspace unavailable. Please reload.';
      });
      return;
    }
    main.replaceChildren(store.root);
    const sector = new URLSearchParams(location.hash.split('?')[1]).get('industry');
    store.open(page, sector || 'Logistics');
    return;
  }
  main.className = page==='overview'?'home workspace-home':'portal-main';
  main.innerHTML = (page==='overview'?'':'<header class="ds-product-heading"><h1 class="ds-page-title ds-page-title-standard">'+title+'</h1><p class="ds-heading-description">'+description+'</p></header>') +
    '<div class="portal-note" role="status">' + message + '</div>' + views[page]();
  if (page==='lanes')priceLane(main.querySelector('#lane-offer'));
  if (page==='analytics') {
    import('./demo-analytics.js').then(({mountAnalytics})=>{
      if (version!==renderVersion) return;
      mountAnalytics('freight',{host:main.querySelector('#freight-analytics-host'),provider:()=>state.loads.map(load=>({
      id:load.id,lane:load.route,revenue:load.customer,cost:load.carrier,status:load.status,broker:load.broker,
      deliveryAt:load.deliveryAt,pickupAt:load.pickupAt,actualDeliveryAt:load.actualDeliveryAt
    }))});
    }).catch(()=>{
      const host = main.querySelector('#freight-analytics-host');
      if (version===renderVersion && host) host.textContent='Analytics unavailable. Please reload.';
    });
  }
  main.querySelectorAll('.portal-tools button').forEach(b=>b.classList.add('btn', b.classList.contains('secondary-action')?'ghost':'primary'));
  main.querySelectorAll('.portal-box').forEach(b=>b.classList.add('panel'));
}

function download(name, csv) {
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDetail(type,id) {
  if(type==='task')return taskDetail(id);
  if(type==='carrier'){
    const c=carrierRows()[id];
    return [c.name,c.equipment+' · '+pct(c.timely.length,c.delivered.length)+' delivery performance'+shipmentTable(c.loads)];
  }
  if(type==='payee'){
    const [name,gross,rate,adj]=commissionRows('current')[id];
    return [name+' · December 11',money(gross)+' × '+Math.round(rate*100)+'% + '+money(adj)+' = '+money(payout(gross,rate,adj))+shipmentTable(state.loads.filter(l=>l.broker===name&&shipping(l)&&l.pod))];
  }
  if(type==='load'||type==='rate'){
    const l=shipment(id);
    const overview=l.account+' · '+l.broker+'<br>'+l.route+' · '+l.equipment+' · '+l.distance+' mi<br>'+l.reference+' · '+l.status+
      table(['Stop · ET','Appointment','Actual'],[['Pickup',datetime(l.pickupAt),datetime(l.actualPickupAt)],['Delivery',datetime(l.deliveryAt),datetime(l.actualDeliveryAt)]])+
      '<p>'+[l.carrierName||'Unassigned',rateStatus(l)].join(' · ')+'<br>Sell '+money(l.customer)+' · Buy '+money(l.carrier)+'<br>Gross profit '+money(margin(l))+' · '+pct(margin(l),l.customer)+'</p>';
    if(type==='rate'){
      const carriers=carrierRows().filter(c=>c.equipment===l.equipment);
      const rate=commissionRows('current').find(([name])=>name===l.broker)?.[2]||0;
      const agreement='<p>Agent '+l.broker+' · '+Math.round(rate*100)+'% of margin · '+money(margin(l)*rate)+' estimated commission</p>'+
        (state.rates[id]?'<p>Signed sample agreement on file. '+(state.proof[id]||'Rate sheet')+' · '+l.reference+' · '+l.broker+'</p>':
        tools('<label>Supporting evidence<select class="select" id="agreement-proof"><option>Rate sheet</option><option>Broker email</option><option>Customer tender</option></select></label>')+
        '<p>Confirming signs this fictional agreement on behalf of '+l.broker+'. No document will be sent.</p>');
      return [id+' rate confirmation',overview+(!l.carrierName?'<label>Available carriers<select id="capacity" class="select">'+options(carriers.map(c=>[c.name,c.name]))+'</select></label><p>Assign at the estimated buy rate, then review the signature.</p>':agreement),!l.carrierName?'Assign carrier':state.rates[id]?'':'Confirm sample rate'];
    }
    return [id+' · '+workflow(l),overview+
      '<p>'+(l.billingHold|| (l.pod?'Proof of delivery on file.':'Proof pending.'))+(state.notes[id]?' Dispatch follow-up recorded.':'')+(l.billed?' Draft '+l.billed+' · '+money(l.customer)+' · Net 30':'')+'</p>'+boardLink(l),
      workflow(l)==='Ready to bill'?'Create invoice draft':state.notes[id]||shipping(l)?'':'Record dispatch follow-up'];
  }
  if(type==='account'){
    const a=opportunity(state.accounts[id],Number(id));
    const fields=[['volume','Loads per week',a.volume],['sell','Sell per load ($)',a.sell],['buy','Buy per load ($)',a.buy]];
    return [a.name,a.owner+' · '+a.opportunity+'<br>'+a.next+
      '<form id="pricing" data-account="'+id+'"><div class="portal-tools">'+fields.map(([k,t,v])=>'<label>'+t+'<input class="input" name="'+k+'" type="number" min="1" max="100000" required value="'+v+'"></label>').join('')+
      '<label>Stage<select class="select" name="stage">'+options(salesStages.map(v=>[v,v]),a.stage)+'</select></label></div><p id="estimate"></p><button class="btn primary">Save opportunity</button></form>'+shipmentTable(a.loads)];
  }
  const i=state.invoices.find(i=>i.id===id);
  const evidence=i.carrier+' · '+i.load+'<br>Submitted '+money(i.amount)+' · Supported '+money(i.supported)+'<br>'+i.document;
  if(type==='invoice') return [id,evidence,i.status==='Review'?(i.amount>i.supported?'Approve supported amount':'Hold for proof of delivery'):''];
  const answer=!shipment(i.load).pod?'Please send a signed proof of delivery so we can finish the review.':i.amount>i.supported?'The rate agreement supports '+money(i.supported)+'. Please provide receipts for the additional '+money(i.amount-i.supported)+'.':'The signed rate and delivery paperwork match. We will share the remittance reference once settlement is scheduled.';
  return [reason(i)+' · '+id,evidence+'<p><b>Draft reply</b><br>Thanks for checking on '+id+'. '+answer+'</p>'+boardLink(shipment(i.load)),state.reviewed[id]?'':'Mark draft reviewed'];
}

const mutations = {
  draft:id=>{
    const l=shipment(id);
    if(workflow(l)==='Ready to bill'){
      l.billed='AR-'+id.slice(3);
      message='Invoice draft '+l.billed+' created for '+l.account+'.';
    }
  },
  load:id=>{
    state.notes[id]=true;
    message='Dispatch follow-up recorded in the demo.';
  },
  rate:id=>{
    const l=shipment(id);
    if(!l.carrierName){
      l.carrierName=detailContent.querySelector('#capacity').value;
      l.flag='unconfirmed';
      l.status='Awaiting confirmation';
      message=l.carrierName+' assigned to '+id+'. Open the agreement to confirm its rate.';
      return;
    }
    state.proof[id]=detailContent.querySelector('#agreement-proof').value;
    state.rates[id]=true;
    if(l.status==='Awaiting confirmation') l.status='Confirmed';
    message='Sample rate confirmed.';
  },
  invoice:id => {
    const invoice = state.invoices.find(item => item.id === id);
    invoice.status = invoice.amount > invoice.supported ? 'Approved' : 'Pending proof';
    message = invoice.status === 'Approved' ? 'Supported amount approved in the demo.' : 'Invoice held for proof of delivery.';
  },
  payment:id=>{
    state.reviewed[id]=true;
    message='Draft reviewed in the demo.';
  }
};

detail.addEventListener('input',event=>{
  const form=event.target.closest('#pricing');
  if(!form)return;
  const {volume,sell,buy}=Object.fromEntries(new FormData(form));
  form.querySelector('#estimate').textContent='Annual revenue '+money(volume*sell*52)+' · Profit '+money(volume*(sell-buy)*52)+' · Margin '+pct(sell-buy,sell);
});
detail.addEventListener('submit',event=>{
  if(event.target.id!=='pricing')return;
  event.preventDefault();
  const i=event.target.dataset.account;
  const {volume,sell,buy,stage}=Object.fromEntries(new FormData(event.target));
  state.quoted[i]={volume:+volume,sell:+sell,buy:+buy};
  const a=state.accounts[i];
  if(stage!==a.stage) a.next=['Confirm lane requirements','Collect forecast volumes','Send updated pricing','Confirm contract terms','Schedule kickoff','Log loss reason'][salesStages.indexOf(stage)];
  if(stage!==a.stage)delete state.tasks[i];
  a.stage=stage;
  message='Saved '+a.name+' at '+stage+'.';
  state.activity.unshift([a.name,message]);
  detail.close();
  render();
});

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-action],[data-detail],[data-change],#detail .modal-close,#reset');
  if (!trigger) return;
  if (trigger.matches('.modal-close')) return detail.close();
  if (trigger.matches('#reset')) {
    state = initial();
    store?.reset();
    chat.reset();
    document.documentElement.dataset.theme = 'dark';
    if (nav.dataset.compact === 'true') nav.querySelector('.ws-collapse').click();
    filters = {load:'All loads',week:'current',metric:'revenue',agent:people[0],question:'billing'};
    message = 'Sample workspace reset.';
    render();
    return;
  }
  const {action,detail:type,id,change} = trigger.dataset;
  if (type) {
    returnFocus = trigger;
    const [title,body,label] = getDetail(type,id);
    const mutation=type==='load'&&workflow(shipment(id))==='Ready to bill'?'draft':type;
    detailContent.innerHTML = '<div class="ds-eyebrow">SAMPLE RECORD</div><h2 id="detail-title">' + title + '</h2><div>' + body + '</div>' +
      (label ? '<button class="portal-action btn primary" data-change="' + mutation + '" data-id="' + id + '">' + label + '</button>' : '');
    detail.showModal();
    detail.scrollTop=0;
    detailContent.querySelector('#pricing')?.dispatchEvent(new Event('input',{bubbles:true}));
  }
  if (change) {
    mutations[change](id);
    state.activity.unshift([id,message]);
    detail.close();
    render();
    main.setAttribute('tabindex','-1');
    main.focus({preventScroll:true});
  }
  if (action === 'calculate' || action === 'approve') {
    state.weeks[filters.week] = action === 'calculate' ? 'calculated' : 'approved';
    message = action === 'calculate' ? 'Sample payouts calculated and ready for review.' : 'Sample run approved. Voucher export is ready.';
    render();
    main.querySelector('[data-action="' + (action === 'calculate' ? 'approve' : 'export') + '"]').focus();
  }
  if (action === 'export') {
    download('logistics-commission-vouchers.csv','Payee,Gross margin,Rate,Adjustment,Payout\n' +
      commissionRows().map(([name,gross,rate,adjustment]) => [name,gross,rate,adjustment,payout(gross,rate,adjustment)].join(',')).join('\n'));
  }
  if (action === 'statement') {
    const row = commissionRows('current').find(([person]) => person === filters.agent);
    download('logistics-sample-pay-statement.csv','Payee,Gross margin,Rate,Adjustment,Payout\n' + [...row,payout(...row.slice(1))].join(','));
  }
});

document.addEventListener('change', event => {
  const {choice} = event.target.dataset;
  if (!choice) return;
  if (choice === 'theme') document.documentElement.dataset.theme = event.target.value;
  else filters[choice] = event.target.value;
  message = '';
  render();
  main.querySelector('[data-choice="' + choice + '"]').focus();
});
detail.addEventListener('close', () => { if (returnFocus?.isConnected) returnFocus.focus(); });
window.addEventListener('hashchange', () => {message = ''; detail.close(); render(); window.scrollTo(0,0);});
render();

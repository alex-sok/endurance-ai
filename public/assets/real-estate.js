import './real-estate-statement.js';
import {portfolioBook} from "./real-estate-geography.js";
import {bindStress} from './real-estate-risk.js';
import { quarterlyLetters, bindQuarterlyLetters } from './real-estate-letters.js';
import { split,calendarRows,calendarTable,riskSummary,propertyDownload } from './real-estate-property.js';
import { mountAnalytics } from './demo-analytics.js';
import './site.js';
import { icon } from './icons.js';
import { createStore } from './store.js';
import { portfolio } from './blackwater-portfolio.js';
import { assetRecords } from './blackwater-asset-records.js';
import {deals as dealInbox,pipeline,bindPipeline,resetPipeline} from './real-estate-pipeline.js';
import {comps} from './real-estate-comps.js';
import {investmentMemo} from './real-estate-ic.js';
import {aerialFor, aerialMarkup, mountAerialMaps, renderAerialWorkspace, AERIAL_PRESETS, findPreset, presetForDeal} from './aerial-map.js';
import { qualifies } from './chat-scenarios.js';
import { markets,investors,documents,demoDate } from './real-estate-model.js';
import { assetBook,assetDetail,assetManagementReport,assetRows,debtSchedule,insuranceBook,leaseRows,portfolioTotal,weighted } from './real-estate-assets.js';
import { committee,dealDefaults,diligenceRoom,getDeal,memoText,underwritingResult,workbench } from './real-estate-deals.js';
import { capitalRaising,allocate,cashWorkspace,crm,directory,fundTotals,investorDetail,investorRelations,investorReports,investorRows,letterBuilder } from './real-estate-capital.js';
import { action,card,compact,download,downloadCsv,escapeHtml,link,money,pct,safeCells,stats,table,title } from './real-estate-ui.js';

const main = document.querySelector('#bw-main');
const detail = document.querySelector('#bw-detail');
const detailBody = document.querySelector('#bw-property');
const navigation = document.querySelector('#bw-navigation');
const sidebar = document.querySelector('#bw-sidebar');
const mobile = document.querySelector('.bw-mobile');
const groups = [
  ['', [['overview','Home','grid'],['analytics','Analytics','bars']]],
  ['Portfolio', [['portfolio','Asset Book','building'],['portfolio-book','Portfolio Book','bars'],['management','Asset Management Report','bars'],['rent-trends','Rent Trends','bars'],['debt','Debt Schedule','calc'],['debt-sizing','Debt Sizing','calc'],['insurance','Insurance','check']]],
  ['Acquisitions', [['pipeline','Acquisition Pipeline','inbox'],['workbench','Underwriting Workbench','calc'],['diligence','Diligence Room','check'],['committee','Investment Committee','invoice']]],
  ['Investor relations', [['investors','Investor Relations','users'],['reports','Investor Documents','invoice'],['distributions','Distributions','calc'],['capital','Capital Calls','calc'],['letter','Letter Builder','invoice']]],
  ['Research & operations', [['sale-comps','Sale Comps','building'],['lease-comps','Lease Comps','invoice'],['aerial-map','3D Aerial Location Map','building'],['research','Market Conviction','bars'],['market-briefs','Market Briefs','invoice'],['fundraising','Capital Raising','users'],['crm','CRM & Directory','users'],['calendar','Compliance Calendar','calendar'],['approvals','Approvals Queue','check']]],
  ['Workspace', [['app-store','App Store','grid'],['connections','Connectors','plug'],['settings','Settings','grid']]]
];
const aliases = {asset:'portfolio',memo:'committee',investor:'investors'};
const labels = Object.fromEntries(groups.flatMap(group=>group[1]).map(([key,label])=>[key,label]));
const blank = () => ({drafts:[], evidence:{}, votes:{}, models:{}, checklist:{}, stages:{}, closedWork:new Set(), letter:null, log:[]});
let state = blank();
const store = createStore();
const stagesAnnouncement = Object.assign(document.createElement('p'),{className:'bw-note'});
stagesAnnouncement.setAttribute('role','status');

function decodeMarket(value) {
  try { return decodeURIComponent(value); } catch { return ''; }
}
function current() {
  const [page,id,section] = location.hash.slice(1).split('?')[0].split('/');
  return [page || 'overview',id,section];
}

const monthLabel = month => new Date(month+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
const reviewDate = new Date(demoDate).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});

function monthlyReview(properties) {
  const series = new Map();
  for (const p of properties) {
    for (const row of assetRecords[p.id].monthly) {
      const m=series.get(row.m)||{noi:0,egi:0,units:0,occupied:0,rent:0};
      m.noi+=row.noi;
      m.egi+=row.egi;
      m.units+=p.units;
      m.occupied+=p.units*row.occ;
      m.rent+=p.units*row.rent_inplace;
      series.set(row.m,m);
    }
  }
  const months=[...series.keys()].sort();
  const latest=series.get(months.at(-1));
  const prior=series.get(months.at(-2));
  const growth=(latest.noi/prior.noi-1)*100;
  return `<details class="bw-history"><summary>Monthly operations · ${monthLabel(months.at(-1))} NOI ${money(latest.noi)} · ${growth>0?'+':''}${pct(growth)} vs ${monthLabel(months.at(-2))}</summary>
    <p>Operating history for ${properties.length===1?escapeHtml(properties[0].name):properties.length+' properties'}. Rent and occupancy are weighted by unit count.</p>`+
    table(['Month','Effective gross income','Net operating income','NOI margin','Occupancy','In-place rent'],months.reverse().map(month=>{
      const m=series.get(month);
      return [monthLabel(month),money(m.egi),money(m.noi),pct(m.noi/m.egi*100),pct(m.occupied/m.units),money(m.rent/m.units)];
    }))+'</details>';
}

function home() {
  const launchers = [
    ['portfolio','building','Asset Book','Portfolio and property-level operations.'],
    ['pipeline','inbox','Acquisition Pipeline','Deal intake through investment committee.'],
    ['investors','users','Investor Relations','Capital accounts, allocations, and reporting.'],
    ['management','bars','Asset Management','Operating performance and capital priorities.']
  ];
  return title('Good morning, Morgan.','Review portfolio results and broker submissions from December 7–11, 2026.') +
    `<h2 class="bw-small-heading">Your everyday apps</h2>
    <div class="bw-launchers">${launchers.map(([url,glyph,label,desc])=>`<a class="bw-launch" href="#${url}">
      ${icon(glyph)}<strong>${label}</strong><span>${desc}</span><span>Open app →</span></a>`).join('')}</div>` +
    stats([['Assets under management',compact(portfolioTotal('valuation'))],['NOI T12',compact(portfolioTotal('noi'))],
      ['Weighted occupancy',pct(weighted('occupancy'))],['Pipeline deals that qualify',dealInbox.filter(qualifies).length]]) +
    `<div class="bw-grid">${card('Operating priorities',`<div class="bw-toolbar">${link('debt','Check debt maturities')}${link('calendar','Open compliance calendar')}</div>`+
      '<p>Verify upcoming insurance renewals, check the debt coverage watchlist, and review open work orders.</p>')}
      ${card('Make your next move',`<div class="bw-toolbar">${link('committee','Read IC memos')}${link('approvals','Open approvals queue')}</div>`+
      '<p>Read the deal recommendations and review draft investor allocations.</p>')}</div>` +
    monthlyReview(portfolio) + card('Portfolio snapshot',assetRows(portfolio.slice(0,5)));
}

function aerialWorkspace(id) {
  const query = id || '730 Columbus Ave, New York, NY 10025';
  const preset = presetForDeal(query) || findPreset(query) || aerialFor('westmont');
  const deals = AERIAL_PRESETS.filter(p => p.id.startsWith('D-') || p.id === 'westmont' || p.id === 'ppm-copper-ridge');
  return title('3D Aerial Location Map','Type any address or open a demo deal to generate the oblique aerial, transit overlay, and location scores.') +
    `<section class="aerial-workspace bw-card">
      <form data-form="aerial">
        <label>Street address<input name="address" required maxlength="200" value="${escapeHtml(findPreset(query)||presetForDeal(query)?preset.property.address:query)}" placeholder="730 Columbus Ave, New York, NY 10025"></label>
        <label>Demo deal<select name="deal">${deals.map(p=>`<option value="${escapeHtml(p.id)}"${p.id===preset.id?' selected':''}>${escapeHtml(p.property.name)}</option>`).join('')}</select></label>
        <button class="bw-button demo-primary">Generate map</button>
      </form>
      <div id="aerial-host">${aerialMarkup(preset)}</div>
    </section>`;
}

function research() {
  return title('Market Conviction','Review market conviction, broker evidence and current underwriting questions.') +
    card('Market conviction',table(['Market','Strategy','View','What to verify'],markets.map(safeCells))) +
    card('Research desk',`<p>View the sample evidence behind leasing and sale assumptions.</p><div class="bw-toolbar">${link('sale-comps','Sale comps')}${link('lease-comps','Lease comps')}${link('pipeline','Active deals')}</div>`);
}
function rentTrends() {
  return title('Rent Trends','Compare in-place rent and market rent with the monthly record history.') +
    card('Rent mark-to-market',table(['Property','In-place','Market','Rent gap','Occupancy'],portfolio.map(p=>{
      const market = assetRecords[p.id].performance.rent_market;
      return [link('asset/'+p.id+'/leasing',p.name),money(p.rent),money(market),money(market-p.rent),pct(p.occupancy)];
    })));
}
function sizeDebt(values) {
  const monthlyRate = values.rate/100/12;
  const n = values.amortization*12;
  const mortgageConstant = 12 * (monthlyRate ? monthlyRate/(1-(1+monthlyRate)**-n) : 1/n);
  const byDscr = values.noi/values.dscr/mortgageConstant;
  const byLtv = values.value*values.ltv/100;
  const byYield = values.noi/(values.yield/100);
  return stats([['Maximum sized loan',compact(Math.min(byDscr,byLtv,byYield))],
    ['DSCR constraint',compact(byDscr)],['LTV constraint',compact(byLtv)],['Debt yield constraint',compact(byYield)]]);
}
function debtSizing(id) {
  const p=portfolio.find(x=>x.id===id);
  const defaults = {noi:p?.noi??1380000,value:p?.valuation??24000000,rate:5.75,amortization:30,dscr:1.25,ltv:65,yield:8};
  const fields = [
    ['noi','Stabilized NOI',1,10000000000,1],['value','Appraised value',1,10000000000,1],
    ['rate','Interest (%)',0,25,.01],['amortization','Amortization years',5,40,1],
    ['dscr','Minimum DSCR',1,4,.01],['ltv','Maximum LTV (%)',1,95,.1],['yield','Minimum debt yield (%)',1,40,.1]
  ];
  return title('Debt Sizing','Compare DSCR, LTV, and debt yield constraints before requesting a term sheet.') +
    card('Refinance calculator',`<form class="bw-toolbar" data-form="sizing">
      ${fields.map(([key,label,min,max,step])=>`<label>${label}<input type="number" name="${key}" min="${min}" max="${max}" step="${step}" value="${defaults[key]}" required></label>`).join('')}
      <button class="bw-button demo-primary">Calculate sizing</button></form>
      <div id="sizing-result" aria-live="polite">${sizeDebt(defaults)}</div>`);
}
function marketBriefs() {
  return title('Market Briefs','Fictional brokerage notes and market developments used in underwriting.') +
    card('Brokerage and industry notes',table(['Date','Market','Signal','Action'],[
      ['2026-12-11','Charlotte','Pipeline concessions rising on new supply','Use effective rents in first-year model'],
      ['2026-12-10','Mesa','Two suburban warehouse leases renewed','Verify term, TI and landlord work in the rent comps'],
      ['2026-12-09','Tampa','Storm deductible quotes vary between carriers','Confirm cost and cash reserve before advancing'],
      ['2026-12-08','Atlanta','Infill industrial leasing remains selective','Verify rollover calendar and weighted average lease term']
    ]));
}
function calendar() {
  const rows=calendarRows();
  return title('Compliance Calendar','Review obligations by property. Open an asset to record evidence or reopen a review.')+riskSummary(rows,state)+
    card('Calendar','<div class="bw-toolbar"><label>Event type<select id="event-filter"><option>All events</option>'+[...new Set(rows.map(r=>r.type))].map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+action('Export calendar','export','calendar')+action('Add open dates to calendar','ics','all')+'</div><div data-filter-result="calendar">'+calendarTable(rows,state)+'</div>');
}
function approvals() {
  return title('Approvals Queue','Review fictional capital call and distribution drafts before recording a decision.') +
    card('Review queue',table(['Reference','Type','Purpose','Amount','Status','Action'],state.drafts.map(d=>[
      escapeHtml(d.id)+(d.allocations?'<br>'+action('Payments','export','proposal:'+d.id):''),d.kind==='call'?'Capital call':'Distribution',escapeHtml(d.purpose),money(d.amount),escapeHtml(d.status),
      d.status==='Draft'?`${action('Approve demo','approve',d.id,true)} ${action('Return','decline',d.id)}`:'Reviewed'
    ]))) +
    card('Session activity',table(['Event','Record'],state.log.map(x=>[escapeHtml(x.type),escapeHtml(x.id)])));
}
function settings() {
  return title('Workspace Settings','Fictional workspace controls and activity.') +
    card('Workspace data','<p>This workspace uses original Blackwater demo fixtures and additional fictional examples. Draft actions stay in this tab. Reset clears the current session.</p>' +
      action('Reset sample workspace','reset','confirm')) +
    card('Activity log',table(['Event','Record'],state.log.map(x=>[escapeHtml(x.type),escapeHtml(x.id)])));
}

const views = {
  overview:home,analytics:()=>'<div id="real-estate-analytics"></div>',portfolio:assetBook,'portfolio-book':id=>portfolioBook(id,state),management:()=>assetManagementReport(state),'rent-trends':rentTrends,debt:debtSchedule,'debt-sizing':debtSizing,insurance:insuranceBook,
  asset:(id,section)=>assetDetail(id,section,state),pipeline:()=>'<div id="pipe-host">'+pipeline(state)+'</div>',workbench:id=>workbench(id,state),
  diligence:id=>diligenceRoom(id,state),committee:()=>committee(state),memo:id=>investmentMemo(id,state),
  investors:investorRelations,investor:investorDetail,reports:investorReports,
  distributions:()=>cashWorkspace('distribution',state),capital:()=>cashWorkspace('call',state),
  letter:id=>id==='compose'||investors.some(r=>r.id===id)?letterBuilder(state):quarterlyLetters(),crm:directory,research,'market-briefs':marketBriefs,fundraising:capitalRaising,calendar,approvals,settings,
  'sale-comps':(market,type)=>comps('sale-comps',market&&decodeMarket(market),type),'lease-comps':(market,type)=>comps('lease-comps',market&&decodeMarket(market),type),
  'aerial-map':id=>aerialWorkspace(id&&decodeMarket(id))
};

function closeNavigation() {
  sidebar.classList.remove('is-open');
  mobile.setAttribute('aria-expanded','false');
}

function render() {
  const [raw,id,section]=current();
  const page=Object.hasOwn(views,raw)||['app-store','connections'].includes(raw)?raw:'overview';
  const active=aliases[page]||page;
  const title=labels[active];
  document.querySelector('#bw-crumb').textContent=title;
  for (const item of navigation.querySelectorAll('a')) {
    if (item.hash==='#'+active) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  }
  navigation.querySelector('[aria-current="page"]')?.scrollIntoView({block:'nearest',container:'nearest'});
  main.classList.toggle('bw-market',['app-store','connections'].includes(page));
  if (page==='app-store'||page==='connections') {
    main.replaceChildren(store.root);
    store.open(page,page==='app-store'?(new URLSearchParams(location.hash.split('?')[1]).get('industry')||'Real estate'):undefined);
  } else {
    main.innerHTML=views[page](id,section);
    if(page==="debt") bindStress(main);
    if(page==='letter'&&main.querySelector('.letter-library')) bindQuarterlyLetters(main,id);
    if(page==='pipeline') bindPipeline(main.querySelector('#pipe-host'),state,announce);
    if(page==='analytics') mountAnalytics('real-estate',{host:main.querySelector('#real-estate-analytics')});
    if(page==='memo'||page==='aerial-map') mountAerialMaps(main).catch(()=>{});
    if(page==='aerial-map') {
      main.querySelector('[name=deal]')?.addEventListener('change', event => {
        const preset = presetForDeal(event.target.value);
        const input = main.querySelector('[name=address]');
        if (preset && input) input.value = preset.property.address;
      });
    }
    if(page==='aerial-map'&&id) {
      const host=main.querySelector('#aerial-host');
      const query=decodeMarket(id);
      if(host && query && !findPreset(query) && !presetForDeal(query)) renderAerialWorkspace(host, query).catch(()=>{});
    }
    const badge=main.querySelector('.bw-title .bw-badge');
    if (badge) {
      const period=['overview','portfolio','portfolio-book','management','rent-trends'].includes(active)
        ? 'Monthly history · Jun 2025 – Jul 2026'
        : ['pipeline','workbench','committee','diligence'].includes(active)
          ? 'Acquisitions · 2026 year to date' : '';
      badge.textContent='Sample review · '+reviewDate;
      if(period) badge.insertAdjacentHTML('afterend','<span class="bw-period">'+period+'</span>');
    }
    if(page==='asset'&&(!section||section==='overview')&&assetRecords[id]) {
      const selected=portfolio.filter(p=>p.id===id);
      if(selected.length) main.querySelector('.bw-tabs')?.insertAdjacentHTML('afterend',monthlyReview(selected));
    }
    main.prepend(stagesAnnouncement);
  }
}

function announce(type,id) {
  state.log.unshift({type,id});
  stagesAnnouncement.textContent=type+' · '+id;
}

function openDialog(html) {
  detailBody.innerHTML=html;
  if(!detail.open) detail.showModal();
}

function searchWorkspace() {
  openDialog('<h2 id="bw-detail-title">Search workspace</h2><input class="bw-search" type="search" aria-label="Search workspace" placeholder="Pages, properties, or deals"><div id="bw-search-results"></div>');
  const field = detailBody.querySelector('input');
  const result = detailBody.querySelector('#bw-search-results');
  const records = [
    ...Object.entries(labels).map(([key,v])=>[v,key]),...portfolio.map(p=>[p.name,'asset/'+p.id]),
    ...dealInbox.map(d=>[d[1]+' · '+d[0],'memo/'+d[0]])
  ];
  const update = () => {
    const query=field.value.trim().toLowerCase();
    result.innerHTML=`<ul class="bw-list">${records.filter(([name])=>name.toLowerCase().includes(query)).slice(0,12).map(([name,hash])=>
      `<li><a class="bw-link" href="#${escapeHtml(hash)}">${escapeHtml(name)}</a></li>`).join('')}</ul>`;
  };
  field.addEventListener('input',update);
  field.focus();
  update();
}

function exportRecord(key) {
  const [kind,id] = key.split(':');
  if(kind==='memo') return download(id+'-investment-memo.txt',memoText(id));
  if(kind==='assets') return downloadCsv('asset-book.csv',['Property','Market','Units','Occupancy','NOI T12','Valuation'],portfolio.map(p=>[p.name,p.market,p.units,p.occupancy,p.noi,p.valuation]));
  if(kind==='rent'&&assetRecords[id]) return downloadCsv(id+'-rent-roll.csv',['Unit','Floor plan','Rent','Market','Status','Lease end'],assetRecords[id].leases.map(l=>[l.unit,l.fp,l.rent,l.market,l.status,l.lease_end]));
  if(kind==='fin'&&assetRecords[id]) return downloadCsv(id+'-financials.csv',['Month','Income','NOI','Occupancy'],assetRecords[id].monthly.map(m=>[m.m,m.egi,m.noi,m.occ]));
  if(kind==='debt') return downloadCsv('debt-schedule.csv',['Property','Balance','DSCR','Maturity'],portfolio.map(p=>[p.name,p.balance,p.dscr,p.maturity]));
  if(kind==='investors'||kind==='investor') return downloadCsv((id||'investor-register')+'.csv',['Investor','Commitment','Paid-in','Distributions','NAV'],investors.filter(r=>!id||r.id===id).map(r=>[r.name,r.commitment,r.paid,r.distributed,r.nav]));
  if(kind==='calendar') return downloadCsv('compliance-calendar.csv',['Date','Event','Property','Owner'],calendarRows().map(r=>[r.date,r.type,r.asset.name,r.owner]));
  if(kind==='letter'&&state.letter) return download('investor-letter-draft.txt',Object.values(state.letter).join('\n\n'));
  if(kind==='document') {
    const d=documents.find(row=>row.id===id);
    if(d) return download(id+'-fictional-document.txt',[d.title,d.date,d.body].join('\n\n'));
  }
  if(kind==='proposal'){
    const draft=state.drafts.find(d=>d.id===id);
    if(draft?.allocations)return downloadCsv(id+'-payments.csv',['Participant','Role','Capital','Payment'],draft.allocations);
  }
  if(kind==='draft') {
    const draft=state.drafts.find(row=>row.id===id);
    if(draft) return downloadCsv(id+'-allocation.csv',['Investor','Share','Amount'],allocate(draft.amount,draft.kind).map(x=>[x.row.name,x.share,x.amount]));
  }
}

const forms = {
  evidence({key,note}){
    if(!note.trim())return;
    state.evidence[key]=note.trim();
    announce('Evidence recorded',key);
    render();
  },
  propertyModel({kind,...params}){
    const id=current()[1];
    state.models[kind+'/'+id]=params;
    announce('Scenario updated',assetRecords[id]&&id);
    render();
  },
  aerial({address,deal}) {
    const query = (address||'').trim() || deal;
    const host = document.querySelector('#aerial-host');
    if (!host || !query) return;
    location.hash = 'aerial-map/' + encodeURIComponent(query);
    renderAerialWorkspace(host, query).catch(()=>{
      host.innerHTML = aerialMarkup(aerialFor(query, deal));
      mountAerialMaps(host).catch(()=>{});
    });
  },
  sizing(raw) {
    const values=Object.fromEntries(Object.entries(raw).map(([key,value])=>[key,Number(value)]));
    if(Object.values(values).some(value=>!Number.isFinite(value))) return;
    document.querySelector('#sizing-result').innerHTML=sizeDebt(values);
  },
  vote(values) {
    if(!getDeal(values.id)) return;
    state.votes[values.id]={decision:values.decision,note:values.note};
    if(values.decision==='Pass') state.stages[values.id]='Passed';
    else if(values.decision==='Advance') state.stages[values.id]='Diligence';
    announce('Committee decision recorded',values.id);
    render();
  },
  model({id,...raw}) {
    const deal=getDeal(id);
    if(!deal) return;
    const values=Object.fromEntries(Object.keys(dealDefaults(deal)).map(key=>[key,Number(raw[key])]));
    if(Object.values(values).some(value=>!Number.isFinite(value))) return;
    state.models[id]=values;
    document.querySelector('#model-result').innerHTML=underwritingResult(values,deal);
  },
  capital(values) {
    const amount=Number(values.amount);
    const max=values.kind==='call'?fundTotals.commitment-fundTotals.paid:25000000;
    if(!Number.isFinite(amount)||amount<1||amount>max) return;
    const id=(values.kind==='call'?'CC':'DR')+'-'+String(state.drafts.length+1).padStart(3,'0');
    state.drafts.push({...values,id,amount,status:'Draft'});
    announce('Draft allocation prepared',id);
    render();
  },
  letter(values) {
    const r=investors.find(row=>row.id===values.investor);
    if(!r) return;
    state.letter={recipient:r.name,subject:values.subject,body:values.body};
    announce('Letter drafted',r.id);
    render();
  }
};

// Keep canonical page titles in the breadcrumb, workspace search and tooltips.
const shortLabels = {
  pipeline:'Pipeline', workbench:'Underwriting', diligence:'Diligence', committee:'Committee',
  reports:'Documents', approvals:'Approvals'
};
navigation.innerHTML=groups.map(([heading,items])=>
  (heading?`<p class="bw-nav-title">${heading}</p>`:'')+items.map(([key,label,glyph])=>
    `<a class="bw-nav-link" href="#${key}" title="${label}">${icon(glyph)}<span>${shortLabels[key]||label}</span></a>`).join('')).join('');
for(const el of document.querySelectorAll('[data-ui-icon]')) {
  el.innerHTML=el.dataset.uiIcon==='search'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg>':icon(el.dataset.uiIcon);
}
mobile.addEventListener('click',()=>{
  const open=sidebar.classList.toggle('is-open');
  mobile.setAttribute('aria-expanded',String(open));
  if(open) sidebar.querySelector('a').focus();
});
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')) {
    event.preventDefault(); searchWorkspace();
  }
  if(event.key==='Escape') closeNavigation();
});
document.addEventListener('click',event=>{
  const el = event.target.closest('a,button');
  if(!el) return;
  if(el.classList.contains('bw-skip')) {event.preventDefault();main.focus();return;}
  if(el.closest('#bw-sidebar')&&el.matches('a')) closeNavigation();
  if(el.hasAttribute('data-search')) searchWorkspace();
  propertyDownload(el,state);
  if(el.dataset.propose){
    const p=portfolio.find(x=>x.id===el.dataset.propose);
    const {cash,allocations}=split(p,assetRecords[p.id],state);
    const id='JV-'+String(state.drafts.length+1).padStart(3,'0');
    state.drafts.push({id,amount:cash,kind:'property',allocations,purpose:p.name+' · Quarterly operating cash',status:'Draft'});
    announce('Property distribution submitted',id);
    location.hash='approvals';
  }
  if(el.dataset.reopen){
    delete state.evidence[el.dataset.reopen];
    announce('Review reopened',el.dataset.reopen);
    render();
  }
  if(el.dataset.follow){
    const key='ar/'+el.dataset.follow;
    state.checklist[key]=!state.checklist[key];
    announce(state.checklist[key]?'Follow-up recorded':'Follow-up removed',el.dataset.follow);
    render();
  }
  if(el.dataset.export) exportRecord(el.dataset.export);
  if(el.dataset.closeWork) {
    state.closedWork.add(el.dataset.closeWork);
    announce('Work order closed in demo',el.dataset.closeWork);
    render();
  }
  if(el.dataset.document) {
    const d=documents.find(r=>r.id===el.dataset.document);
    if(d) openDialog(`<h2 id="bw-detail-title">${escapeHtml(d.title)}</h2><p>${escapeHtml(d.date)} · Fictional document</p><p>${escapeHtml(d.body)}</p>${action('Download','export','document:'+d.id)}`);
  }
  const decision=el.dataset.approve||el.dataset.decline;
  if(decision) {
    const d=state.drafts.find(r=>r.id===decision&&r.status==='Draft');
    if(d) {
      d.status=el.dataset.approve?'Approved':'Returned';
      announce('Draft '+d.status.toLowerCase()+' in demo',d.id);
      render();
    }
  }
  if(el.dataset.reset) {
    state=blank();
    resetPipeline();
    store.reset();
    stagesAnnouncement.textContent='Sample workspace reset.';
    render();
  }
});
main.addEventListener('submit',event=>{
  const handler=forms[event.target.dataset.form];
  if(!handler) return;
  event.preventDefault();
  handler(Object.fromEntries(new FormData(event.target)));
});
function refresh(target, html) {
  const destination=main.querySelector('[data-filter-result="'+target+'"]');
  if(destination) destination.innerHTML=html;
}
main.addEventListener('change',event=>{
  const field=event.target;
  if(field.dataset.dealRoute) location.hash=field.dataset.dealRoute+'/'+field.value;
  if(field.dataset.dealStage) {
    state.stages[field.dataset.dealStage]=field.value;
    announce('Pipeline stage updated',field.dataset.dealStage);
  }
  if(field.dataset.diligence) state.checklist[field.dataset.diligence]=field.checked;
  if(field.id==='asset-select')for(const el of main.querySelectorAll('[data-section]'))el.href='#asset/'+field.value+'/'+el.dataset.section;
  if(field.id==='switch-property')location.hash='asset/'+field.value+'/'+(current()[2]||'overview');
  if(field.id==='event-filter') refresh('calendar',calendarTable(calendarRows().filter(r=>field.value==='All events'||r.type===field.value),state));
});
main.addEventListener('input',event=>{
  const field=event.target;
  const target=field.dataset.filter;
  if(!target) return;
  const q=field.value.trim().toLowerCase();
  if(target==='assets') refresh(target,assetRows(portfolio.filter(p=>(p.name+' '+p.market).toLowerCase().includes(q))));
  if(target==='leases') refresh(target,leaseRows(assetRecords[current()[1]],q));
  if(target==='investors') refresh(target,investorRows(q));
  if(target==='contacts') refresh(target,crm(q));
});
window.addEventListener('hashchange',()=>{
  closeNavigation();
  if(detail.open) detail.close();
  stagesAnnouncement.textContent='';
  render();
  scrollTo(0,0);
});
render();

import {journal,combine} from './real-estate-ledger.js';
import {downloadCsv,escapeHtml as esc} from './real-estate-ui.js';
const sum=v=>v.reduce((a,b)=>a+b,0);
// The display may align January to December, but trailing windows always end at the period close.
const trailing=(v,n)=>sum(v.slice(-n))/n;
const fmt=n=>n<0?'('+(-n).toLocaleString('en-US')+')':n===0?'–':n.toLocaleString('en-US');
const date=s=>new Date(s+'-01T12:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
const style=`
:host{display:block;min-width:0;margin:20px 0;color:var(--brand-ink);font:14px/1.4 var(--demo-font);container-type:inline-size}
*{box-sizing:border-box}
article{border:1px solid var(--brand-rule);border-radius:12px;background:var(--brand-paper);overflow:hidden}
header,footer{padding:17px 19px}
small,footer{font-size:12px;color:var(--brand-muted)}
small{font-weight:600;letter-spacing:.05em;text-transform:uppercase}
h2{font:500 30px/1.1 var(--demo-display);margin:6px 0}
nav{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:13px}
button,select{background:var(--brand-paper);border:1px solid var(--brand-rule);border-radius:6px;font:inherit;font-size:13px;color:inherit;cursor:pointer;padding:7px 10px;max-width:100%}
select{font-weight:600}
button:hover,select:hover{background:var(--brand-secondary)}
button[data-export]{margin-left:auto}
button[data-export],button[aria-pressed=true]{background:var(--brand-ink);color:var(--on-action,white);border-color:transparent}
button[aria-pressed=true]::before{content:'✓ '}
:focus-visible{outline:2px solid var(--brand-brown);outline-offset:2px}
section:focus-visible,th button:focus-visible{outline-offset:-2px}
section{max-height:65vh;overflow:auto}
table{width:100%;border-spacing:0;font-variant-numeric:tabular-nums;font-size:13px;white-space:nowrap}
th,td{padding:9px 12px;text-align:right;border-bottom:1px solid var(--brand-line);background:var(--brand-paper)}
th:first-child{text-align:left;position:sticky;left:0;z-index:1;border-right:1px solid var(--brand-line);white-space:normal;min-width:227px;max-width:265px}
thead th{position:sticky;top:0;background:var(--brand-secondary);z-index:2;font-size:12px}
thead th:first-child{z-index:3}
td{min-width:100px}
.group>*{background:var(--brand-inset);font-weight:600}
.group th{padding:0}
.group:not(.continuation) th>small{padding:0 10px 6px 30px}
th button{display:flex;gap:7px;align-items:center;text-align:left;width:100%;font:inherit;border:0;background:transparent;min-height:39px}
th button:before{content:'+';width:13px;flex:none;font-size:16px}
th button[aria-expanded=true]:before{content:'−'}
.detail th{font-weight:400;padding-left:23px}
i{display:inline-block;font:11px monospace;color:var(--brand-muted);margin-right:7px}
.subtotal>*{font-weight:bold;background:var(--brand-selected)}
.key>*{background:var(--brand-rule);font-weight:650;padding-block:12px}
.detail:hover>*{background:var(--brand-inset)}
td:nth-child(2){font-weight:650}
@container(max-width:540px){
header,footer{padding:12px}
h2{font-size:24px}
nav{gap:5px}
nav>*{flex:auto;font-size:12px;padding:8px 6px}
table{font-size:12px}
th:first-child{min-width:min(133px,53cqw);max-width:52cqw}
th,td{padding:8px 6px}
td{min-width:84px}
th button{padding:7px 5px;gap:3px}
.detail th{padding-left:9px}
i{display:block}
}
@media print{nav{display:none}section{max-height:none;overflow:visible}table{font-size:6pt}th,td,th:first-child{min-width:0;padding:2px}tr{break-inside:avoid}}
.summary{overflow:auto;margin:0 16px 14px;border-radius:7px;border:1px solid var(--brand-line)}
.summary :is(td,th){padding:5px 9px;min-width:80px;font-weight:450}
.summary th:first-child{min-width:50px;width:15%}
.summary tbody th,.summary tbody td:nth-child(odd){background:var(--brand-inset)}
.summary thead th,.summary tfoot :is(td,th){font-weight:650;background:var(--brand-secondary)}
.summary tbody tr:hover>*{background:var(--brand-selected)}
.summary thead th{white-space:normal;line-height:1.25}
.explanation{padding:0 16px 12px}.caption{font-size:12px;color:var(--brand-muted);margin-top:8px}
#metric{font-size:15px;font-weight:600;border:0;padding-left:0}
#actions{padding:0 16px 12px}
section th small{display:block;text-transform:none;font-size:11px;letter-spacing:0;color:inherit;font-weight:400}
section :is(.detail,.group) td:nth-child(2){background:var(--brand-secondary)}
section .continuation th{padding:5px 10px 5px 32px}
section .continuation td{padding-block:6px}
section .continuation>*{border-top:0}
section .continuation:not(.key)>*{font-weight:400}
@container(max-width:540px){
 .summary{margin-inline:5px}
 .summary :is(td,th){min-width:0;padding:6px 3px;font-size:11px}
 .summary th:first-child{min-width:30px;width:12%}
 .summary thead th{min-width:55px}
 #actions{padding-inline:6px}
 nav button{font-size:12px;padding:8px 5px}
 section th:first-child{min-width:115px;max-width:45cqw}
 section th small{font-size:10px}
}
`;
class OperatingStatement extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const root=this.attachShadow({mode:'open'});
  const {name,units,commercial,periods,history}=JSON.parse(this.dataset.report);
  const budget=periods.length-1;
  let selected=history?[0,budget,3]:[0,periods.length>5?5:1];
  let expanded=new Set(),per=false,metric=history?'Net operating income':'Net operating cash flow';
  const cache=new Map();
  function get(i){
    if(!cache.has(i)){
      const rows=combine(periods[i].sets.map(set=>journal(set,commercial)));
      if(history&&i===2){
        const plan=get(1);
        rows.forEach((r,j)=>r.v=r.v.map((x,k)=>x-plan[j].v[k]));
      }
      cache.set(i,rows);
    }
    return cache.get(i);
  }
  const dates=periods.map(p=>p.sets[0].map(m=>date(m.m)));
  const months=i=>dates[i];
  const amount=v=>fmt(Math.round(per?v/units:v));
  const size=commercial?'sf':'unit';
  const label=i=>history?periods[i].name:periods[i].name.replace(/ · Y\d/,' '+periods[i].sets[0][0].m.slice(0,4));
  const buttons=periods.map((_,i)=>i);
  if(history)buttons.splice(0,buttons.length,0,budget,3,1,2,4,5,6,7);
  const ref=get(0);
  root.innerHTML='<article><header><small>'+esc(name)+(units?' · '+fmt(units)+(commercial?' sf':' units'):'')+'</small><h2>'+(history?'Operating statement':'Monthly cash flow')+'</h2>'+
    '<div class="caption">Compare periods · Select one or more</div><nav id="choices">'+buttons.map(i=>'<button data-id="'+i+'">'+esc(label(i))+'</button>').join('')+'</nav>'+
    '<div class="caption" id="dates"></div><nav><select aria-label="Monthly comparison account" id="metric">'+ref.map(r=>'<option '+(r.label===metric?'selected':'')+'>'+esc(r.label)+'</option>').join('')+'</select>'+
    (units?'<select aria-label="Reporting basis" id="basis"><option value="0">USD</option><option value="1">Per '+size+'</option></select>':'')+'</nav></header>'+
    '<div class="summary"></div><nav id="actions"><button data-all>Expand all</button><button data-none>Collapse all</button><button data-export>Export CSV ↓</button></nav>'+
    '<div class="caption explanation">T3 and T6 are monthly averages for the last 3 and 6 months of each period. '+(history?'Trailing actuals and their budget end in July. Calendar years end in December.':'Operating cash flow excludes sale proceeds. Year five includes a separate equity cash flow line.')+'</div>'+
    '<section tabindex="0" aria-label="Monthly operating statement"><table></table></section>'+
    '<footer>Fictional records · Modeled account allocations. Deductions appear in parentheses. Expenses are positive and deducted from income. '+
    (history?'T12 variance is actual less budget. Historical budget uses actual debt and capital. The fixed 2027 budget assumes 3.5% income growth, 4.5% expense growth and $375 per unit in reserves.':'Projected months allocate annual assumptions. Year one begins January 2027. Expense mix uses the deal model or a 36% expense ratio.')+
    ' CSV includes all accounts and months for selected periods.</footer></article><style>'+style+'</style>';
  const q=s=>root.querySelector(s);
  const aligned=periods.map((p,i)=>{
    const order=months(i).map((_,k)=>k);
    order.sort((a,b)=>periods[i].sets[0][a].m.slice(-2)-periods[i].sets[0][b].m.slice(-2));
    return order;
  });
  const chronological=Array.from({length:12},(_,k)=>k);
  const indices=i=>selected.length>1?aligned[i]:chronological;
  function summary(){
    root.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',selected.includes(+b.dataset.id)));
    const ranges=[...new Set(selected.map(i=>months(i)[0]+' – '+months(i)[11]))];
    q('#dates').textContent=ranges.join('  /  ')+(selected.length>1?' · Aligned by calendar month':'');
    const first=selected[0],order=indices(first);
    const values=selected.map(i=>{
      const row=get(i).find(r=>r.label===metric);
      return indices(i).map(k=>row.v[k]);
    });
    q('.summary').innerHTML='<table aria-label="Monthly comparison"><thead><tr><th>Mo.</th>'+selected.map(i=>'<th>'+esc(label(i))+'</th>').join('')+'</tr></thead><tbody>'+
      order.map((j,k)=>'<tr><th>'+months(first)[j].slice(0,3)+'</th>'+values.map((v,x)=>'<td title="'+months(selected[x])[indices(selected[x])[k]]+'">'+amount(v[k])+'</td>').join('')+'</tr>').join('')+
      '</tbody><tfoot>'+[3,6].map(n=>'<tr><th>T'+n+' avg</th>'+selected.map(i=>'<td>'+amount(trailing(get(i).find(r=>r.label===metric).v,n))+'</td>').join('')+'</tr>').join('')+
      '<tr><th>Total</th>'+values.map(v=>'<td>'+amount(sum(v))+'</td>').join('')+'</tr></tfoot></table>';
  }
  function render(){
    const first=selected[0],orders=selected.map(indices);
    const heads=orders[0].map(k=>months(first)[k].slice(0,selected.length===1?8:3));
    // The exit line exists only in year five. Match by GL code or subtotal name.
    const key=r=>r.code||r.label;
    const ledgers=selected.map(i=>new Map(get(i).map(r=>[key(r),r])));
    const longest=selected.map(get).sort((a,b)=>b.length-a.length)[0];
    q('section table').innerHTML='<thead><tr><th>GL account</th><th>12 mo. total</th><th>T3 avg</th><th>T6 avg</th>'+heads.map(m=>'<th>'+m+'</th>').join('')+'</tr></thead><tbody>'+longest.map(({code,label:title,type})=>{
      const child=typeof type==='number';
      if(child&&!expanded.has(type))return '';
      const text=code?'<i>'+code+'</i>'+title:title;
      const caption=type==='group'?'<button data-code="'+code+'" aria-expanded="'+expanded.has(code)+'"><span>'+text+'</span></button>':text;
      const rows=selected.flatMap((i,x)=>{
        const r=ledgers[x].get(code||title);
        return r?[{i,v:r.v,order:orders[x]}]:[];
      });
      return rows.map(({i,v,order},x)=>'<tr class="'+(child?'detail':type)+(x?' continuation':'')+'"><th scope="row">'+(x?'':caption)+'<small>'+esc(label(i))+'</small></th><td>'+amount(sum(v))+'</td><td>'+amount(trailing(v,3))+'</td><td>'+amount(trailing(v,6))+'</td>'+order.map(k=>'<td>'+amount(v[k])+'</td>').join('')+'</tr>').join('');
    }).join('')+'</tbody>';
  }
  root.addEventListener('change',e=>{
    if(e.target.id==='metric')metric=e.target.value;
    if(e.target.id==='basis'){per=!!+e.target.value;render()}
    summary();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-export')){
      const data=selected.flatMap(i=>get(i).map(r=>[label(i),months(i)[0]+' – '+months(i)[11],r.code,r.label,...indices(i).map(j=>r.v[j]),sum(r.v),trailing(r.v,3),trailing(r.v,6)].map((v,k)=>k>=4?+(v/(per?units:1)).toFixed(2):v)));
      return downloadCsv(name+'-monthly.csv',['Period','Period dates','GL',per?'Account per '+size:'Account USD',...indices(selected[0]).map(j=>months(selected[0])[j].slice(0,selected.length===1?8:3)),'Total','T3 avg','T6 avg'],data);
    }
    if(b.hasAttribute('data-id')){
      const i=+b.dataset.id;
      if(selected.includes(i)&&selected.length===1)return;
      selected=buttons.filter(k=>k===i?!selected.includes(k):selected.includes(k));
      summary();
    }
    if(b.hasAttribute('data-all'))expanded=new Set(selected.flatMap(i=>get(i).filter(r=>r.type==='group').map(r=>r.code)));
    if(b.hasAttribute('data-none'))expanded.clear();
    const k=+b.dataset.code;
    if (k) { if (expanded.has(k)) expanded.delete(k); else expanded.add(k); }
    render();
    if(k)q('[data-code="'+k+'"]').focus({preventScroll:true});
  });
  summary();render();
 }
}
customElements.define('os-ledger',OperatingStatement);

import {portfolio} from './blackwater-portfolio.js';
import {assetRecords} from './blackwater-asset-records.js';
import {demoDate} from './real-estate-model.js';
import {card,compact,downloadCsv,link,money,pct,ratio,stats,sumBy,table} from './real-estate-ui.js';

const monthIndex=m=>Number(m.slice(0,4))*12+Number(m.slice(5,7))-1;
const monthLabel=i=>Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');
const start=monthIndex(demoDate);
const until=date=>Math.ceil((Date.parse(date)-Date.parse(demoDate))/86400000);
function amortization(d){
  let balance=d.balance;
  const rows=[];
  for(let i=start+1;i<=monthIndex(d.maturity);i++){
    const interest=balance*d.rate/1200;
    const principal=Math.min(balance,d.ads/12-interest);
    balance-=principal;
    rows.push({month:monthLabel(i),interest,principal,balance});
  }
  return rows;
}
export function loanDetail(p,a){
  const schedule=amortization(a.debt), months=schedule.length;
  return card('Maturity bridge',stats([['Months left',months],['Principal repaid',compact(sumBy(schedule,'principal'))],['Interest',compact(sumBy(schedule,'interest'))],['Balloon',compact(schedule.at(-1).balance)]])+
    '<p>December 2026 balance, current coupon and level monthly payments through maturity. Balloon excludes penalties and fees.</p>'+
    '<details><summary>Monthly amortization</summary>'+table(['Month','Interest','Principal','Ending balance'],schedule.map(x=>[x.month,money(x.interest),money(x.principal),money(x.balance)]))+'</details>'+
    link('debt','Stress portfolio maturities'))+
    card('Coverage history','<p>Monthly cash flow before capital spending compared with scheduled debt service. The 1.25× floor is a review threshold.</p>'+
      table(['Month','NOI','Debt service','DSCR','Cushion'],a.cashFlow.slice().reverse().map(x=>[x.m,money(x.noi),money(x.ads),ratio(x.noi/x.ads),money(x.noi-1.25*x.ads)])));
}
const fields=[
  ['coupon','Refinance rate (%)',6.25,0,20],['term','Amortization (years)',30,5,40,1],
  ['growth','NOI change (%)',-5,-80,100],['cap','Exit cap (%)',5.75,1,20],
  ['coverage','Minimum DSCR (×)',1.25,1,4],['leverage','Maximum LTV (%)',65,1,95],
  ['yield','Debt yield floor (%)',8,1,30],['cost','Closing costs (%)',1.5,0,10]
];
export function stressRows(v){
  const r=v.coupon/1200,constant=r?12*r/(1-(1+r)**(-12*v.term)):1/v.term;
  return portfolio.map(p=>{
    const balloon=amortization(assetRecords[p.id].debt).at(-1).balance;
    const noi=p.noi*(1+v.growth/100);
    const limits=[noi/v.coverage/constant,noi*v.leverage/v.cap,noi*100/v.yield];
    const gross=Math.min(...limits),net=gross*(1-v.cost/100);
    const test=['DSCR','LTV','Debt yield'][limits.indexOf(gross)];
    return {p,balloon,noi,gross,net,test,gap:Math.max(0,balloon-net)};
  }).sort((a,b)=>a.p.maturity.localeCompare(b.p.maturity));
}
const headers=['Property','Maturity','Balloon','Stressed NOI','Binding test','Gross proceeds','After costs','Equity needed'];
function wall(rows){
  const years=Array.from(new Set(rows.map(x=>x.p.maturity.slice(0,4))));
  const max=Math.max(...years.map(y=>sumBy(rows.filter(x=>x.p.maturity.startsWith(y)),'balloon')));
  return stats([['Maturities',rows.length],['Balloon',compact(sumBy(rows,'balloon'))],['Funding gaps',rows.filter(x=>x.gap>0).length],['Equity needed',compact(sumBy(rows,'gap'))]])+
    table(['Year','Loans','Balloon','Relative exposure','Equity needed'],years.map(y=>{
      const year=rows.filter(x=>x.p.maturity.startsWith(y)),total=sumBy(year,'balloon');
      return [y,year.length,money(total),'<meter aria-label="'+y+' relative exposure" value="'+total+'" max="'+max+'"></meter>',money(sumBy(year,'gap'))];
    }))+
    '<details><summary>Loan sizing by property</summary>'+table(headers,rows.map(x=>[link('asset/'+x.p.id+'/debt',x.p.name),x.p.maturity,money(x.balloon),money(x.noi),x.test,money(x.gross),money(x.net),money(x.gap)]))+'</details>';
}
export function stressPanel(){
  return card('Refinance stress test','<p>Apply a one-time shock to trailing NOI at maturity. The tightest loan constraint determines proceeds. Each property covers its own shortfall.</p>'+
    '<form id="debt-stress" class="bw-toolbar">'+fields.map(([key,label,val,min,max,step=.01])=>
      '<label>'+label+'<input type="number" required name="'+key+'" value="'+val+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')+
    '<label>Maturities<select name="range"><option value="120">All years</option><option value="12">Next 12 months</option><option value="24">Next 24 months</option><option value="36">Next 36 months</option></select></label>'+
    '<button class="bw-button demo-primary">Run stress test</button><button class="bw-button" type="reset">Reset</button><button class="bw-button" type="button" id="wall-export">Export results</button></form><div id="debt-wall" aria-live="polite"></div>');
}
export function bindStress(main){
  const form=main.querySelector('#debt-stress'),out=main.querySelector('#debt-wall'),button=form.querySelector('#wall-export');
  let rows,inputs;
  function run(){
    inputs=Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,Number(v)]));
    rows=stressRows(inputs).filter(x=>monthIndex(x.p.maturity)-start<=inputs.range);
    out.innerHTML=wall(rows);
    button.disabled=false;
  }
  form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();run()});
  form.oninput=()=>{button.disabled=true;out.textContent='Run the stress test to update results.'};
  form.onreset=()=>setTimeout(run,0);
  button.onclick=()=>downloadCsv('refinance-stress.csv',[...headers,...fields.map(x=>x[1]),'Months'],rows.map(x=>[x.p.name,x.p.maturity,Math.round(x.balloon),Math.round(x.noi),x.test,Math.round(x.gross),Math.round(x.net),Math.round(x.gap),...fields.map(([k])=>inputs[k]),inputs.range]));
  run();
}
function policy(p){
  const a=assetRecords[p.id],i=a.insurance.at(-1);
  const open=a.claims.filter(x=>x.status==='open').length;
  const rate=100*i.total/i.tiv,days=until(i.exp);
  return {p,i,open,rate,days,change:100*(i.total/a.insurance.at(-2).total-1),
    step:days<0?'Confirm binder':days<=30?'Bind coverage':days<=60?'Compare quotes':days<=90?'Request quotes':open?'Update loss runs':'Monitor'};
}
export function tracker(){
  const rows=portfolio.map(policy).sort((a,b)=>a.days-b.days);
  const policies=rows.map(x=>x.i),total=sumBy(policies,'total'),tiv=sumBy(policies,'tiv');
  return card('Renewal queue',stats([['Premium',compact(total)],['Insured value',compact(tiv)],['Due in 90 days',rows.filter(x=>x.days<=90).length],['Open claims',sumBy(rows,'open')]])+
    '<p>Portfolio premium per $100 insured is $'+(100*total/tiv).toFixed(3)+'. Rates include all policy charges. Select an asset for its loss history and renewal plan.</p>'+
    table(['Property','Expiry','Days left','Rate / $100','Premium YoY','Open losses','Next step'],rows.map(x=>[link('asset/'+x.p.id+'/insurance',x.p.name),x.i.exp,x.days,'$'+x.rate.toFixed(3),pct(x.change),x.open,x.step])));
}
export function renewal(p,a){
  const x=policy(p);
  return card('Renewal strategy',stats([['Next step',x.step],['Days to expiry',x.days],['Open claims',x.open],['Premium YoY',pct(x.change)]])+
    '<p>'+ (x.open?'Obtain current loss reserves before submission. ':'Confirm the loss history is complete. ')+(x.change>10?'Seek competing quotes and separate exposure growth from rate increases.':'Verify replacement cost and deductibles against the prior binder.')+'</p>'+
    table(['Milestone','Target date','Owner'],[['Request terms',90,'Risk'],['Review deductibles',60,'Asset manager'],['Approve binder',30,'Controller'],['Provide lender evidence',10,'Treasury']].map(([label,days,owner])=>[label,new Date(Date.parse(x.i.exp)-days*86400000).toISOString().slice(0,10),owner]))+
    link('asset/'+p.id+'/compliance','Record renewal evidence'))+
    card('Premium sensitivity','<p>Holding insured value constant, before changes in coverage or deductibles.</p>'+table(['Rate change','Annual premium','Cost per unit','NOI impact','Revised DSCR'],[-5,0,5,10,20].map(n=>{
      const delta=x.i.total*n/100;
      return [pct(n),money(x.i.total+delta),money((x.i.total+delta)/p.units),money(-delta),ratio((p.noi-delta)/a.debt.ads)];
    })));
}

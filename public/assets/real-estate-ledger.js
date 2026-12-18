import {assetRecords} from './blackwater-asset-records.js';
import {escapeHtml as esc} from './real-estate-ui.js';
const sum=a=>a.reduce((x,y)=>x+y,0);
// Allocate cumulative rounded amounts so every subtotal ties to the dollar.
function split(total,weights){
  const basis=sum(weights)||1;
  let cum=0,last=0;
  return weights.map(w=>{cum+=w;const next=Math.round(total*cum/basis),v=next-last;last=next;return v});
}
const costs=[
 [5100,'Payroll & benefits',23,'Property management salaries|Leasing staff|Maintenance technicians|Overtime|Payroll taxes|Health benefits|Workers compensation'],
 [5200,'Repairs & maintenance',9,'Plumbing|HVAC|Electrical|Appliances|Building exterior|Hardware & supplies|Emergency repairs'],
 [5300,'Unit turnover',5,'Interior paint|Cleaning|Flooring|Make-ready supplies'],
 [5400,'Contract services',6,'Landscaping|Pest control|Security|Pool maintenance|Fire & life safety|Elevators'],
 [5500,'Utilities',13,'Water|Sewer|Common electricity|Vacant electricity|Natural gas|Waste removal'],
 [5600,'Marketing & leasing',3,'Listing services|Digital advertising|Resident events|Signage|Referral fees'],
 [5700,'General & administrative',4,'Office supplies|Technology|Legal|Accounting|Bank charges|Telephone|Travel'],
 [5800,'Management fees',8,'Base management fee|Central accounting'],
 [6100,'Property taxes',21,'Real estate tax|Special assessments|Personal property tax'],
 [6200,'Insurance',8,'Property coverage|Liability coverage|Umbrella policy|Other premiums']
];
function month({egi,noi,ads,capex,gpr,exit,m},commercial){
  const expense=egi-noi, gross=gpr??Math.round(egi*1.066);
  const other=Math.max(0,Math.round(egi*.052),egi-gross+Math.round(egi*.02));
  const out=[];
  function group(code,label,v,names,weights){
    const items=names.split('|');
    const parts=split(v,weights||items.map((_,j)=>Math.max(2,12-j*2)));
    out.push([code,label,v,'group']);
    items.forEach((name,j)=>out.push([code+10*(j+1),name,parts[j],code]));
  }
  const total=(label,v,t='subtotal')=>out.push(['',label,v,t]);
  group(4000,'Gross potential rent',gross,commercial?'Contract base rent|Market rent adjustment':'Occupied units at market|Vacant units at market',[95,5]);
  group(4100,'Rental deductions',egi-other-gross,'Loss to lease|Physical vacancy|Concessions|Bad debt|Non-revenue space',[30,46,12,8,4]);
  total('Net rental income',egi-other);
  const [recovery,misc]=split(other,[64,36]);
  group(4200,'Expense recoveries',recovery,commercial?'CAM recoveries|Property tax recovery|Insurance recovery':'Water & sewer billing|Trash reimbursement|Electric reimbursement|Utility admin fees');
  group(4300,'Other income',misc,commercial?'Parking|Storage|Late fees':'Parking & garages|Pet rent|Application fees|Late fees|Storage|Amenity fees|Lease termination');
  total('Effective gross income',egi,'key');
  const n=Number(m.slice(-2));
  const amounts=split(expense,costs.map(([k,,w])=>w*(k===5500&&[1,7,8].includes(n)?1.22:k===5300&&n>=5&&n<=8?1.35:1)));
  costs.forEach(([c,label,,items],i)=>{
    if(commercial)items=items.replace('Pool maintenance','Dock maintenance').replace('Resident events','Tenant events').replace('Appliances','Loading docks');
    group(c,label,amounts[i],items);
    if(i===6)total('Controllable expenses',sum(amounts.slice(0,7)));
  });
  total('Operating expenses',expense);
  total('Net operating income',noi,'key');
  group(7100,'Debt service',ads,'Scheduled loan payments');
  group(7200,'Capital & reserves',capex,'Building improvements|Equipment replacement|Interior upgrades|Replacement reserve',gpr!=null?[12,10,8,0]:[0,0,0,1]);
  total('Net operating cash flow',noi-ads-capex,'key');
  if(exit!=null){group(8100,'Disposition',exit,'Net sale proceeds');total('Equity cash flow',noi-ads-capex+exit,'key')}
  return out;
}
const flat=Array(12).fill(1);
export function annual(year,egi,noi,ads,capital,exit=0){
  const revenue=split(Math.round(egi),[97,98,99,99,100,101,102,102,101,101,100,100]);
  const expense=split(Math.round(egi)-Math.round(noi),[104,97,98,97,99,102,108,104,99,95,94,103]);
  const debt=split(Math.round(ads),flat),reserve=split(Math.round(capital),flat);
  return revenue.map((v,i)=>({m:year+'-'+String(i+1).padStart(2,'0'),egi:v,noi:v-expense[i],ads:debt[i],capex:reserve[i],...(exit?{exit:i===11?Math.round(exit):0}:{})}));
}
export function history(id){
  const a=assetRecords[id];
  const actual=a.budget.map(({m})=>{
    const x=a.monthly.find(x=>x.m===m),c=a.cashFlow.find(x=>x.m===m);
    return {m,gpr:x.gpr,egi:x.egi,noi:x.noi,ads:c.ads,capex:c.capex};
  });
  return [actual,a.budget.map(({m,egi,noi},i)=>({...actual[i],m,egi,noi,gpr:Math.round(actual[i].gpr*egi/actual[i].egi)}))];
}
export function journal(period,commercial=false){
  const cols=period.map(x=>month(x,commercial));
  return cols[0].map(([code,label,,type],i)=>({code,label,type,v:cols.map(c=>c[i]?.[2]||0)}));
}
export function combine(sets){
  return sets[0].map((r,i)=>({...r,v:r.v.map((_,j)=>sum(sets.map(s=>s[i].v[j])))}));
}
export const statement=data=>'<os-ledger data-report="'+esc(JSON.stringify(data))+'"></os-ledger>';
export function assetsStatement(props,projections=[],start=0){
  const plans=props.map(p=>history(p.id));
  const periods=['T12 actual','T12 budget','T12 variance'].map((name,i)=>({name,sets:plans.map(pair=>pair[i]||pair[0])}));
  for(const [i,first] of (projections[0]||[]).entries()){
    periods.push({name:first[0]+' forecast',sets:projections.map(rows=>{
      const [y,e,,n,d,c]=rows[i];return annual(y,e,n,d,c);
    })});
  }
  // Fixed annual plan, independent of edits to the live forecast.
  periods.push({name:'2027 budget',sets:props.map(p=>{
    const a=assetRecords[p.id],income=a.performance.egi_t12;
    const egi=Math.round(income*1.035),cost=Math.round((income-p.noi)*1.045);
    return annual(2027,egi,egi-cost,a.debt.ads,p.units*375);
  })});
  return statement({name:props.length===1?props[0].name:props.length+' properties',units:sum(props.map(p=>p.units)),periods,start,history:true});
}
export function acquisition(name,input,models){
  const periods=[];
  for(const {label,nois,service,capital,exit} of models){
    const rev=input?.revenue?.reduce((a,b)=>a+b[1],0),expense=input?.expenses?.reduce((a,b)=>a+b[1],0);
    nois.forEach((n,i)=>{
      const e=rev>expense?n*rev/(rev-expense):n/.64;
      periods.push({name:label+' · Y'+(i+1),sets:[annual(2027+i,e,n,service,capital,i===4?exit:0)]});
    });
  }
  return statement({name,units:input?.count,commercial:input?.type==='Industrial',periods,start:0});
}

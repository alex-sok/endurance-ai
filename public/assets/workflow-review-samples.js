import { apps } from './catalog.js';
import { policies } from './workflow-review-policies.js';
import { portfolio } from './blackwater-portfolio.js';

const entities={
  'Real estate':portfolio.map(a=>a.name),
  'Wealth management':['Oakridge Family','Willow Trust','Glendale Endowment','Ivory Partners'],
  'Legal services':['Matter 141','Matter 142','Matter 143','Matter 144'],
  Hospitality:['Marigold Suites','Briar House','Hyacinth Inn','The Clement'],
  Construction:['Cedar Campus','Station North','Harbor Clinic','Hilltop Garage','Union Exchange','Parkside School'],
  'Auto dealerships':['Copper Gate Toyota','Gulf Lantern Honda','Ocotillo Land Rover','Citrus Ridge Volkswagen','Prairie Bend Ford','Peachline Hyundai','Saguaro Basin Kia'],
  Logistics:['Tulsa → Denver','Houston → Dallas','Phoenix → Reno','Atlanta → Tampa','Laredo → Austin','Omaha → Memphis'],
  Manufacturing:['Assembly','Finishing','Fabrication','Packaging'],
  'Architecture firms':['Civic Center','Orchard Hall','Summit House','Plaza West'],
  Energy:['Mesa North','Ridgeview','Juniper Field','Cypress Point'],
  'Golf courses':['Pine Links','Ridge Valley','Copper Greens','Oaks Club'],
  'Facilities management':['Tower A','Tower B','West Annex','Central Plant']
};
const funds=['Summit I','Rise II','Orchard III','Grove IV'];
const fundReview=/^re-(capital-calls|waterfall|fund-close|lp-reporting|audit-requests|portfolio-exposure|liquidity)$/;
const percentStep={'%':0.1,'×':0.01,'$':0.01};
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const select=(key,label,options)=>({key,label,type:'select',options,value:options[0]});

function review(app){
  const [side,limit,unit,metric,source,escalation]=policies[app.id];
  const subjects=fundReview.test(app.id)?funds:entities[app.industry]||['North Division','Central Division','West Division','South Division'];
  const cap=unit==='%'?100:limit*20;
  const minimum=side==='min';
  const step=percentStep[unit]||1;
  const format=n=>unit==='$'?'$'+number.format(n):number.format(n)+(['%','×'].includes(unit)?'':' ')+unit;
  const fields=[
    {type:'number',key:'limit',label:(minimum?'Minimum ':'Maximum ')+metric.toLowerCase()+' ('+unit+')',value:limit,min:0,max:cap,step},
    {type:'number',key:'age',label:'Maximum evidence age (days)',value:14,min:0,max:365,step:1},
    select('scope','Report',['All records','Exceptions only','Missing evidence only']),
    select('route','Exception owner',[app.team||'Operations lead','Controller','Executive sponsor','Compliance lead'])
  ];
  // Fixtures are fixed across reruns, independent of the user's criteria.
  const seed=[...app.id].reduce((n,c)=>n+c.charCodeAt(0),0);
  const records=Array.from({length:24},(_,i)=>{
    const spread=unit==='%'&&limit>=90?0.11:0.55;
    const factor=i===0?1:1+spread*((i*13+seed)%23-11)/11;
    const amount=Math.min(cap,Number((Math.round(limit*factor/step)*step).toFixed(2)));
    const age=i===0?1:i%11===0?null:(i*7+seed)%23;
    return {id:(seed*100+i).toString(),subject:subjects[i%subjects.length],amount,age};
  });
  return {
    fields,label:'Policy simulation',
    policy:'Review '+source.toLowerCase()+' records as of December 11, 2026. Missing or outdated evidence blocks clearance, even when the measure meets policy.',
    run(values={}){
      const v={...Object.fromEntries(fields.map(f=>[f.key,f.value])),...values};
      const boundary=(minimum?'≥ ':'≤ ')+format(v.limit);
      let held=0,exceptions=0;
      const rows=[];
      for(const item of records){
        const {age,amount,id,subject}=item;
        const missing=age===null;
        const blocked=missing||age>v.age;
        const breach=minimum?amount<v.limit:amount>v.limit;
        if(blocked) held++;
        else if(breach) exceptions++;
        if(v.scope==='Exceptions only'&&!blocked&&!breach) continue;
        if(v.scope==='Missing evidence only'&&!missing) continue;
        const reasons=[];
        if(blocked) reasons.push((missing?'Obtain ':'Refresh ')+source.toLowerCase());
        if(breach) reasons.push(escalation+' ('+format(Math.abs(amount-v.limit))+' outside limit)');
        rows.push([subject+' · '+id,format(amount),missing?'Missing':age+'d old',
          blocked?'Hold':breach?'Escalate':'In policy',reasons.length?v.route:app.team||'Operations lead',
          reasons.join(' · ')||'Queue for sign-off']);
      }
      return {
        title:app.name+' · Review register',
        summary:records.length+' records screened against '+boundary+'. '+held+' held for evidence and '+exceptions+' escalated on the measure alone. Showing '+rows.length+' records.',
        headers:['Record',metric,source,'Decision','Owner','Next step'],rows,
        notes:[app.approval||'The assigned owner reviews every proposed action before release.',
          'Standalone synthetic measurements for policy testing. No messages, transactions or source updates were sent.']
      };
    }
  };
}
export const reviewSamples=Object.fromEntries(apps.filter(a=>Object.hasOwn(policies,a.id)).map(a=>[a.id,review(a)]));

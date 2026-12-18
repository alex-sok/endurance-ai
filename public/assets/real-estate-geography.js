import {projection} from './real-estate-property.js';
import {assetsStatement} from './real-estate-ledger.js';
import {stateOutlines} from './freight-map-geography.js';
import {portfolio} from './blackwater-portfolio.js';
import {assetRecords} from './blackwater-asset-records.js';
import {card,compact,link,money,number,pct,stats,sumBy,table,title} from './real-estate-ui.js';
import {assetRows} from './real-estate-assets.js';

const centers={AZ:[-111.7,34.4],CA:[-119.9,36.5],CO:[-105.5,39],ID:[-114.7,43.9],MT:[-110,47],NM:[-106,34.4],NV:[-116.8,39.4],OR:[-120.6,44],UT:[-111.7,39.5],WA:[-120.6,47.4]};
const xy=([lon,lat])=>[Math.round((lon+126)*18),Math.round((50-lat)*22)];
const stateOf=p=>p.market.split(', ').at(-1);
const regions=Object.keys(centers);
const members=region=>portfolio.filter(p=>stateOf(p)===region);
const total=sumBy(portfolio,'valuation');
const boundaries=stateOutlines.filter(line=>line.some(([lon,lat])=>lon<-102&&lat>30&&lat<50)).map(line=>'<path d="M'+line.map(xy).join('L')+'Z"/>').join('');

function exposure(region){
  return '<svg class="re-map" viewBox="0 0 440 422" role="group" aria-label="Select a state to filter portfolio results"><g fill="#f2f4ef" stroke="#bdc7be">'+boundaries+'</g>'+
    regions.map(key=>{
      const [x,y]=xy(centers[key]),rows=members(key);
      const share=sumBy(rows,'valuation')/total;
      return '<a href="#portfolio-book/'+key+'" aria-label="'+key+' · '+rows.length+' assets" transform="translate('+x+' '+y+')">'+
        '<title>'+key+' · '+pct(share*100)+' of value</title><circle r="'+(15+share*34)+'" fill="'+(region===key?'#173e2d':'#fff')+'" stroke="#335844"/>'+
        '<text text-anchor="middle" y="4" font-size="13" font-weight="600" fill="'+(region===key?'#fff':'#193829')+'">'+key+'</text></a>';
    }).join('')+'</svg>';
}
function trend(rows){
  const records=rows.map(p=>assetRecords[p.id]);
  const timeline=records[0].budget.map(({m})=>{
    const actual=records.reduce((s,a)=>s+a.monthly.find(x=>x.m===m).noi,0);
    const plan=records.reduce((s,a)=>s+a.budget.find(x=>x.m===m).noi,0);
    return {m,actual,plan,delta:actual-plan};
  });
  const max=Math.max(...timeline.flatMap(t=>[t.actual,t.plan]));
  const bars=timeline.map(({m,actual,plan})=>'<div title="'+m+' · '+money(actual)+' actual · '+money(plan)+' budget"><b style="height:'+actual/max*100+'%"></b><i style="height:'+plan/max*100+'%"></i><span>'+m.slice(-2)+'</span></div>').join('');
  return card('Operating income · August 2025 – July 2026','<p>Actual NOI in green and budget in gray. The selected assets finished '+money(Math.abs(sumBy(timeline,'delta')))+' '+(sumBy(timeline,'delta')<0?'below':'above')+' plan.</p>'+
    '<div class="re-months" aria-hidden="true">'+bars+'</div><details><summary>View monthly amounts</summary>'+
    table(['Close','NOI','Budget','Variance','Variance %'],timeline.map(t=>[t.m,money(t.actual),money(t.plan),money(t.delta),pct(100*t.delta/t.plan)]))+'</details>');
}
export function portfolioBook(key,state={models:{}}){
  const region=regions.includes(key)?key:'';
  const rows=region?members(region):portfolio;
  return title('Portfolio Book','Select a state to review exposure, operating performance and individual assets.')+
    stats([['Assets · '+(region||'All states'),rows.length],['Valuation',compact(sumBy(rows,'valuation'))],['NOI T12',compact(sumBy(rows,'noi'))],['Debt balance',compact(sumBy(rows,'balance'))]])+
    '<div class="bw-grid">'+card('Portfolio map',exposure(region)+'<p>Markers show state exposure by share of portfolio value.</p>')+
    card('Market concentration',link('portfolio-book','All states',!region)+table(['State','Assets','Units','Value','Share','LTV','NOI T12','Debt'],regions.map(code=>{
      const group=members(code),value=sumBy(group,'valuation'),balance=sumBy(group,'balance');
      return [link('portfolio-book/'+code,code,region===code),group.length,number(sumBy(group,'units')),compact(value),pct(100*value/total),pct(100*balance/value),money(sumBy(group,'noi')),money(balance)];
    })))+'</div>'+trend(rows)+assetsStatement(rows,rows.map(p=>projection(p,assetRecords[p.id],state).rows))+card('Asset register · '+(region||'All states'),assetRows(rows));
}

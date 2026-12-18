import { stateOutlines } from './freight-map-geography.js';
import { saleComps,leaseComps,demoDate } from './real-estate-model.js';
import { downloadCsv,escapeHtml as esc,money,number,table,title } from './real-estate-ui.js';

const centers = {
  'Charlotte, NC':[35.23,-80.84,1.02], 'Raleigh, NC':[35.78,-78.64,1.05],
  'Tampa, FL':[27.95,-82.46,1.11], 'Orlando, FL':[28.54,-81.38,1.06],
  'Jacksonville, FL':[30.33,-81.66,.93], 'Miami, FL':[25.77,-80.19,1.38],
  'Phoenix, AZ':[33.45,-112.07,1.09], 'Mesa, AZ':[33.42,-111.83,1.01],
  'Chandler, AZ':[33.31,-111.84,1.03], 'Atlanta, GA':[33.75,-84.39,1.09],
  'Savannah, GA':[32.08,-81.10,.98], 'Austin, TX':[30.27,-97.74,1.13],
  'San Antonio, TX':[29.42,-98.49,.92], 'Dallas, TX':[32.78,-96.8,1.08],
  'Houston, TX':[29.76,-95.37,1.01], 'Fort Worth, TX':[32.76,-97.33,.98],
  'Tucson, AZ':[32.22,-110.97,.86], 'Greensboro, NC':[36.07,-79.79,.84],
  'Durham, NC':[35.99,-78.90,.99], 'El Paso, TX':[31.76,-106.49,.81]
};
const markets=Object.keys(centers).sort();
const types=['Multifamily','Industrial','Office'];
const names='Alder Aspen Ash Birch Cedar Cobalt Copper Laurel Linden Lark Bay Meadow Willow Arbor Grove Canyon Birchwood Ember Garnet Holly Maple Park Moss Rowan Sterling Flint Almond Elm Jasper Fern'.split(' ');
const endings=[['Heights','Commons','Terrace','Row','Flats','Court','Gardens','Square'],['Distribution','Park','Crossing','Works','Commerce','Center','Logistics','Yards'],['Tower','Plaza','Exchange','Point','One','Hall','Offices','Pavilion']];
const ageDate=age=>new Date(Date.parse(demoDate)-86400000*age).toISOString().slice(0,10);
const fmtRate=v=>'$'+v.toFixed(2);
const formatSize=(r,sales)=>number(r.size)+(r.assetType==='Multifamily'?(sales?' units':' sf · '+r.beds+' BR'):' sf');
const formatPrice=(r,sales)=>sales?money(r.price):r.assetType==='Multifamily'?money(r.price)+'/mo':fmtRate(r.price)+'/sf/yr';
const formatBasis=(r,sales)=>sales?(r.assetType==='Multifamily'?money(r.price/r.size)+'/unit':fmtRate(r.price/r.size)+'/sf'):r.assetType==='Multifamily'?fmtRate(r.price/r.size)+'/sf/mo':r.term+' months';
const byDate=(a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id);

function records(sales){
  let seed=sales?309:813;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const rows=[];
  const count={};
  function add(row) {
    const {market}=row;
    const i=count[market]=(count[market]||0)+1;
    // Deterministic synthetic locations distributed around the market centroid.
    const radius=Math.sqrt(i)*1.37,theta=i*2.39996;
    const dx=radius*Math.cos(theta),dy=radius*Math.sin(theta);
    const [lat,lon]=centers[market];
    rows.push({...row,id:(sales?'SC-':'LC-')+(10001+rows.length),radius,dx,dy,
      lat:(lat+dy/69).toFixed(5),lon:(lon+dx/(69*Math.cos(lat*Math.PI/180))).toFixed(5),
      source:sales?['Closing statement','Recorded deed','Broker confirmation'][i%3]:['Lease abstract','Executed lease','Broker confirmation'][i%3]});
  }
  if(sales)for(const [date,name,market,assetType,size,price,cap] of saleComps)add({date,name,market,assetType,size,price,cap});
  else for(const [market,name,assetType,scope,price] of leaseComps){
    const mf=assetType===types[0];
    add({date:ageDate(23+rows.length*8),name,market,assetType,size:mf?1090:parseInt(scope.replaceAll(',','')),price,beds:mf?2:null,term:mf?12:60});
  }
  for(const [m,market] of markets.entries()){
    const scale=centers[market][2];
    for(let i=0;i<84;i++){
      const t=[0,1,0,1,2,0,1][i%7],mf=t===0;
      const name=names[(i*7+m)%names.length]+' '+endings[t][Math.floor(i/30)+m%6];
      const date=ageDate(1+Math.floor(rand()*728));
      const beds=1+Math.floor(rand()*3);
      const size=mf?(sales?78+Math.floor(rand()*259):Math.round(480+265*beds+rand()*150)):100*Math.round(60+rand()*(t===1?2130:470));
      const variation=scale*(.81+rand()*.38);
      const price=sales?Math.round(size*[182000,170,226][t]*variation/10000)*10000:
        mf?Math.round((880+395*beds)*variation):Number(([0,12.75,28.25][t]*variation).toFixed(2));
      add({date,name,market,assetType:types[t],size,price,cap:sales?Number(([5.6,5.9,7.4][t]+rand()*.86-.37-(scale-1)).toFixed(2)):null,
        beds:mf&&!sales?beds:null,term:sales?null:mf?12:12*(3+Math.floor(rand()*8))});
    }
  }
  return rows.sort(byDate);
}
const data={'sale-comps':records(true),'lease-comps':records(false)};
export function matchingComps(type,market,assetType){
  return data[type].filter(r=>(!market||market===r.market)&&(!assetType||assetType===r.assetType));
}
export function comps(type,market='',assetType=''){
  return title(type==='sale-comps'?'Sale Comps':'Lease Comps','Explore fictional transactions across the Sun Belt. Select a market to inspect individual properties.')+
    '<bw-comps kind="'+esc(type)+'" market="'+esc(market)+'" asset="'+esc(assetType)+'"></bw-comps>';
}

// A shared projection keeps the market markers aligned with the Census outlines.
const at=(lon,lat)=>[(lon+115)*18,(39-lat)*22];
const outlines=stateOutlines.map(path=>'<path d="M'+path.map(([x,y])=>at(x,y).map(c=>c.toFixed(1)).join(',')).join('L')+'Z"/>').join('');
const shift={Phoenix:[-18,-27],Mesa:[35,-19],Chandler:[36,25],Tucson:[-11,24],Dallas:[24,-13],'Fort Worth':[-26,-14],Austin:[15,4],'San Antonio':[-16,10],Charlotte:[-32,-3],Greensboro:[-22,-37],Durham:[21,-34],Raleigh:[40,5],Tampa:[-29,0],Orlando:[20,0],Jacksonville:[19,-12],Savannah:[9,-15],Houston:[21,16]};
function regionMap(list,selected){
  const counts={};
  list.forEach(r=>counts[r.market]=(counts[r.market]||0)+1);
  let paths='',markers='';
  for(const [name,n] of Object.entries(counts)){
    const [lat,lon]=centers[name],[x,y]=at(lon,lat);
    const [dx,dy]=shift[name.split(',')[0]]||[0,0];
    paths+='<path d="M'+x+' '+y+'l'+dx+' '+dy+'"/><circle cx="'+x+'" cy="'+y+'" r="2"/>';
    markers+='<button data-city="'+name+'" class="cmp-cluster" style="left:'+(x+dx)/7.2+'%;top:'+(y+dy)/3.52+'%" title="'+name+' · '+n+'" aria-label="'+name+' · '+n+' comps" aria-pressed="'+(selected?.market===name)+'">'+n+'</button>';
  }
  return '<div class="cmp-world"><svg viewBox="0 0 720 352" aria-hidden="true"><g fill="var(--brand-inset)" stroke="var(--brand-rule)" stroke-width="0.85">'+outlines+'</g><g fill="var(--brand-muted)" stroke="var(--brand-muted)">'+paths+'</g><g fill="var(--brand-muted)" font-size="11" letter-spacing="2"><text x="147" y="93">NM</text><text x="253" y="169">TX</text><text x="308" y="72">OK</text><text x="398" y="115">AR</text><text x="426" y="184">MS</text><text x="481" y="167">AL</text><text x="465" y="72">TN</text><text x="630" y="29">VA</text></g></svg>'+markers+'</div>';
}
function cityMap(list,selected,market){
  return '<div class="cmp-urban"><div class="cmp-city">'+
    '<svg viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke="var(--brand-muted)" stroke-dasharray="3 3"><circle cx="150" cy="150" r="100"/><circle cx="150" cy="150" r="50"/><path d="M0 150 H300 M150 0 V300"/></g><g font-size="10" fill="var(--brand-text)" text-anchor="middle"><text x="150" y="13">N ↑</text><text x="150" y="47">10 mi</text><text x="150" y="97">5 mi</text></g></svg>'+
    list.map(r=>'<button title="'+r.name+'" aria-label="'+r.name+'" aria-pressed="'+(selected===r)+'" data-pin="'+r.id+'" class="cmp-pin" style="left:'+(50+r.dx/0.3)+'%;top:'+(50-r.dy/0.3)+'%;--pin:'+['var(--re-green)','var(--brand-brown)','var(--comparison)'][types.indexOf(r.assetType)]+'"></button>').join('')+
    '</div><button class="bw-button" data-cmd="back">← All markets</button><b>'+market+'</b></div>';
}
function benchmark(r,rows,sales){
  const peers=rows.filter(x=>x.market===r.market&&x.assetType===r.assetType&&x!==r&&(x.beds??0)===(r.beds??0));
  if(!peers.length)return '';
  const basis=x=>sales?x.price/x.size:x.price;
  const prices=peers.map(basis).sort((a,b)=>a-b);
  const mid=(prices.length-1)/2,median=(prices[Math.floor(mid)]+prices[Math.ceil(mid)])/2;
  const delta=(basis(r)/median-1)*100;
  const label=r.assetType==='Multifamily'?money(median)+(sales?'/unit':'/mo'):fmtRate(median)+(sales?'/sf':'/sf/yr');
  return '<div class="cmp-peer">Median of '+prices.length+' similar local '+(sales?'sales':'leases')+'<br><b>'+label+' · '+(delta>=0?'+':'')+delta.toFixed(1)+'% vs median</b></div>';
}
function detail(r,sales,rows){
  if(!r)return '<p>No matching records. Try another market or clear your filters.</p>';
  const pairs=[['Reference',r.id],[sales?'Closed':'Signed',r.date],['Size',formatSize(r,sales)],
    [sales?'Price basis':r.assetType===types[0]?'Effective rent':'Term',formatBasis(r,sales)],
    ...(sales?[['Cap rate',r.cap.toFixed(2)+'%'],['Implied NOI',money(r.cap*r.price/100)]]:[['Lease basis',r.assetType===types[0]?'Monthly effective':r.assetType===types[1]?'Annual NNN':'Annual gross'],['Annual rent',money(r.price*(r.assetType===types[0]?12:r.size))]]),
    ['Source',r.source],['From center',r.radius.toFixed(1)+' mi']];
  return '<small>'+r.market+' · '+r.assetType+'</small><h2>'+esc(r.name)+'</h2><strong>'+formatPrice(r,sales)+'</strong><dl>'+pairs.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+benchmark(r,rows,sales)+'<div class="bw-toolbar"><button class="bw-button" data-city="'+r.market+'">Locate</button><a class="bw-button" href="#'+(sales?'lease':'sale')+'-comps/'+encodeURIComponent(r.market)+'/'+r.assetType+'">'+(sales?'Lease':'Sale')+' comps ↗</a></div>';
}
const options=(title,items)=>'<option value="">'+title+'</option>'+items.map(x=>'<option>'+x+'</option>').join('');
const button=(cmd,label,disabled=false)=>'<button class="bw-button" data-cmd="'+cmd+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const pageSize=12;
if(typeof customElements!=='undefined'&&!customElements.get('bw-comps'))customElements.define('bw-comps',class extends HTMLElement{
  connectedCallback(){
    this.sales=this.getAttribute('kind')==='sale-comps';
    this.view='map';
    this.innerHTML='<div class="bw-toolbar cmp-filter"><label>Search comparables<input type="search" name="query" placeholder="Property, market or ID"></label><label>Market<select name="market">'+options('All markets',markets)+'</select></label><label>Asset type<select name="asset">'+options('All types',types)+'</select></label><label>Period<select name="period"><option value="730">Last 24 months</option><option value="365">Last 12 months</option><option value="180">Last 180 days</option><option value="90">Last 90 days</option></select></label>'+button('clear','Reset')+'</div><div class="cmp-results"></div>';
    this.fields=Object.fromEntries([...this.querySelectorAll('input,select')].map(el=>[el.name,el]));
    for(const name of ['market','asset'])this.fields[name].value=this.getAttribute(name)||'';
    this.oninput=()=>this.filter();
    this.onclick=e=>this.act(e.target.closest('button'));
    this.filter();
  }
  filter(selected){
    const {market,asset,period,query}=this.fields;
    const since=ageDate(+period.value),q=query.value.trim().toLowerCase();
    this.rows=matchingComps(this.getAttribute('kind'),market.value,asset.value).filter(r=>r.date>=since&&[r.id,r.market,r.assetType,r.name,r.source].join(' ').toLowerCase().includes(q));
    this.selected=this.rows.includes(selected)?selected:this.rows[0];
    this.page=Math.max(0,Math.floor(this.rows.indexOf(this.selected)/pageSize));
    this.paint();
  }
  act(btn){
    if(!btn)return;
    const {cmd,pin,city}=btn.dataset;
    if(cmd==='csv'){
      return downloadCsv(this.getAttribute('kind')+'.csv',['ID','Date','Name','Market','Asset type','Size',this.sales?'Price':'Rent',this.sales?'Cap rate (%)':'Term (months)','Basis','Source','Sample latitude','Sample longitude'],
        this.rows.map(r=>[r.id,r.date,r.name,r.market,r.assetType,formatSize(r,this.sales),r.price,this.sales?r.cap:r.term,this.sales?formatBasis(r,true):r.assetType===types[0]?'Effective monthly':r.assetType===types[1]?'Annual NNN / sf':'Annual gross / sf',r.source,r.lat,r.lon]));
    }
    if(city||cmd==='back'){
      this.view='map';
      this.fields.market.value=city||'';
      this.filter(this.selected);
    }else if(cmd==='clear'){
      Object.values(this.fields).forEach(el=>el.value=el.name==='period'?'730':'');
      this.filter();
    }else{
      if(pin){
        this.selected=this.rows.find(r=>r.id===pin);
        this.page=Math.floor(this.rows.indexOf(this.selected)/pageSize);
      }
      if(cmd==='next'||cmd==='prev'){
        this.page+=cmd==='next'?1:-1;
        this.selected=this.rows[this.page*pageSize];
      }
      if(cmd==='list'||cmd==='map')this.view=cmd;
      this.paint();
    }
    const el=this.querySelector(pin?'.cmp-detail':cmd==='next'||cmd==='prev'?'.cmp-register':'.cmp-controls');
    if(el&&(el.getBoundingClientRect().top<40||el.getBoundingClientRect().top>innerHeight-90))el.scrollIntoView({block:'start'});
  }
  paint(){
    const {rows,selected,sales,page,view}=this,market=this.fields.market.value;
    const offset=page*pageSize;
    const items=rows.slice(offset,offset+pageSize);
    const data=items.map(r=>['<button class="cmp-link" data-pin="'+r.id+'" aria-pressed="'+(r===selected)+'">'+esc(r.name)+'</button>',r.market,r.assetType,r.date,formatSize(r,sales),formatPrice(r,sales),formatBasis(r,sales),sales?r.cap.toFixed(2)+'%':r.id]);
    const map=view==='map'?'<section class="cmp-panel"><div class="cmp-geo">'+(market?cityMap(rows,selected,market):regionMap(rows,selected))+'</div><div class="cmp-credit">'+(market?'● Multifamily　<span>● Industrial</span>　<em>● Office</em> · Simulated locations':'<span class="cmp-swipe">Swipe across the map · </span>Counts by market · U.S. Census Bureau outlines')+'</div></section>':'';
    this.querySelector('.cmp-results').innerHTML='<div class="cmp-controls bw-toolbar">'+button('map','Map view',view==='map')+button('list','List view',view==='list')+'<b aria-live="polite">'+number(rows.length)+' matches</b>'+button('csv','Export comparables',!rows.length)+'</div>'+
      '<div class="cmp-layout '+view+'">'+map+'<aside class="cmp-detail" aria-live="polite">'+detail(selected,sales,rows)+'</aside></div>'+
      '<section class="cmp-register">'+table(['Comparable','Market','Asset type',sales?'Closed':'Signed','Size',sales?'Sale price':'Rent','Basis',sales?'Cap rate':'ID'],data)+
      '<div class="bw-toolbar">'+button('prev','Previous',!page)+'<span>'+(rows.length?offset+1:0)+'–'+(offset+items.length)+' of '+number(rows.length)+'</span>'+button('next','Next',offset+items.length>=rows.length)+'</div></section>';
  }
});

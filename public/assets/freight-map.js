import { useEffect, useRef, useState } from './freight-runtime.js';
import { jsx,jsxs } from './freight-runtime.js';
import { stateOutlines } from './freight-map-geography.js';

const cityPoints={
  'Salt Lake City':[40.76,-111.89],Boise:[43.62,-116.20],Seattle:[47.61,-122.33],Portland:[45.52,-122.68],
  Reno:[39.53,-119.81],Phoenix:[33.45,-112.07],Tulsa:[36.15,-95.99],Dallas:[32.78,-96.80],
  Denver:[39.74,-104.99],Omaha:[41.26,-95.94],Spokane:[47.66,-117.43],Fresno:[36.74,-119.79],
  Salinas:[36.68,-121.66],'Las Vegas':[36.17,-115.14],Milwaukee:[43.04,-87.91],Indianapolis:[39.77,-86.16],
  Richmond:[37.54,-77.44],Charlotte:[35.23,-80.84],Birmingham:[33.52,-86.80],Memphis:[35.15,-90.05],
  'San Antonio':[29.42,-98.49],'Fort Worth':[32.76,-97.33],Greensboro:[36.07,-79.79],Savannah:[32.08,-81.10],
  Cincinnati:[39.10,-84.51],Pittsburgh:[40.44,-80.00],'Grand Rapids':[42.96,-85.67],Cleveland:[41.50,-81.69],
  Yakima:[46.60,-120.51],Madison:[43.07,-89.40],'Kansas City':[39.10,-94.58],Baltimore:[39.29,-76.61],
  Columbus:[39.96,-83.00],'Little Rock':[34.75,-92.29],Louisville:[38.25,-85.76],Austin:[30.27,-97.74],
  'New Orleans':[29.95,-90.07],Chattanooga:[35.05,-85.31],Raleigh:[35.78,-78.64],Dayton:[39.76,-84.19],
  Philadelphia:[39.95,-75.16],Detroit:[42.33,-83.05],'St. Louis':[38.63,-90.20],Wenatchee:[47.42,-120.31]
};
const colors={cover_now:'#a83328',running_late:'#be4936',flying_blind:'#996320',unconfirmed:'#705388',delivering_today:'#217066',on_track:'#52796f'};
const whole=[-127,-65,24,51];
function position(point,bounds,w,h) {
  const [lat,lng]=point,[west,east,south,north]=bounds;
  const xScale=w/(east-west),yScale=h/(north-south);
  const scale=Math.min(xScale*.82,yScale);
  const x=lng-(west+east)/2,y=lat-(south+north)/2;
  return [w/2+x*scale/.82,h/2-y*scale];
}
function distance(point,a,b) {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
  const t=length?Math.min(1,Math.max(0,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/length)):0;
  return Math.hypot(point[0]-a[0]-dx*t,point[1]-a[1]-dy*t);
}
function projectLoad(load) {
  const origin=cityPoints[load.origin.city],dest=cityPoints[load.dest.city];
  return origin&&dest ? {load,origin,dest} : null;
}
function attachMap(el,plotted,selected,bounds,focus,open){
  const draw=()=>{
    const rect=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    const w=rect.width,h=rect.height;
    if(w<1||h<1) return;
    el.width=Math.round(w*dpr); el.height=Math.round(h*dpr);
    const ctx=el.getContext('2d');
    ctx.scale(dpr,dpr);
    const dark=getComputedStyle(el).colorScheme==='dark';
    ctx.fillStyle=dark?'#12151c':'#e9f0f1'; ctx.fillRect(0,0,w,h);
    ctx.lineWidth=0.8;ctx.fillStyle=dark?'#23272f':'#f5f4ea';ctx.strokeStyle=dark?'#494e58':'#bec8bf';
    for(const outline of stateOutlines) {
      ctx.beginPath();
      outline.forEach(([lng,lat],i)=>{
        const [x,y]=position([lat,lng],bounds,w,h);
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      });
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    const line=row=>{
      const a=position(row.origin,bounds,w,h),b=position(row.dest,bounds,w,h);
      const active=row.load.key===focus;
      ctx.strokeStyle=colors[row.load.flag]||'#77847d';ctx.fillStyle=ctx.strokeStyle;
      ctx.globalAlpha=active?1:focus?0.26:0.56;
      ctx.lineWidth=active?3:1.5;
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
      for(const p of [a,b]){
        ctx.beginPath();ctx.arc(p[0],p[1],active?4:2.3,0,2*Math.PI);ctx.fill();
      }
      return {load:row.load,a,b};
    };
    segments=[...plotted.filter(r=>r!==selected),...(selected?[selected]:[])].map(line);
    ctx.globalAlpha=1;
  };
  let segments=[];
  const observer=new ResizeObserver(draw);
  const onClick=event=>{
    const rect=el.getBoundingClientRect();
    const point=[event.clientX-rect.left,event.clientY-rect.top];
    const nearest=segments.map(hit=>({...hit,d:distance(point,hit.a,hit.b)})).sort((a,b)=>a.d-b.d)[0];
    if(nearest?.d<=10)open(nearest.load);
  };
  el.addEventListener('click',onClick);
  observer.observe(el);
  draw();
  return ()=>{
    observer.disconnect();
    el.removeEventListener('click',onClick);
  };
}

export function FreightMap({ loads, onOpen }) {
  const canvas=useRef(null);
  const [focus,setFocus]=useState(null);
  const plotted=loads.map(projectLoad).filter(Boolean);
  const selected=plotted.find(row=>row.load.key===focus);
  const bounds=selected?[
    Math.min(selected.origin[1],selected.dest[1])-4,Math.max(selected.origin[1],selected.dest[1])+4,
    Math.min(selected.origin[0],selected.dest[0])-3,Math.max(selected.origin[0],selected.dest[0])+3
  ]:whole;
  useEffect(()=>{
    if (!canvas.current) return;
    return attachMap(canvas.current,plotted,selected,bounds,focus,load=>{
      setFocus(load.key);
      onOpen(load);
    });
  });
  return jsxs('section',{className:'freight-map',children:[
    jsxs('div',{className:'freight-map-heading',children:[
      jsx('h2',{children:'Lane map'}),
      focus&&jsx('button',{className:'btn secondary',type:'button',onClick:()=>setFocus(null),children:'Show all lanes'})
    ]}),
    jsx('p',{className:'freight-map-caption',children:plotted.length+' lanes plotted from fictional pickup and delivery locations. Lines connect stops and represent no live GPS trail.'}),
    jsx('canvas',{ref:canvas,'aria-label':'Plot of sample freight lanes across the United States'}),
    jsx('div',{className:'freight-map-list','aria-label':'Map loads',children:plotted.map(({load})=>
      jsx('button',{type:'button',className:'btn secondary',onClick:()=>{setFocus(load.key);onOpen(load);},
        children:load.blnum+' · '+load.origin.city+' → '+load.dest.city},load.key)
    )})
  ]});
}

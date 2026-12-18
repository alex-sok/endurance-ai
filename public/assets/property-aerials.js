// Illustrative, oblique neighborhood views for the fictional portfolio.
// Building footprints, streets and shadows share the same projection.
// The city examples are separate illustrations, outside the valuation model.
export const examples = [
  ['Office · Dallas', 'office', ['Arts district','Transit plaza','City park']],
  ['Multifamily · Tempe', 'residential', ['Lakefront trail','Campus','Light rail']],
  ['Data centers · Ashburn', 'campus', ['Substation','Fiber route','Toll road']]
];

export function neighborhood(name,kind,landmarks) {
  const palettes={
    office:['#637a82','#23465c','#bcdae4'],
    residential:['#bb8961','#884b38','#f4dfaf'],
    campus:['#687e8a','#314457','#d8ebe4'],
    industrial:['#468977','#205a51','#94d4b2']
  };
  const [front,side,top]=palettes[kind];
  const project=(x,y,z=0)=>[360+4.6*x-3.1*y,211+1.65*x+2.02*y-z];
  const polygon=(pts,color)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
  function building(x,y,w,d,h,focus=false) {
    const corners=z=>[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([u,v])=>project(u,v,z));
    const base=corners(0), roof=corners(h);
    const windows=Array.from({length:Math.floor(h/7)},(_,i)=>{
      const [,a,b,c]=corners(i*7+3);
      return `<polyline points="${a} ${b} ${c}" fill="none" stroke="#f7fcff" stroke-width="2.4" opacity=".48" stroke-dasharray="${kind==='office'?12:3} 2"/>`;
    }).join('');
    return polygon([base[0],base[3],base[2],...base.slice(0,3).reverse().map(([u,v])=>[u+h*.7,v-h*.4])],'#24403e30')+
      polygon([base[1],base[2],roof[2],roof[1]],focus?side:'#989d99')+
      polygon([base[2],base[3],roof[3],roof[2]],focus?front:'#bcbdb3')+
      polygon(roof,focus?top:'#faf6e8') + windows +
      `<path d="M${project(x+1,y+2,h)} L${project(x+w-1,y+2,h)}" stroke="#102c3144" stroke-width="3" stroke-dasharray="5 3"/>`;
  }
  const blocks=[];
  for(let j=-6;j<=6;j++) for(let i=-6;i<=6;i++){
    const x=i*20,y=j*20,[u,v]=project(x,y);
    if(u<-100||u>810||v<-80||v>530||Math.abs(i)+Math.abs(j)===0) continue;
    const k=Math.abs(13*i+7*j);
    if(k%5===0||k%11===0) {
      blocks.push([v,`<g transform="translate(${u} ${v})"><use href="#park"/></g>`]);
    } else {
      const h=kind==='office'?6+(k*7)%45:6+k%8;
      blocks.push([v,building(x-7,y-7,7,14,h)+building(x+2,y-6,5,10,7+k%7)]);
    }
  }
  const site=kind==='office'? [[-7,-7,8,10,86],[3,-4,5,9,54]]:
    kind==='residential'? [[-8,-8,16,4,24],[-8,-3,4,11,24],[4,-3,4,11,24],[-3,4,6,4,24]]:
    kind==='campus'? [[-8,-8,16,4,21],[-8,-2,16,4,21],[-8,4,16,4,21]]:
    [[-8,-7,7,14,18],[1,-7,7,14,18]];
  blocks.push([211,site.map(b=>building(...b,true)).join('')]);
  const tag=(x,y,dx,dy,text,main=false)=>{
    const width=text.length*(main?7.9:7.1)+28;
    return `<g transform="translate(${x},${y})"><path d="M0 0L${dx} ${dy}" stroke="#173d36" stroke-width="1.6"/>
      <circle r="4" fill="#173d36" stroke="#fff" stroke-width="2"/>
      <rect x="${dx-width/2}" y="${dy-16}" rx="4" width="${width}" height="32" fill="${main?'#103e37':'#fffcf3'}"/>
      <text x="${dx}" y="${dy+5}" font-family="Arial,sans-serif" text-anchor="middle" font-size="${main?15:13}" font-weight="bold" fill="${main?'white':'#16312d'}">${text}</text></g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405" role="img" aria-label="Illustrative aerial of ${name}">
    <defs>
      <pattern id="street" width="20" height="20" x="-10" y="-10" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#b6b8ae"/><rect x="1.2" y="1.2" width="17.6" height="17.6" rx="1.4" fill="#dfdece"/>
        <path d="M0 0H20M0 0V20" stroke="white" stroke-width=".44" stroke-dasharray="1.5 .9"/>
        <path d="M2 4V16" stroke="#8ca58a" stroke-width="1.3" stroke-dasharray="1.3 1.1"/>
      </pattern>
      <g id="park"><path d="M-13-31L63-4L13 31L-63 4Z" fill="#9fb391"/>
        <path d="M-54 2L20 4L10-22M20 4L10 25" stroke="#f3e8cc" stroke-width="2" fill="none"/>
        ${Array.from({length:16},(_,i)=>`<circle cx="${(i%4-1.5)*18-(Math.floor(i/4)-1.5)*11}" cy="${(i%4-1.5)*6+(Math.floor(i/4)-1.5)*8-4}" r="5" fill="${i%3?'#638b73':'#87a87a'}"/>`).join('')}</g>
    </defs>
    <rect x="-160" y="-160" width="320" height="320" fill="url(#street)" transform="matrix(4.6 1.65 -3.1 2.02 360 211)"/>
    ${blocks.sort((a,b)=>a[0]-b[0]).map(b=>b[1]).join('')}
    ${kind==='residential'?'<path d="M-20 80Q50 49 152 62T400-20L0-20Z" fill="#74aab9" stroke="#c8ddc4" stroke-width="7"/>':''}
    ${tag(360,211-site[0][4],0,kind==='office'?-71:-111,name,true)}
    ${tag(122,154,4,-68,landmarks[0])}${tag(541,180,45,-52,landmarks[1])}${tag(250,291,-61,47,landmarks[2])}
    <rect x="553" y="369" width="155" height="25" rx="4" fill="#123531df"/>
    <text x="630" y="386" fill="white" font-size="12" text-anchor="middle" font-family="Arial,sans-serif">Illustrative · Not to scale</text>
  </svg>`;
}

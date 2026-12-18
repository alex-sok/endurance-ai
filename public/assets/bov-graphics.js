
// These are schematic views of the supplied grid, not a geocoder. The same
// comp IDs and relative coordinates drive the two views and the sales table.
const navy = '#0B1F3A', copper = '#B07A3C', line = '#D5D9DF';
const label = (x,y,s,size=12,fill=navy,weight=500) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
const svg = (width,height,alt,content) =>
  `<svg viewBox="0 0 ${width} ${height}" role="${content.includes('data-sale=')?'group':'img'}" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;

export function rollover(rows) {
  const max = Math.max(...rows.map(r=>r.sfExpiring));
  return svg(635,157,'Leased square feet expiring by year',
    `<path d="M0 128 H635" stroke="${line}"/>` + rows.map((r,i)=>{
      const x = 635*(i+.5)/rows.length, h = r.sfExpiring/max*103;
      return `<g><title>${r.tenants.map(t=>t.tenant).join(', ')||'No expirations'} · ${r.sfExpiring.toLocaleString('en-US')} SF</title>
        <rect x="${x-20}" y="${128-h}" width="40" height="${h}" fill="${r.sfExpiring===max?copper:navy}"/>
        ${label(x,120-h,r.sfExpiring.toLocaleString('en-US'),12,navy,600)}
        ${label(x,147,r.year,12)}</g>`;
    }).join(''));
}

export function trend(title,quarters,values,format) {
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v,i)=>[28+i*55, 105-74*(v-min)/(max-min||1)]);
  const curve = pts.map(p=>p.join(',')).join(' ');
  return svg(441,151,title,`
    <path d="M8 32H433M8 70H433M8 108H433" stroke="${line}" stroke-dasharray="3 3"/>
    <polygon points="${pts[0][0]},118 ${curve} ${pts.at(-1)[0]},118" fill="${navy}" opacity=".05"/>
    <polyline points="${curve}" stroke="${navy}" stroke-width="2.2" fill="none"/>
    ${pts.map(([x,y],i)=>`<g><circle cx="${x}" cy="${y}" r="4" fill="${i===pts.length-1?copper:navy}" stroke="white"/>
      ${label(x,y-10,format(values[i]),12,navy,600)}${label(x,139,quarters[i].replace(/^../,''),11)}</g>`).join('')}`);
}

function streetGrid() {
  // Unnamed illustrative streets. The supplied records contain no GIS network.
  const major = 'M-8 122H122L154 144H325L364 169H638 M144 -5V97L123 121V508 M-3 332H160L197 298H636 M468 -4V111L497 149V364L458 422V510 M-3 411H92L141 377H310L351 411H631 M292 0V160L271 203V424L299 455V517';
  const parkway = 'M-8 216C58 192 121 210 160 231S266 245 316 226S421 185 485 195S546 248 640 201 M34 517C70 421 224 411 255 347S290 212 391 136S443 47 512 -8';
  return `<defs>
    <pattern id="blocks" width="94" height="68" patternUnits="userSpaceOnUse">
      <rect width="94" height="68" fill="#F4F6F8"/>
      <path d="M0 8H94M0 47H94M9 0V68M28 0V47M69 8V68M0 28H69M80 8V47M47 48V69" stroke="white" stroke-width="3"/>
      <path d="M0 8H94M9 0V68M69 8V68M28 28H69" stroke="${line}" stroke-width=".65"/>
      <path d="M13 12h10v13H13zM72 50h17v13H72zM33 13h31v9H33zM33 31h17v12H33z" fill="${line}" opacity=".44"/>
    </pattern>
  </defs><rect width="630" height="508" fill="url(#blocks)"/>
  <path d="${major}" stroke="${line}" stroke-width="6" fill="none"/><path d="${major}" stroke="white" stroke-width="4" fill="none"/>
  <path d="${parkway}" stroke="#bfc7d1" stroke-width="9" fill="none"/><path d="${parkway}" stroke="white" stroke-width="6" fill="none"/>
  <path d="${parkway}" stroke="${line}" stroke-width="1.7" fill="none"/>
  <path d="M16 56H614V446H16Z" fill="none" stroke="${navy}" stroke-dasharray="2 5" opacity=".28"/>`;
}

export function streetMap(comps,subject,selected) {
  const pins = [...comps,subject].map(c=>{
    const asset = c===subject, chosen = selected.has(c.id);
    const x=23+5.83*c.x, y=484-4.6*c.y;
    const fill = asset ? navy : chosen ? copper : 'white';
    return `<g data-comp="${c.id}" ${asset?'':'data-sale="'+c.id+'" role="button" tabindex="0" aria-label="'+c.name+'"'} transform="translate(${x} ${y})">
      <title>${c.name} | ${c.address}</title>
      <circle r="11" stroke="${chosen||asset?'white':navy}" stroke-width="${chosen||asset?2:1.4}" fill="${fill}"/>
      ${label(0,4,asset?'S':c.id,12,asset||chosen?'white':navy,700)}</g>`;
  });
  const city = (x,y,name)=>`<g letter-spacing="1.6">${label(x,y,name.toUpperCase(),10,'#6B7280',650)}</g>`;
  const names = [[286,135,'Scottsdale'],[112,291,'Tolleson'],[210,216,'Phoenix'],
    [291,274,'Tempe'],[451,239,'Mesa'],[397,352,'Gilbert'],[289,362,'Chandler']]
    .map(([x,y,name])=>city(x,y,comps.find(c=>c.city===name).city)).join('');
  return svg(630,508,`Schematic street map, ${comps.length} sales and ${selected.size} selected comps`,
    streetGrid()+names+pins.join(''));
}

// Project both the road grid and each footprint into a common oblique plane.
const project = (x,y,z=0) => [27+5*x+2*y, 350+1.47*x-3.08*y-4.7*z];
const points = pts => pts.map(p=>p.join(',')).join(' ');
const face = (pts,color,opacity=1) => `<polygon points="${points(pts)}" fill="${color}" opacity="${opacity}"/>`;
function mass(c,color) {
  const w=c.w*.31, d=c.d*.31;
  const footprint = [[-w,-d],[w,-d],[w,d],[-w,d]];
  const base=footprint.map(([x,y])=>project(c.x+x,c.y+y));
  const roof=footprint.map(([x,y])=>project(c.x+x,c.y+y,c.h));
  const side=[base[1],base[2],roof[2],roof[1]], front=[base[0],base[1],roof[1],roof[0]];
  return `<g data-building="${c.id}" ${c.pricePerSf?'data-sale="'+c.id+'"':''}><title>${c.name}</title>
    ${face(base.map(([x,y])=>[x-4,y+3]),navy,.12)}
    ${face(side,color)}${face(side,navy,.45)}${face(front,color)}${face(front,navy,.23)}
    <polygon points="${points(roof)}" stroke="white" stroke-width=".85" fill="${color}"/>
    <path d="M${project(c.x-w*.82,c.y,c.h)} L${project(c.x+w*.82,c.y,c.h)}"
      stroke="white" stroke-opacity=".28" stroke-width="1.7" stroke-dasharray="3 2"/>
    <path d="M${project(c.x-w*.82,c.y-d,c.h*.4)} L${project(c.x+w*.82,c.y-d,c.h*.4)}"
      stroke="${navy}" stroke-opacity=".4" stroke-width="4" stroke-dasharray="2 2"/>
    <path d="M${base[1]} L${roof[1]}" stroke="white" stroke-width=".5" opacity=".65"/>
  </g>`;
}

export function aerial(comps,tints,selected,subject) {
  const detail=comps.length===selected.size;
  const colors = new Map(tints.items.map(t=>[t.id,t.color]));
  const buildings = [...comps].sort((a,b)=>project(a.x,a.y)[1]-project(b.x,b.y)[1]);
  const occupied = [];
  const roofs = buildings.map(c=>{
    const [x,y] = project(c.x,c.y,c.h);
    const span = (5*c.w+2*c.d)*.31, rise=(1.47*c.w+3.08*c.d)*.31;
    return [x-span-10,x+span+10,y-rise-10,y+4.7*c.h+rise+10];
  });
  const [sx,sy]=project(subject.x,subject.y,subject.h);
  const focus=`<g transform="translate(${sx} ${sy})">
      <path d="M0 0v-69l-18-18" fill="none" stroke="${navy}" stroke-width="2"/>
      <circle r="4" stroke="white" fill="${navy}"/>
      <rect x="-93" y="-106" width="150" height="30" fill="${navy}" rx="3"/>
      ${label(-18,-94,'SUBJECT',8,'#efd5af',700)}${label(-18,-83,subject.name,9,'white',600)}</g>`;
  roofs.push([sx-25,sx+25,sy-16,sy+17],[sx-93,sx+57,sy-106,sy-76]);
  const markers = buildings.map(c=>{
    const [x,y]=project(c.x,c.y,c.h);
    // Move a label along its leader when nearby buildings share a roofline.
    const [dx,dy]=[[0,-26],[-24,-23],[24,-23],[32,0],[-32,0],[0,36],[0,-41],[32,22],[-32,22]].find(([u,v])=>
      roofs.every(([left,right,top,bottom])=> x+u<left || x+u>right || y+v<top || y+v>bottom) &&
      occupied.every(([px,py])=>Math.hypot(x+u-px,y+v-py)>23))||[0,-23];
    occupied.push([x+dx,y+dy]);
    const hot = selected.has(c.id);
    return `<g transform="translate(${x} ${y})">
      <path d="M0 0L${dx} ${dy}" stroke="${navy}" stroke-width=".9"/>
      <g data-sale="${c.id}" role="button" tabindex="0" aria-label="Comp ${c.id}, ${c.name}"><title>${c.name} | $${c.pricePerSf.toFixed(2)} per SF | ${c.source}</title>
      <circle cx="${dx}" cy="${dy}" r="9.7" fill="${hot?navy:'white'}" stroke="${navy}" stroke-width="1"/>
      ${label(dx,dy+4,c.id,12,hot?'white':navy,650)}</g></g>`;
  });
  const view=detail?'244 128 325 268':'0 0 754 512';
  return `<svg viewBox="${view}" role="group" aria-label="Oblique view of ${comps.length} comparable sales and the subject property" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="parcels-${comps.length}" width="21" height="17" patternUnits="userSpaceOnUse">
      <rect width="21" height="17" fill="#F4F6F8"/>
      <path d="M0 0H21V17H0Z M0 10H21 M6 0V17 M14 10V17" stroke="white" stroke-width="1" fill="none"/>
      <path d="M8 2h10v6H8zM1 11h3v4H1zM15 12h4v3h-4z" fill="${line}" opacity=".55"/>
    </pattern></defs>
    <rect width="754" height="512" fill="#F4F6F8"/>
    <g transform="matrix(5 1.47 2 -3.08 27 350)">
      <rect x="-48" y="-46" width="206" height="208" fill="url(#parcels-${comps.length})"/>
      <path d="M-20 53H20Q30 53 35 60T50 68H145 M39 -49V12Q40 21 53 25T70 44V158" fill="none" stroke="${line}" stroke-width="2.7"/>
      <path d="M-20 53H20Q30 53 35 60T50 68H145 M39 -49V12Q40 21 53 25T70 44V158" fill="none" stroke="white" stroke-width="1.7"/>
    </g>${buildings.map(c=>mass(c,colors.get(c.id))).join('')}${mass(subject,navy)}${focus}${markers.join('')}</svg>`;
}

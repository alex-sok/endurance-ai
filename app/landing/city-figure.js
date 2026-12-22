import { HL } from "./vendor/hairline-kernel";
import { brush, cityMaterials, steel } from "./city-materials";

const { Cam, fit, proj, poly, mk, tween, tset, tval, tdone, register, reducedMotion, clamp, r2 } = HL;
const pitch = .44;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

function travel(time, start, end) {
  const t = clamp((time - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

// A continuous street grid under the nine parcels. The gap between two
// curbs is ten world units. Keep the paint back from the intersections.
function streets({ box, lines, line }, m) {
  box(-88, -88, 176, 176, -3.2, 2.4, m.curb, false);
  const bars = [], markings = [], rails = [];
  for (const center of [-31, 31]) {
    for (const cross of [-62, 0, 62]) {
      const start = cross - 26, end = cross + 26;
      for (const horizontal of [true, false]) {
        const p = (u, v) => horizontal ? [v, center+u, -.8] : [center+u, v, -.8];
        for (const offset of [-4, 4]) rails.push([p(offset,start), p(offset,end)]);
        markings.push([p(0,start+3), p(0,end-3)]);
        for (const side of [-1, 1]) {
          const v = cross + side * 24;
          if (Math.abs(v) > 80) continue;
          for (let j = -3; j <= 3; j++) bars.push([p(j,v), p(j,v+1.45*side)]);
        }
      }
    }
  }
  lines(rails, 23, .23);
  lines(bars, 31, .53);
  lines(markings, 42, .3).setAttribute("stroke-dasharray", "2.8 2.2");
  line([[-88,88,-1], [88,88,-1], [88,-88,-1]], 18, .28);
}

// Wrap a curtain wall around both visible faces. A few panes reflect the sky
// between the vertical fins, with a darker recess at each floor slab.
function glazing(pen, m, x, y, w, d, z, h, floors, bays, fins = false) {
  const { box, lines, face } = pen;
  box(x, y, w, d, z, h, m.windows, false);
  for (const left of [true, false]) {
    const at = (u, v) => left ? [x+u*w,y+d,z+v*h] : [x+w,y+d-u*d,z+v*h];
    const count = left ? bays : Math.max(3, Math.round(bays*d/w));
    const mullions = repeat(count+1, i => [at(i/count,0), at(i/count,1)]);
    const bands = repeat(floors, i => [at(0,i/floors), at(1,i/floors)]);
    for (let i = 0; i < floors; i++) {
      const j = (i*i + 3*i + floors + (left ? 1 : 3)) % count;
      const a = j/count, b = (j+1)/count, bottom = i/floors, top = (i+1)/floors;
      // The sun catches a handful of occupied rooms in the taller offices.
      const lit = floors >= 6 && (i + (left ? 2 : 4)) % 5 === 0;
      face([at(a,bottom), at(b,bottom), at(b,top), at(a,top)],
        lit ? "color-mix(in srgb, var(--pm-pending) 65%, var(--page))"
          : i%3 ? "var(--pm-shadow)" : "var(--pm-rim)");
    }
    lines(bands, 0, fins ? 1.12 : .78);
    lines(bands, left ? 40 : 22, .27);
    lines(mullions, 1, fins ? .95 : .6);
    lines(mullions, left ? 61 : 33, fins ? .5 : .26);
  }
}

// Vent slats and a small setback around each rooftop plant.
function plant({ shadow, box, lines }, m, x, y, z, w, d, h) {
  shadow(x, y, w, d, z, 2);
  box(x, y, w, d, z, h, m.metal, false);
  lines(repeat(4, i => [[x+.6,y+.7+i*d/5,z+h], [x+w-.6,y+.7+i*d/5,z+h]]), 6, .44);
}

function skyline(pen, m, district) {
  const primary = district === "towers";
  const { box, plane, line, lines, shadow } = pen;
  function office(x, y, w, d, h, floors) {
    shadow(x, y, w, d);
    glazing(pen, m, x, y, w, d, 0, h, floors, 6, primary);
    box(x-.35, y-.35, w+.7, d+.7, h, 1.2, m.metal, primary);
    plane(x+1, y+1, w-2, d-2, h+1.2, m.pavement, 7);
    plant(pen, m, x+3, y+3, h+1.2, w*.45, d*.39, primary ? 3 : 1.7);
    if (primary) {
      lines([[[x,y+d,0], [x,y+d,h]], [[x+w,y+d,0], [x+w,y+d,h]]], m.trim, .54, true);
      plant(pen, m, x+w-6, y+3, h+1.2, 3.2, 4, 1.6);
    }
  }
  if (primary) {
    office(-19, -20, 20, 21, 57, 12);
    line([[-11,-12,61.2], [-11,-12,69]], 76, .44, true);
    line([[-11,-12,61.2], [-11,-12,64]], 46, 1);
    office(6, -14, 15, 20, 42, 9);
    office(-15, 6, 22, 14, 26, 6);
    for (const x of [10, 15]) box(x, 9, 3.5, 11, 0, .85, m.concrete, false);
  } else if (district === "west") {
    office(-19, -20, 16, 19, 15, 4);
    office(2, -20, 18, 21, 29, 7);
    office(-19, 4, 23, 15, 10, 3);
    lines(repeat(5, i => [[10,2+4*i,0],[19,2+4*i,0]]), 31, .25);
  } else {
    // Leave the skyline behind the traveling load open.
    office(-21, -17, 18, 16, 23, 5);
    office(-20, 4, 29, 15, 9, 2);
    lines(repeat(4, i => [[12,3+i*5,0],[21,3+i*5,0]]), 33, .27);
  }
}

// The freight yard echoes the stacks of steel containers at the quay.
function container(pen, m, x, y, z, w, d, h, highlighted = false) {
  const { box, lines, line } = pen;
  box(x, y, w, d, z, h, highlighted ? m.container : m.metal, false);
  const ribs = repeat(Math.floor(d)-1, i => [[x+w,y+i+1,z+.55], [x+w,y+i+1,z+h-.55]]);
  lines(ribs, "var(--pm-shadow-deep)", highlighted ? .37 : .54);
  lines(repeat(3, i => [[x+w*(i+1)/4,y+d,z+.2], [x+w*(i+1)/4,y+d,z+h-.2]]), "var(--pm-shadow-deep)", .43);
  line([[x,y+d,z], [x,y+d,z+h], [x+w,y+d,z+h], [x+w,y,z+h]], highlighted ? "var(--pm-marker)" : 41, .32);
  if (highlighted) {
    line([[x,y+d,z], [x+w,y+d,z], [x+w,y,z]], "var(--site-accent)", .35);
    line([[x+w,y+d,z], [x+w,y+d,z+h]], "var(--pm-marker)", .38, true);
    lines(repeat(2, i => [[x+1+w*i/2,y+d,z+.4], [x+1+w*i/2,y+d,z+h-.4]]), "var(--pm-marker)", .28);
  }
}

function yard(pen, m) {
  const { lines, shadow, box } = pen;
  lines(repeat(6, i => [[-21+i*7,-22,0],[-21+i*7,22,0]]), 28, .26);
  for (const [x,y,count] of [[-20,-19,2],[-12,-19,1],[-20,2,1],[-12,2,1],[-4,2,2],[4,2,1]]) {
    shadow(x, y, 6, 16);
    for (let level = 0; level < count; level++)
      container(pen, m, x, y, 5*level, 6, 16, 5);
  }
  shadow(15, -16, 4, 20);
  box(15, -16, 4, 14, .8, 3.8, m.concrete);
  box(15, -1.5, 4, 4, 1, 3, m.windows);
  box(15, -1, 4, 3, 4, 1, m.slab, false);
}

function energy({ group, P, pen }, m) {
  const { box, face, line, lines, shadow } = pen;
  function turbine(x, y, h, start, period) {
    shadow(x-2.5, y-2.5, 5, 5, 0, 8);
    box(x-2.5, y-2.5, 5, 5, 0, 1.3, m.concrete);
    face([[x-1.45,y,1.3], [x-.65,y,h], [x+.65,y,h], [x+1.45,y,1.3]], m.tube);
    line([[x-1.45,y,1.3], [x-.65,y,h]], 72, .26, true);
    box(x-3, y-1.45, 4, 2.9, h-1.3, 2.6, m.metal);
    const [u, v] = P(x+1, y+1, h);
    // Rotate in the vertical plane before applying the camera's foreshortening.
    const axis = mk("g", { transform: `translate(${u} ${v}) scale(1 ${Math.sqrt(1 - pitch ** 2)})` }, group);
    const rotor = mk("g", { "data-rotor": "", transform: `rotate(${start})` }, axis);
    const blade = poly([[0,-.54], [h*.14,-1.55], [h*.5,-.28], [h*.52,.15], [h*.19,1.12], [0,.58]]);
    for (const angle of [0, 120, 240]) {
      const transform = `rotate(${angle})`;
      mk("path", { d: blade, fill: m.blade, transform }, rotor);
      mk("path", { d: poly([[0,0], [h*.19,1.12], [h*.52,.15]]), fill: steel(28), transform }, rotor);
    }
    mk("circle", { cx: u, cy: v, r: 1.94, fill: m.tube, stroke: steel(81), "stroke-width": .33 }, group);
    return seconds => rotor.setAttribute("transform", `rotate(${r2(start + 360 * (seconds % period) / period)})`);
  }
  const far = turbine(-10, -18, 31, -100, 8.5);
  const near = turbine(-17, 14, 42, -72, 11.5);
  for (const x of [-2, 8, 18]) {
    const panel = (i, j) => [x+i,-18+j,7-i*.65];
    shadow(x, -18, 7, 36, 0, 2);
    for (const j of [0, 35]) line([[x+4,j-18,0], panel(4,j)], 42, .85);
    face([panel(0,0), panel(0,36), panel(7,36), panel(7,0)], m.darkGlass, 57, .32);
    lines(repeat(7, i => [panel(0,4.5*i+4.5), panel(7,4.5*i+4.5)]), 36, .24);
    line([panel(3.5,0), panel(3.5,36)], 31, .21);
    line([panel(0,0), panel(0,36), panel(7,36)], 77, .34, true);
  }
  return seconds => { far(seconds); near(seconds); };
}

function construction({ group, P, pen }, m) {
  const { box, line, lines, shadow } = pen;
  // Open lattice mast, jib, cable stays, counterweight and glazed operator cab.
  box(-15, -17, 10, 10, 0, 3, m.concrete);
  for (const x of [-12, -8]) {
    line([[x,-12,3], [x,-12,52]], 24, 1.45);
    line([[x-.5,-12,3], [x-.5,-12,52]], 65, .34, true);
  }
  lines(repeat(6, i => [[-12,-12,3+8*i], [-8,-12,7+8*i], [-12,-12,11+8*i]]), 34, .68);
  box(-13, -31, 6, 61, 49, 3.1, m.metal);
  box(-13.3, -31, 6.6, 61, 52.1, .45, m.slab, false);
  lines(repeat(10, i => [[-7,-31+6*i,49], [-7,-28+6*i,52], [-7,-25+6*i,49]]), 48, .44);
  line([[-7,-31,49], [-7,30,49]], 45, .42);
  for (const y of [-30, 8, 18, 29])
    line([[-10,-12,66], [-10,y,52.55]], 77, .36, true);
  line([[-13,-12,52.55], [-10,-12,66], [-7,-12,52.55]], 42, 1);
  line([[-13,-12,52.55], [-10,-12,66]], 77, .33, true);
  box(-14, -30, 8, 10, 43, 6, m.concrete);
  box(-10.9, -12.9, 1.8, 1.8, 66, 1.1, m.metal);
  glazing(pen, m, -8, -14, 6, 7, 43, 6, 1, 3);
  box(-8.6, -14.5, 7, 8, 42.7, 1.2, m.slab);
  line([[-7,-31,54.3], [-7,30,54.3]], 51, .28);
  lines(repeat(16, i => [[-7,29-i*4,52.55], [-7,29-i*4,54.3]]), 40, .24);

  // Four live cables connect the traveling trolley to a rigid spreader. The
  // highlighted container and spreader move as one, just as in the harbor hero.
  const trolley = mk("g", { "data-trolley": "" }, group);
  brush(trolley, P).box(-12.5, 14, 5, 8, 47, 2, m.metal);
  const cables = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const [x1, y1] = P(-10+2*side, 18+3*end, 47);
      const [x2, y2] = P(-10+2.7*side, 18+7.9*end, 33.3);
      const cable = mk("line", { x1, y1, x2, y2, stroke: steel(side < 0 ? 46 : 82), "stroke-width": .36 }, trolley);
      cables.push({ cable, y2 });
    }
  }
  const sling = mk("g", { "data-sling": "" }, trolley);
  const cargo = brush(sling, P);
  container(cargo, m, -13.5, 9, 25.5, 7, 18, 6.4, true);
  cargo.box(-12.7, 10.1, 5.4, 15.8, 31.9, 1.4, m.metal);

  shadow(-4, -19, 24, 38);
  for (let z = 0; z <= 18; z += 9) {
    if (z) {
      for (const x of [-1, 8, 17])
        for (const y of [-16, 0, 16])
          box(x-.65, y-.65, 1.3, 1.3, z-7.3, 7.3, m.metal, false);
    }
    box(-4, -19, 24, 38, z, 1.7, m.concrete);
  }
  for (const x of [-1, 8, 17]) {
    line([[x,-19,19.7], [x,19,19.7]], 11, .25);
    for (const y of [-16, 0, 16]) line([[x,y,19.7], [x,y,23.6]], 54, .42);
  }
  plant(pen, m, 3, -9, 19.7, 8, 6, 1);

  const [startX, startY] = P(-10, 18, 33.3);
  const [endX, endY] = P(-10, 4, 33.3);
  const liftDistance = startY - P(-10, 18, 41.3)[1];
  let trolleyPosition = 0, slingOffset = 0;
  return seconds => {
    const leg = 7.5 - Math.abs(seconds % 15 - 7.5);
    const across = travel(leg, 2.1, 5.4);
    const lift = travel(leg, .2, 2.35) - travel(leg, 5.15, 7.3);
    const dy = r2(-lift * liftDistance);
    if (across !== trolleyPosition) {
      trolleyPosition = across;
      trolley.setAttribute("transform", `translate(${r2((endX - startX) * across)} ${r2((endY - startY) * across)})`);
    }
    if (dy !== slingOffset) {
      slingOffset = dy;
      sling.setAttribute("transform", `translate(0 ${dy})`);
      for (const { cable, y2 } of cables) cable.setAttribute("y2", String(y2 + dy));
    }
  };
}

function studio(pen, m) {
  const { box, line, lines, plane, shadow } = pen;
  shadow(-18, -18, 36, 37);
  box(-18, -18, 36, 37, 0, 1.5, m.concrete);
  glazing(pen, m, -13, -14, 28, 29, 1.5, 10, 1, 6);
  box(-19, -17, 39, 35, 11.5, 1.8, m.slab);
  shadow(-16, -13, 31, 18, 13.3, 3);
  glazing(pen, m, -16, -13, 31, 18, 13.3, 9, 1, 8);
  box(-20, -16, 38, 24, 22.3, 1.6, m.slab);
  plane(-14, -12, 21, 8, 23.9, m.darkGlass, 51);
  lines(repeat(6, i => [[-11+i*3,-12,23.9],[-11+i*3,-4,23.9]]), 58, .25);
  line([[-18,16,15.55],[18,16,15.55],[18,-12,15.55]], 62, .29);
  lines(repeat(7, i => [[-18+i*6,16,13.3],[-18+i*6,16,15.55]]), 50, .28);
  for (let i = 0; i < 3; i++)
    box(18+i*2, 3, 2, 13, 0, 1.5-i*.5, m.slab, false);
}

function factory({ group, P, pen }, m) {
  const { box, line, lines, face, shadow } = pen;
  // Roll the light around the chimneys, leaving a black bore at the top.
  for (const [x, h] of [[-15, 37], [-4, 33]]) {
    const [cx, cy] = P(x, -16, h);
    const base = P(x, -16, 0)[1];
    mk("rect", { x: cx-3.6, y: cy, width: 7.2, height: base-cy, fill: m.tube }, group);
    for (const offset of [3, 10, 17]) {
      mk("ellipse", { cx, cy: cy+offset, rx: 3.8, ry: 1.45, fill: m.tube, stroke: steel(7), "stroke-width": .5 }, group);
    }
    mk("ellipse", { cx, cy, rx: 3.75, ry: 1.6, fill: steel(0), stroke: steel(56), "stroke-width": .56, class: "sil" }, group);
  }
  shadow(-20, -10, 39, 29);
  box(-20, -10, 39, 29, 0, 13, m.metal);
  lines(repeat(29, i => [[19,-10+i,1],[19,-10+i,13]]), 19, .32);
  for (const x of [-20, -7, 6]) {
    const roof = (u, v) => [x+u,v,13+5.5*u/13];
    face([roof(0,-11), roof(0,19), roof(13,19), roof(13,-11)], m.roof);
    face([roof(0,19), roof(13,19), [x+13,19,13]], m.deck);
    face([[x+13,-11,13], roof(13,-11), roof(13,19), [x+13,19,13]], m.darkGlass);
    lines(repeat(7, i => [[x+13,-11+i*5,13], roof(13,-11+i*5)]), 36, .37);
    lines(repeat(9, i => [roof(0,-8+3*i), roof(13,-8+3*i)]), 13, .28);
    line([roof(0,-11), roof(13,-11), roof(13,19), roof(0,19)], 70, .3, true);
  }
  for (let x = -16; x < 14; x += 11) {
    box(x, 19, 8, 1, 0, 8, m.windows, false);
    lines(repeat(7, i => [[x,20,i+1], [x+8,20,i+1]]), 28, .28);
    box(x-.4, 19, 8.8, 2, 8, .47, m.slab, false);
  }
}

function dealership({ group, P, pen }, m) {
  const { box, face, lines, shadow } = pen;
  shadow(-19, -20, 22, 40);
  glazing(pen, m, -18, -19, 20, 38, 0, 10, 1, 4);
  box(-21, -21, 26, 42, 10, 2, m.slab);
  plant(pen, m, -16, -15, 12, 9, 7, 1.6);
  plant(pen, m, -16, -5, 12, 9, 7, 1.6);
  lines(repeat(5, i => [[6,-20+i*10,0], [23,-20+i*10,0]]), 39, .27);
  for (const y of [-15, -5, 5, 15]) {
    shadow(7, y-3.2, 14, 6.4, 0, 1.5);
    box(7, y-3, 14, 6, 1, 2.4, m.metal, false);
    face([[8,y+3,3.4], [10,y+2.25,5.6], [15,y+2.25,5.6], [18,y+3,3.4]], m.darkGlass, 41);
    face([[15,y-2.25,5.6], [15,y+2.25,5.6], [18,y+3,3.4], [18,y-3,3.4]], m.glass, 31);
    box(10, y-2.25, 5, 4.5, 5.6, .28, m.slab, false);
    for (const x of [10, 18]) {
      const [cx, cy] = P(x, y+3, 1.4);
      mk("ellipse", { cx, cy, rx: 1.14, ry: 1.65, fill: steel(0), stroke: steel(22), "stroke-width": .27 }, group);
    }
    lines([[[21,y+2.7,2.6], [21,y+1.4,2.6]], [[21,y-1.4,2.6], [21,y-2.7,2.6]]], 72, .54);
  }
}

// The delivery lane runs behind the front three blocks. Animate a single
// rigid group in world coordinates so its wheels track the roadway.
function delivery(svg, project, m) {
  const truck = mk("g", { "data-vehicle": "delivery" }, svg);
  const [x0, y0] = project(0, 0, 0);
  const local = (x, y, z) => {
    const [u,v] = project(x,y,z);
    return [u-x0,v-y0];
  };
  const { box, line, face, plane } = brush(truck, local);
  plane(-7, -2.9, 14, 6, 0, "var(--pm-shadow-deep)");
  box(-6, -2.25, 12, 4.5, 1, 1, m.metal, false);
  box(-6.6, -2.4, 8.6, 4.8, 2, 4.8, m.concrete);
  box(2.4, -2.35, 4, 4.7, 1.65, 3.85, m.container);
  face([[6.45,-2,3.6],[6.45,2,3.6],[6.45,2,5.1],[6.45,-2,5.1]], m.darkGlass);
  face([[3.3,2.4,3.6],[6,2.4,3.6],[6,2.4,5.1],[3.3,2.4,5.1]], m.darkGlass);
  for (const y of [-2,1]) line([[6.5,y,2.3],[6.5,y+1,2.3]], "var(--pm-marker)", .64);
  for (const x of [-4.5,4.6]) {
    const [cx,cy] = local(x,2.5,1.2);
    mk("ellipse", {cx,cy,rx:.93,ry:1.4,fill:steel(0),stroke:steel(43),"stroke-width":.26}, truck);
  }
  function drive(time) {
    const t = (time + 6) % 26;
    const x = -80 + 160 * travel(t,0,18);
    const [u,v] = project(x,32,-.6);
    truck.setAttribute("transform", "translate(" + r2(u) + " " + r2(v) + ")");
    truck.setAttribute("opacity", String(travel(t,0,1.4) * (1 - travel(t,16.6,18))));
  }
  drive(0);
  return drive;
}

// Native links own hit testing and focus. Draw back to front so rising
// districts keep their depth order without shifting the labels.
export function drawCity(stage, svg) {
  const liftHeight = 6;
  const camera = Cam(45, pitch, Math.SQRT2);
  fit(camera, [[-92, 92, 0], [92, -92, 0]], 200, 197);
  const project = proj(camera);
  const m = cityMaterials(svg);
  const blocks = [];

  function parcel(app, x, y) {
    const group = mk("g", {}, svg);
    const P = (u, v, z) => project(x+u, y+v, z);
    const pen = brush(group, P);
    if (app) blocks.push({ app, group, home: P(0, 0, 0), lift: tween(0) });
    pen.box(-26, -26, 52, 52, -2.8, 2.8, m.curb, false);
    pen.line([[-26,-26,0], [-26,26,0], [26,26,0], [26,-26,0]], 32, .28, true);
    return { group, P, pen };
  }

  streets(brush(mk("g", {}, svg), project), m);
  skyline(parcel("re-diligence", -62, -62).pen, m, "towers");
  skyline(parcel(null, -62, 0).pen, m, "west");
  skyline(parcel(null, 0, -62).pen, m, "east");
  yard(parcel(null, 0, 0).pen, m);
  const moveCrane = construction(parcel("cn-addenda", 62, -62), m);
  factory(parcel("shortages", 62, 0), m);
  const drive = delivery(svg, project, m);
  const turn = energy(parcel("inspection", -62, 62), m);
  studio(parcel("drawing-review", 0, 62).pen, m);
  dealership(parcel("ad-parts", 62, 62), m);

  // Hairline's shared clock sleeps offscreen. Advance by visible time only,
  // keeping the machinery independent from the six interactive block lifts.
  for (const block of blocks) block.outlines = block.group.querySelectorAll(".sil");
  let seconds = 0, paused = false, lifting = false;
  const clock = register(stage, (dt, now) => {
    const running = !paused && !reducedMotion();
    if (running) {
      seconds += dt;
      turn(seconds);
      moveCrane(seconds);
      drive(seconds);
    }
    if (lifting) {
      lifting = false;
      for (const b of blocks) {
        b.group.setAttribute("transform", "translate(0 " + r2(-tval(b.lift, now)) + ")");
        if (!tdone(b.lift, now)) lifting = true;
      }
    }
    return running || lifting;
  });
  clock.wake();

  let active;
  function select(app) {
    const next = blocks.find(block => block.app === app);
    if (active === next) return;
    active = next;
    const now = performance.now();
    for (const block of blocks) {
      const distance = next ? Math.hypot(block.home[0] - next.home[0], block.home[1] - next.home[1]) : 0;
      const lift = block === next ? liftHeight : next && distance < 130 ? liftHeight * .22 : 0;
      tset(block.lift, lift, now, distance * .55);
      block.outlines.forEach(el => el.classList.toggle("hi", block === next));
    }
    lifting = true;
    clock.wake();
  }
  return {
    select,
    setPaused(value) {
      paused = value;
      if (!paused) clock.wake();
    },
    destroy() {
      clock.unregister();
      svg.replaceChildren();
    },
  };
}

import { HL } from "./vendor/hairline-kernel";

// A city at work. Local coordinates on each parcel run from -26 to 26.
// Draw from the back of the city forward, keeping the roads on the ground.
const {
  Cam, fit, proj, facing, rings, prism, put, solid, fillet, poly, open, mk,
  tween, tset, tval, tdone, register, reducedMotion, clamp, r2,
} = HL;

function travel(time, start, end) {
  const t = clamp((time - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

// The site's native links own hit testing, focus and navigation. Their positions
// stay fixed even while the landmarks rise to meet the pointer.
export function drawCity(stage, svg) {
  HL.inject(document);
  const liftHeight = 6;
  const pitch = .44;
  const camera = Cam(45, pitch, Math.SQRT2);
  fit(camera, [[-92, 92, 0], [92, -92, 0]], 200, 197);
  const project = proj(camera), front = facing(camera);
  const blocks = [];
  let group = mk("g", {}, svg), P = project;
  const line = (pts, tone = "lo", parent = group) =>
    mk("path", { d: open(pts.map(p => P(...p))), class: "nf " + tone }, parent);
  const face = (pts, radius = .6) =>
    mk("path", { d: poly(fillet(pts.map(p => P(...p)), pts.map(() => radius))), class: "sil" }, group);

  function box(x, y, w, d, z, h, r = 1.4, parent = group) {
    const part = solid(parent);
    put(part, prism(P, front, ...rings(x, y, x + w, y + d, r, Math.min(.8, w / 4, d / 4)), z, z + h));
    return part.sil;
  }

  function parcel(app, x, y) {
    group = mk("g", {}, svg);
    P = (u, v, z) => project(x + u, y + v, z);
    if (app) blocks.push({ app, group, home: P(0, 0, 0), lift: tween(0) });
    box(-26, -26, 52, 52, -2.8, 2.8, 4);
  }

  function glass(x, y, w, d, z, h, step) {
    box(x, y, w, d, z, h);
    for (let i = 3; i < w - 1; i += step)
      line([[x + i, y + d, z + 1], [x + i, y + d, z + h - 1]]);
    for (let i = 3; i < d - 1; i += step)
      line([[x + w, y + i, z + 1], [x + w, y + i, z + h - 1]]);
  }

  function tree(x, y, h = 9) {
    line([[x, y, 0], [x, y, 5]], "sil");
    box(x - 2.2, y - 2.2, 4.4, 4.4, 3, h - 3, 2.2);
  }

  // Two pairs of crossing streets, with a break at each junction.
  for (const lane of [-31, 31])
    for (const cross of [-62, 0, 62]) {
      for (const s of [-4, 0, 4]) {
        const a = lane + s, b = cross - 26, c = cross + 26;
        line([[a, b, -1], [a, c, -1]], s ? "lo" : "dash");
        line([[b, a, -1], [c, a, -1]], s ? "lo" : "dash");
      }
    }

  // Real estate
  parcel("re-diligence", -62, -62);
  function tower(x, y, w, d, h) {
    glass(x, y, w, d, 0, h, 4);
    for (let z = 5; z < h - 1; z += 5)
      line([[x + .5, y + d, z], [x + w - 1, y + d, z], [x + w, y + d - 1, z], [x + w, y + .5, z]], "");
    box(x - 1, y - 1, w + 2, d + 2, h, 1.6);
    box(x + 3, y + 3, w - 7, d - 7, h + 1.6, 3.8);
  }
  tower(-19, -20, 20, 21, 54);
  line([[-12, -13, 59], [-12, -13, 68]], "sil");
  tower(5, -14, 15, 18, 43);
  tower(-14, 6, 23, 14, 24);
  tree(17, 12);
  tree(17, 19, 7);

  // Quieter mid-rise buildings and a small park along the cross streets.
  function background(x, y) {
    parcel(null, x, y);
    if (x || y) {
      for (const [u, v, h] of [[-20, -19, 20], [3, -19, 27], [-20, 3, 10]]) {
        box(u, v, 17, 17, 0, h);
        for (let z = 4; z < h; z += 5)
          line([[u + 1, v + 17, z], [u + 16, v + 17, z], [u + 17, v + 16, z], [u + 17, v + 1, z]]);
        box(u + 3, v + 4, 7, 5, h, 2);
      }
    } else {
      box(-11, -11, 22, 22, 0, 2, 11);
      box(-7, -7, 14, 14, 2, 1, 7);
    }
    for (let i = 0; i < 3; i++) {
      tree(19, 3 + i * 8, 10 - i);
      tree(i * 8 - 5, 21, 7 + i);
    }
    group.querySelectorAll(".sil").forEach(el => el.classList.remove("sil"));
  }
  background(-62, 0);
  background(0, -62);
  background(0, 0);

  // Energy
  parcel("inspection", -62, 62);
  function turbine(x, y, h, startAngle, period) {
    box(x - 2, y - 2, 4, 4, 0, 2, 2);
    face([[x - 1.2, y, 2], [x - .5, y, h], [x + .5, y, h], [x + 1.2, y, 2]]);
    const [u, v] = P(x, y, h);
    // Spin in the plane of the blades before projecting the camera's tilt.
    const axis = mk("g", { transform: `translate(${u} ${v}) scale(1 ${Math.sqrt(1 - pitch ** 2)})` }, group);
    const rotor = mk("g", { "data-rotor": "", transform: `rotate(${startAngle})` }, axis);
    const points = [[0, 0], [h * .16, -1.4], [h * .48, 0], [h * .14, 1]];
    const blade = poly(fillet(points, [.4, 1, .5, .8]));
    for (const angle of [0, 120, 240]) {
      mk("path", { d: blade, class: "sil", transform: `rotate(${angle})` }, rotor);
    }
    mk("circle", { cx: u, cy: v, r: 1.6, class: "sil" }, group);
    return seconds => rotor.setAttribute("transform", `rotate(${r2(startAngle + 360 * (seconds % period) / period)})`);
  }
  const farRotor = turbine(-10, -18, 30, -100, 8.5);
  const nearRotor = turbine(-17, 14, 42, -72, 11.5);
  for (const x of [-2, 8, 18]) {
    const panel = (i, j) => [x + i, -18 + j, 7 - i * .65];
    face([panel(0, 0), panel(0, 36), panel(7, 36), panel(7, 0)]);
    for (let j = 6; j < 36; j += 6)
      line([panel(0, j), panel(7, j)]);
    line([panel(3.5, 0), panel(3.5, 36)]);
    line([[x + 4, 18, 0], panel(4, 36)], "sil");
  }

  // Construction
  parcel("cn-change-orders", 62, -62);
  // Open truss, cable stays, counterweight and suspended load.
  box(-15, -17, 10, 10, 0, 3);
  for (const x of [-12, -8])
    line([[x, -12, 3], [x, -12, 52]], "sil");
  for (let z = 4; z < 51; z += 8)
    line([[-12, -12, z], [-8, -12, z + 4], [-12, -12, z + 8]], "");
  line([[-10, 22, 52], [-10, -12, 65], [-10, -29, 52]], "sil");
  line([[-12, -12, 52], [-10, -12, 65], [-8, -12, 52]], "sil");
  box(-12, -30, 4, 57, 49, 3);
  for (let y = -29; y < 25; y += 6)
    line([[-8, y, 49], [-8, y + 3, 52], [-8, y + 6, 49]]);
  box(-14, -29, 8, 8, 44, 5);
  box(-8, -13, 5, 7, 43, 6);

  // The carriage travels along the jib. Only the cables change length.
  const trolley = mk("g", { "data-trolley": "" }, group);
  box(-11.5, 14.5, 3, 5, 47, 2, .6, trolley);
  const [hookX, hookY] = P(-10, 17, 35);
  const cables = [16, 18].map(y => {
    const [x1, y1] = P(-10, y, 47);
    return mk("line", { x1, y1, x2: hookX, y2: hookY, class: "nf" }, trolley);
  });
  const sling = mk("g", { "data-sling": "" }, trolley);
  line([[-10, 12, 30], [-10, 17, 35], [-10, 22, 30]], "sil", sling);
  const load = box(-13, 10, 6, 14, 26, 4, 1.4, sling);
  load.classList.add("hi");
  const [endX, endY] = P(-10, 3, 35);
  const liftDistance = hookY - P(-10, 17, 43)[1];
  let trolleyPosition = 0, slingOffset = 0;
  function moveCrane(seconds) {
    // Reverse the same trip after a short hold at each end.
    const leg = 7.5 - Math.abs(seconds % 15 - 7.5);
    const across = travel(leg, 2.1, 5.4);
    const lift = travel(leg, .2, 2.35) - travel(leg, 5.15, 7.3);
    const dy = r2(-lift * liftDistance);
    if (across !== trolleyPosition) {
      trolleyPosition = across;
      trolley.setAttribute("transform", `translate(${r2((endX - hookX) * across)} ${r2((endY - hookY) * across)})`);
    }
    if (dy !== slingOffset) {
      slingOffset = dy;
      sling.setAttribute("transform", `translate(0 ${dy})`);
      for (const cable of cables) cable.setAttribute("y2", String(hookY + dy));
    }
  }

  for (let z = 0; z <= 18; z += 9) {
    if (z)
      for (const x of [-1, 17])
        for (const y of [-16, 0, 16])
          line([[x, y, z - 8], [x, y, z]], "sil");
    box(-4, -19, 24, 38, z, 1.7);
  }
  for (const x of [-1, 17])
    for (const y of [-16, 0, 16])
      line([[x, y, 19], [x, y, 23]]);

  // Architecture
  parcel("drawing-review", 0, 62);
  tree(-18, -13, 14);
  tree(-19, -5);
  box(-16, -17, 35, 35, 0, 1.5);
  glass(-13, -14, 28, 29, 1.5, 10, 5);
  box(-19, -17, 39, 35, 11.5, 2);
  glass(-14, -13, 31, 18, 13.5, 9, 6);
  box(-17, -16, 37, 24, 22.5, 2);
  box(-11, -11, 18, 7, 24.5, 1.2);
  for (let i = 0; i < 3; i++)
    box(16 + i * 2, 3, 3, 13, 0, 1.7 - i * .5, .6);
  tree(-20, 16, 11);
  tree(-13, 22, 8);

  // Manufacturing
  parcel("shortages", 62, 0);
  for (const [x, h] of [[-15, 37], [-4, 33]]) {
    box(x - 3, -19, 6, 6, 0, h, 3);
    box(x - 3.5, -19.5, 7, 7, h - 3, 3, 3.5);
  }
  box(-20, -10, 38, 29, 0, 13);
  for (const x of [-20, -7, 6]) {
    face([[x, -11, 13], [x, 19, 13], [x + 13, 19, 20], [x + 13, -11, 20]]);
    face([[x, 19, 13], [x + 13, 19, 20], [x + 13, 19, 13]], .4);
  }
  face([[19, -11, 13], [19, -11, 20], [19, 19, 20], [19, 19, 13]]);
  for (let y = -8; y < 18; y += 5)
    line([[19, y, 14], [19, y, 19]]);
  for (let x = -16; x < 14; x += 11) {
    box(x, 19, 8, 1, 0, 8, .5);
    for (let z = 2; z <= 6; z += 2)
      line([[x + 1, 20, z], [x + 7, 20, z]]);
  }

  // Dealerships
  parcel("ad-parts", 62, 62);
  glass(-18, -19, 20, 38, 0, 10, 6);
  box(-21, -21, 26, 42, 10, 2);
  box(-17, -16, 10, 8, 12, 2);
  for (const y of [-15, -5, 5, 15]) {
    box(8, y - 3, 13, 6, 1, 2.6, 1.5);
    box(10, y - 2.7, 7, 5.4, 3.6, 2, 1.7);
    for (const x of [11, 18]) {
      const [cx, cy] = P(x, y + 3, 1.4);
      mk("ellipse", { cx, cy, rx: 1, ry: 1.4, class: "sil" }, group);
    }
  }

  // Hairline's shared clock sleeps offscreen. Advance by visible time only,
  // keeping the machinery independent from the six interactive block lifts.
  for (const block of blocks) block.outlines = block.group.querySelectorAll(".sil");
  let seconds = 0, paused = false, lifting = false;
  const clock = register(stage, (dt, now) => {
    const running = !paused && !reducedMotion();
    if (running) {
      seconds += dt;
      farRotor(seconds);
      nearRotor(seconds);
      moveCrane(seconds);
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
    load.classList.toggle("hi", !next || next.app === "cn-change-orders");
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

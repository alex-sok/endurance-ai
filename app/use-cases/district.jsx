"use client";

import { useEffect, useRef } from "react";
import { HL } from "../landing/vendor/hairline-kernel";

// A model city block. Each lot is a separate plate, painted back to front.
const { Cam, fit, proj, facing, rings, prism, fillet, poly, open, seg,
  pointer, tween, tset, tval, tdone, register, disposer } = HL;

function district() {
  const camera = Cam(45, 0.5, 1.53);
  fit(
    camera,
    [[0, 148, 0], [158, 0, 0], [158, 148, -3], [18, 16, 86]],
    200,
    161,
  );
  const P = proj(camera),
    front = facing(camera);
  const layers = [];
  let layer;
  function lot(name, x, y, z, rx, ry) {
    layer = { name, center: P(x, y, z), rx, ry, paths: [] };
    layers.push(layer);
  }
  function path(d, ink, mark = false) {
    layer.paths.push({ d, ink, mark });
  }
  function tile(x, y, z, w, d, h, r = 2, ink = "sil", mark = false) {
    const [a, b] = rings(x, y, x + w, y + d, r, Math.min(w / 4, d / 4, 1));
    const shape = prism(P, front, a, b, z, z + h);
    path(shape.sil, ink, mark);
    if (h > 2) path(shape.crease, "nf lo");
  }
  function face(points, ink = "sil") {
    path(
      poly(
        fillet(
          points.map((p) => P(...p)),
          points.map(() => 0.9),
          3,
        ),
      ),
      ink,
    );
  }
  const line = (ink, ...points) => path(open(points.map((p) => P(...p))), "nf " + ink);
  function glazing(x, y, z, w, d, h, rows, cols) {
    tile(x, y, z, w, d, h, 1.6);
    let mullions = "",
      floors = "";
    for (let i = 1; i < cols; i++) {
      const u = x + (w * i) / cols,
        v = y + (d * i) / cols;
      mullions += seg(P(u, y + d, z + 1), P(u, y + d, z + h - 1)) + seg(P(x + w, v, z + 1), P(x + w, v, z + h - 1));
    }
    for (let i = 1; i < rows; i++) {
      const a = z + (h * i) / rows;
      floors += open([P(x + 1, y + d, a), P(x + w, y + d, a), P(x + w, y + 1, a)]);
    }
    path(floors, "nf lo");
    path(mullions, "nf");
  }
  function tree(x, y, h) {
    tile(x - 5, y - 5, 1, 10, 10, 1, 4, "lo");
    line("", [x, y, 2], [x, y, 8]);
    const [u, v] = P(x, y, 6 + h / 2),
      r = 6.6,
      b = h / 2 + 4;
    path(`M${u} ${v - b}a${r} ${b} 0 1 0 0 ${b * 2}a${r} ${b} 0 1 0 0 ${-b * 2}Z`, "");
    line("lo", [x, y, 5], [x, y, 8], [x + 2, y, 11]);
  }

  lot("", 0, 0, 0, 0, 0);
  tile(0, 0, -4, 158, 148, 4, 8, "");
  for (const [start, end] of [[4, 62], [86, 144]]) {
    line("dash", [75, start, 0], [75, end, 0]);
    line("dash", [start, 73, 0], [end, 73, 0]);
  }
  for (let i = 0; i < 5; i++) {
    const t = 68 + i * 2.5;
    line("lo", [64, t, 0], [67, t, 0]);
    line("lo", [t, 82, 0], [t, 85, 0]);
  }

  lot("office", 38, 37, 41, 48, 78);
  tile(5, 5, 0, 63, 61, 2, 4, "");
  glazing(14, 13, 2, 45, 43, 12, 2, 6);
  tile(11, 10, 14, 51, 49, 2);
  glazing(19, 17, 16, 35, 33, 56, 7, 6);
  tile(17, 15, 72, 39, 37, 2, 2, "sil", true);
  tile(22, 20, 74, 16, 14, 5, 1.6, "");
  for (let i = 0; i < 3; i++) line("lo", [25 + i * 4, 22, 79], [25 + i * 4, 32, 79]);
  tile(42, 22, 74, 7, 8, 2, 1, "");
  for (let i = 0; i < 3; i++) tile(29, 56 + i * 2, 2, 16, 2, 3 - i, 0.7, "");
  tree(62, 60, 9);

  lot("site", 126, 30, 34, 50, 60);
  tile(82, 5, 0, 71, 61, 2, 4, "");
  tile(87, 27, 2, 16, 16, 5);
  for (const x of [91, 99]) line("", [x, 39, 7], [x, 39, 75]);
  line("", [99, 31, 7], [99, 31, 75]);
  for (let z = 7; z < 74; z += 9.5) {
    line("lo", [91, 39, z], [99, 39, z + 9.5], [99, 31, z]);
    line("lo", [91, 39, z + 9.5], [99, 39, z], [99, 31, z + 9.5]);
  }
  for (const z of [2, 17, 32]) {
    for (const y of [13, 38]) for (const x of [118, 131, 145]) tile(x, y, z, 2.7, 2.7, 13, 1, "");
    tile(115, 10, z + 13, 35, 33, 2, 1.7);
  }
  tile(88, 29, 74, 14, 12, 5, 1.3);
  tile(80, 29, 72, 8, 12, 7, 1.2, "");
  tile(78, 32, 79, 85, 6, 3, 1.4, "sil", true);
  line("", [81, 35, 82], [95, 35, 98], [153, 35, 82]);
  line("", [96, 35, 82], [95, 35, 98], [107, 35, 82]);
  line("", [139, 35, 79], [139, 35, 64], [129, 35, 58]);
  line("", [139, 35, 64], [149, 35, 58]);
  tile(125, 33, 56, 28, 4, 3, 1);
  for (const y of [52, 57]) tile(89, y, 2, 18, 4, 4, 1, "");

  lot("workshop", 37, 112, 19, 55, 49);
  tile(5, 80, 0, 63, 63, 2, 4, "");
  for (const [x, h] of [[15, 39], [26, 32]]) {
    tile(x - 3, 86, 2, 6, 6, h, 3);
    tile(x - 4, 85, h, 8, 8, 3, 4);
  }
  tile(11, 96, 2, 51, 36, 19);
  for (let i = 0; i < 3; i++) {
    const x = 11 + 17 * i;
    face([[x, 96, 30], [x + 17, 96, 21], [x + 17, 132, 21], [x, 132, 30]]);
    face([[x, 132, 21], [x, 132, 30], [x + 17, 132, 21]], "");
    tile(x - 1, 95, 30, 2, 38, 1, 0.7, "sil", i === 1);
    face([[x + 3, 132, 2], [x + 3, 132, 15], [x + 14, 132, 15], [x + 14, 132, 2]], "");
    for (let z = 5; z < 15; z += 3) line("lo", [x + 4, 132, z], [x + 13, 132, z]);
  }
  for (let y = 99; y < 129; y += 7) {
    face([[62, y, 10], [62, y, 16], [62, y + 5, 16], [62, y + 5, 10]], "");
  }
  tile(9, 131, 15, 55, 5, 1, 1);

  lot("", 0, 0, 0, 0, 0);
  tile(82, 80, 0, 71, 63, 1, 4, "");
  tile(88, 87, 1, 56, 43, 1, 3, "lo");
  for (const [x, y, h] of [[97, 95, 13], [110, 95, 9], [136, 103, 11], [136, 116, 7]])
    tree(x, y, h);
  for (const y of [110, 122]) tile(98, y, 2, 19, 3, 3, 1, "");
  for (let i = 0; i < 3; i++) tile(111, 131 + i * 2, 1, 20, 2, 3 - i, 0.8, "lo");
  return layers;
}

function engage(stage, pieces) {
  const bag = disposer();
  let active = -1;
  const loop = register(stage, (_dt, now) => {
    let moving = false;
    for (const item of pieces) {
      const rise = tval(item.shift, now);
      if (item.height !== rise) {
        item.group.setAttribute("transform", `translate(0,${-rise})`);
        item.height = rise;
      }
      if (!tdone(item.shift, now)) moving = true;
    }
    return moving;
  });
  bag.add(loop.unregister);
  // Paint in depth order, stagger in street order from left to right.
  const position = { workshop: 0, office: 1, site: 2 };
  function choose(next) {
    if (next === active) return;
    const now = performance.now();
    const from = next < 0 ? active : next;
    active = next;
    pieces.forEach((item, i) => {
      const d = Math.abs(position[item.name] - position[pieces[from].name]);
      const height = next < 0 ? 0 : 6 * [1, 0.13, 0.04][d];
      tset(item.shift, height, now, d * 42);
      item.roof.classList.toggle("hi", i === (active < 0 ? 0 : active));
    });
    loop.wake();
  }
  bag.add(
    pointer(stage, {
      move: ([x, y]) => {
        // The crane jib extends far above the footprint of its own lot.
        let best = 1;
        let pick = -1;
        if (x > 235 && x < 339 && y > 56 && y < 127 && y < 0.5 * (x - 235) + 110) pick = 1;
        pieces.forEach(({ center, rx, ry }, i) => {
          const d = ((x - center[0]) / rx) ** 2 + ((y - center[1]) / ry) ** 2;
          if (d < best) {
            best = d;
            pick = i;
          }
        });
        choose(pick);
      },
      leave: () => choose(-1),
    }),
  );
  return bag.dispose;
}

// Render the resting figure with the page. Only the three movable lots
// need a pointer binding, and none of them hold navigation or hidden text.
const layers = district();

export function District({ className }) {
  const stage = useRef(null);
  useEffect(() => {
    const node = stage.current;
    const motion = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    let release;
    function sync() {
      release?.();
      const pieces = layers.flatMap((layer) => {
        if (!layer.name) return [];
        const group = node.querySelector(`[data-lot="${layer.name}"]`);
        const roof = group.querySelector("[data-roof]");
        group.removeAttribute("transform");
        roof.classList.toggle("hi", layer.name === "office");
        return [{ ...layer, group, roof, shift: tween(0), height: 0 }];
      });
      release = motion.matches ? engage(node, pieces) : undefined;
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      release?.();
    };
  }, []);

  return (
    <figure ref={stage} className={className} aria-hidden="true">
      <svg viewBox="0 0 400 320" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {layers.map(({ name, paths }, i) => (
          <g key={i} data-lot={name || undefined}>
            {paths.map(({ d, ink, mark }, j) => (
              <path key={j} d={d} data-roof={mark || undefined} className={mark && name === "office" ? ink + " hi" : ink} />
            ))}
          </g>
        ))}
      </svg>
    </figure>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { HL } from "../landing/vendor/hairline-kernel";

// A model city block. Each lot is a separate plate, painted back to front.
const { Cam, fit, proj, facing, rings, prism, fillet, poly, open, pointer, tween, tset, tval, tdone, register, disposer } =
  HL;

function district() {
  const camera = Cam(45, 0.5, 1.54);
  fit(
    camera,
    [
      [0, 148, 0],
      [158, 0, 0],
      [158, 148, -3],
      [31, 28, 106],
    ],
    200,
    162,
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
    const last = layer.paths.at(-1);
    if (ink.startsWith("nf") && last?.ink === ink) last.d += d;
    else layer.paths.push({ d, ink, mark });
  }
  function tile(x, y, z, w, d, h, r = 2, ink = "sil", mark = false) {
    const [a, b] = rings(x, y, x + w, y + d, r, Math.min(w / 4, d / 4, 1));
    const shape = prism(P, front, a, b, z, z + h);
    path(shape.sil, ink, mark);
    if (h > 2) path(shape.crease, "nf lo");
  }
  const line = (ink, ...points) => path(open(points.map((p) => P(...p))), "nf " + ink);
  function face(points, ink = "sil") {
    const corners = points.map((point) => P(...point));
    path(
      poly(
        fillet(
          corners,
          corners.map(() => 0.8),
          3,
        ),
      ),
      ink,
    );
  }
  function glass(x, y, z, w, d, h, rows, cols) {
    tile(x, y, z, w, d, h, 1.3);
    for (let i = 1; i < rows; i++) {
      const t = z + (i * h) / rows;
      line("lo", [x + 1, y + d, t], [x + w, y + d, t], [x + w, y + 1, t]);
      line("", [x + w, y + d - 1, t + 1], [x + w, y + 1, t + 1]);
    }
    for (let i = 1; i < cols; i++) {
      const u = x + (w * i) / cols,
        v = y + (d * i) / cols;
      line("lo", [x + w, v, z + 1], [x + w, v, z + h - 1]);
      line("", [u + 1.2, y + d, z + 1], [u + 1.2, y + d, z + h - 1]);
      line("sil", [u, y + d, z + 1], [u, y + d, z + h - 1]);
    }
  }
  function pine(x, y, h) {
    const width = h * 0.22;
    line("", [x, y, 2], [x, y, 6]);
    for (const [z, r] of [[0.18, width], [0.4, width * 0.77], [0.62, width * 0.54]]) {
      const tip = [x, y, 2 + (z + 0.43) * h],
        b = 2 + z * h;
      face([tip, [x - r, y + r, b], [x + r, y + r, b - 1], [x + r, y - r, b]], "sil");
      line("lo", tip, [x + 0.72 * r, y + r, b]);
    }
  }

  // Fixed streets stay below all three movable lots.
  lot("", 0, 0, 0, 0, 0);
  tile(0, 0, -4, 158, 148, 4, 8, "");
  for (const [start, end] of [[4, 61], [87, 144]]) {
    line("dash", [75, start, 0], [75, end, 0]);
    line("dash", [start, 73, 0], [end, 73, 0]);
  }
  for (let i = 68; i <= 79; i += 2.5) {
    line("", [63, i, 0], [67, i, 0]);
    line("", [i, 82, 0], [i, 86, 0]);
    line("", [83, i, 0], [87, i, 0]);
    line("", [i, 60, 0], [i, 64, 0]);
  }

  // Vertical fins on the left face, horizontal ribbons on the return.
  lot("office", 38, 37, 43, 48, 80);
  tile(5, 5, 0, 63, 61, 2, 4, "");
  glass(12, 12, 2, 46, 43, 12, 2, 7);
  tile(10, 10, 14, 50, 47, 2, 1.5);
  glass(13, 15, 16, 39, 36, 47, 7, 8);
  tile(12, 14, 63, 41, 38, 2, 1.5);
  glass(15, 17, 65, 31, 28, 17, 3, 6);
  tile(14, 16, 82, 33, 30, 2, 1.6, "sil", true);
  tile(20, 21, 84, 16, 13, 5, 1, "");
  for (let x = 22; x < 36; x += 3) line("lo", [x, 23, 89], [x, 32, 89]);
  line("", [31, 25, 89], [31, 25, 100]);
  line("lo", [28, 25, 89], [31, 25, 94], [34, 25, 89]);
  tile(26, 54, 9, 19, 7, 1, 1);
  for (let i = 0; i < 3; i++) tile(28, 55 + i * 2, 2, 15, 2, 3 - i, 0.6, "");
  for (const x of [16, 54]) pine(x, 61, 10);

  // The crane and its suspended load travel with the building site.
  lot("site", 126, 30, 34, 50, 60);
  tile(82, 5, 0, 71, 61, 2, 4, "");
  tile(88, 25, 2, 16, 16, 5);
  for (const [x, y] of [[92, 37], [100, 37], [100, 29]])
    line("", [x, y, 7], [x, y, 76]);
  for (let z = 7; z < 75; z += 10) {
    line("", [92, 37, z], [100, 37, z + 10], [100, 29, z]);
    line("lo", [92, 37, z + 10], [100, 37, z], [100, 29, z + 10]);
  }
  for (const z of [2, 15, 28]) {
    tile(117, 13, z, 14, 14, 12, 1, "");
    for (const x of [117, 131, 145])
      for (const y of [13, 39]) {
        if (y === 13 && x < 145) continue;
        tile(x, y, z, 2.5, 2.5, 11, 1, "");
      }
    tile(114, 10, z + 11, 36, 34, 2, 1.2);
  }
  for (const x of [121, 132, 143]) line("lo", [x, 13, 41], [x, 37, 41]);
  for (const x of [117, 131, 145]) for (const y of [13, 39]) line("", [x, y, 41], [x, y, 47]);
  for (const y of [52, 56, 60]) tile(90, y, 2, 22, 3, 3, 0.7, "");
  tile(93, 54, 5, 22, 3, 3, 0.7, "");
  tile(91, 28, 76, 13, 11, 5, 1);
  tile(82, 27, 73, 9, 12, 8, 1, "");
  tile(101, 33, 73, 7, 8, 7, 1);
  line("", [102, 41, 75], [107, 41, 75], [108, 34, 75]);
  tile(80, 30, 81, 85, 6, 1.3, 0.5, "sil", true);
  for (let x = 81; x < 164; x += 7) line("", [x, 36, 82], [x + 3.5, 36, 87], [x + 7, 36, 82]);
  line("sil", [81, 36, 82], [81, 36, 87], [165, 36, 87], [165, 36, 82]);
  line("", [83, 36, 87], [96, 33, 102], [155, 36, 87]);
  line("", [92, 36, 87], [96, 33, 102], [104, 36, 87]);
  for (const x of [138, 141]) line("", [x, 36, 81], [139.5, 36, 69]);
  line("sil", [128, 36, 62], [139.5, 36, 69], [151, 36, 62]);
  tile(125, 34, 59, 29, 4, 3, 1);
  line("lo", [127, 38, 60], [152, 38, 60]);

  // Each sawtooth bay has its own skylight and shutter.
  lot("workshop", 37, 112, 19, 55, 49);
  tile(5, 80, 0, 63, 63, 2, 4, "");
  for (const [x, h] of [[14, 46], [26, 39]]) {
    tile(x - 3, 85, 2, 6, 6, h, 3);
    tile(x - 3.5, 84.5, h, 7, 7, 2, 3.5, "sil");
    for (const z of [h - 6, h - 4.5]) path("M" + P(x - 2, 90, z) + "a4.36 2.18 0 0 0 8.72 0", "nf");
    tile(x - 2, 86, h + 2, 4, 4, 0.3, 2, "lo");
  }
  tile(11, 96, 2, 51, 36, 19);
  for (let i = 0; i < 3; i++) {
    const x = 11 + 17 * i;
    face([[x, 96, 31], [x + 17, 96, 21], [x + 17, 132, 21], [x, 132, 31]]);
    for (let j = 4; j < 36; j += 4) line("lo", [x + 1, 96 + j, 30.4], [x + 16, 96 + j, 21.6]);
    face([[x + 3, 101, 29.3], [x + 8, 101, 26.3], [x + 8, 126, 26.3], [x + 3, 126, 29.3]], "");
    for (let y = 106; y < 126; y += 5) line("lo", [x + 3, y, 29.3], [x + 8, y, 26.3]);
    face([[x, 132, 21], [x, 132, 31], [x + 17, 132, 21]], "");
    tile(x - 1, 95, 31, 2, 38, 1, 0.7, "sil", i === 1);
    face([[x + 3, 132, 2], [x + 3, 132, 15], [x + 14, 132, 15], [x + 14, 132, 2]], "");
    for (let z = 4; z < 15; z += 2) line("lo", [x + 4, 132, z], [x + 13, 132, z]);
  }
  face([[62, 99, 9], [62, 99, 16], [62, 129, 16], [62, 129, 9]], "");
  for (let y = 102; y < 129; y += 3) line("lo", [62, y, 9], [62, y, 16]);
  tile(9, 131, 15, 55, 5, 1, 1);

  // Foreground plaza and the tiers of the fountain.
  lot("", 0, 0, 0, 0, 0);
  tile(82, 80, 0, 71, 63, 1, 4, "");
  tile(88, 86, 1, 59, 51, 1, 7, "lo");
  for (const [x, y, h] of [[95, 98, 20], [108, 93, 15], [131, 94, 23], [143, 96, 15]])
    pine(x, y, h);
  for (const [r, z, h] of [[14, 2, 1], [12, 3, 2], [10, 5, 0.1], [2, 5, 6], [6, 11, 1], [1, 12, 4], [3, 16, 1]])
    tile(118 - r, 111 - r, z, 2 * r, 2 * r, h, r, h < 1 ? "lo" : "sil");
  for (const side of [-1, 1]) {
    const a = P(118 + 4 * side, 111 - 4 * side, 11),
      b = P(118 + 7 * side, 111 - 7 * side, 5);
    path("M" + a + "Q" + [b[0], a[1]] + " " + b, "nf");
  }
  for (const x of [96, 132]) {
    for (const dx of [1, 10]) line("", [x + dx, 122, 2], [x + dx, 122, 5]);
    tile(x, 120, 5, 12, 3, 1, 0.6, "");
    tile(x, 123, 5, 12, 1, 4, 0.4, "");
  }
  for (let y = 129; y <= 138; y += 3) line("lo", [110, y, 2], [126, y, 2]);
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
        if (x > 235 && x < 341 && y > 50 && y < 127 && y < 0.5 * (x - 235) + 110) pick = 1;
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

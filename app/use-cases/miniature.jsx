"use client";

import { useEffect, useRef } from "react";
import { HL } from "../landing/vendor/hairline-kernel";
import styles from "./miniature.module.css";

const { proj, facing, rings, prism, fillet, poly, open, pointer, tween, tset, tval, tdone, register, disposer } = HL;

// Both the city block and its individual businesses are drawn back to front.
// Moving objects keep their original footprints for pointer picking.
export function createScene(camera) {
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
    for (const [z, r] of [
      [0.18, width],
      [0.4, width * 0.77],
      [0.62, width * 0.54],
    ]) {
      const tip = [x, y, 2 + (z + 0.43) * h],
        b = 2 + z * h;
      face([tip, [x - r, y + r, b], [x + r, y + r, b - 1], [x + r, y - r, b]], "sil");
      line("lo", tip, [x + 0.72 * r, y + r, b]);
    }
  }

  return { P, layers, lot, path, tile, line, face, glass, pine };
}

function engage(stage, pieces, model) {
  const {
    direction: [dx, dy],
    falloff,
    rest,
    slope = 0,
    pickOutside,
  } = model;
  const bag = disposer();
  let active = -1;
  const loop = register(stage, (_dt, now) => {
    let moving = false;
    for (const item of pieces) {
      const progress = tval(item.shift, now);
      if (item.progress !== progress) {
        item.group.setAttribute("transform", `translate(${dx * progress},${dy * progress})`);
        item.progress = progress;
      }
      if (!tdone(item.shift, now)) moving = true;
    }
    return moving;
  });
  bag.add(loop.unregister);
  function choose(next) {
    if (next === active) return;
    const now = performance.now();
    const from = next < 0 ? active : next;
    active = next;
    pieces.forEach((item, i) => {
      const d = Math.abs(item.index - pieces[from].index);
      const target = next < 0 ? 0 : (falloff[d] ?? 0);
      tset(item.shift, target, now, d * 42);
      item.mark.classList.toggle("hi", active < 0 ? item.name === rest : i === active);
    });
    loop.wake();
  }
  bag.add(
    pointer(stage, {
      move: ([x, y]) => {
        let best = 1;
        let pick = pickOutside?.(x, y) ?? -1;
        pieces.forEach(({ center, rx, ry }, i) => {
          const offset = x - center[0];
          const d = (offset / rx) ** 2 + ((y - center[1] - slope * offset) / ry) ** 2;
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

// The resting illustration is in the HTML, including on touch-only devices.
export function Miniature({ className, model }) {
  const { layers, rest, order } = model;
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
        const mark = group.querySelector("[data-mark]");
        group.removeAttribute("transform");
        mark.classList.toggle("hi", layer.name === rest);
        return [{ ...layer, index: order.indexOf(layer.name), group, mark, shift: tween(0), progress: 0 }];
      });
      release = motion.matches ? engage(node, pieces, model) : undefined;
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      release?.();
    };
  }, [model, layers, rest, order]);

  return (
    <figure ref={stage} className={`${styles.miniature} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 320" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {layers.map(({ name, paths }, i) => (
          <g key={i} data-lot={name || undefined}>
            {paths.map(({ d, ink, mark }, j) => (
              <path key={j} d={d} data-mark={mark || undefined} className={mark && name === rest ? ink + " hi" : ink} />
            ))}
          </g>
        ))}
      </svg>
    </figure>
  );
}

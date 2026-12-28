"use client";

import { useEffect, useRef } from "react";
import { HL } from "../landing/vendor/hairline-kernel";
import styles from "./miniature.module.css";

export { createScene } from "./miniature-geometry";

const { pointer, tween, tset, tval, tdone, register, disposer } = HL;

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

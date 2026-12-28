import { HL } from "../../landing/vendor/hairline-kernel.js";
import { createScene } from "../../use-cases/miniature-geometry.js";
import { manufacturing } from "./manufacturing.js";
import { construction } from "./construction.js";
import { energy } from "./energy.js";
import { library } from "./architecture-firms.js";
import { property } from "./real-estate.js";
import { courthouse } from "./legal-services.js";
import { plant } from "./facilities.js";
import { dealership } from "./auto-dealerships.js";
import { green } from "./golf-courses.js";
import { restaurant } from "./hospitality.js";
import { ledger } from "./wealth-management.js";

// The camera frames the highest point of each model and the three visible
// corners of the ground plate. The order follows the pointer from left to right.
const settings = {
  manufacturing: {
    draw: manufacturing,
    top: [108, 35, 98],
    order: ["feed", "grip", "outfeed"],
    rest: "grip",
    forward: true,
  },
  construction: {
    // The far end of the jib extends beyond the mast's footprint in the fixed viewBox.
    pickOutside: (x, y) => (x > 94 && x < 296 && Math.abs(y - (x * 0.258 + 13)) < 15 ? 1 : -1),
    draw: construction,
    top: [30, 73, 139],
    order: ["crane", "steel", "deck"],
    rest: "crane",
    scale: 1.42,
  },
  energy: { draw: energy, top: [39, 79, 131], order: ["west", "solar", "east"], rest: "west", scale: 1.49 },
  "architecture-firms": { draw: library, top: [24, 11, 69], order: ["entrance", "stacks", "gallery"], rest: "stacks" },
  "real-estate": { draw: property, top: [24, 20, 104], order: ["west", "shops", "east"], rest: "west" },
  "legal-services": { draw: courthouse, top: [86, 8, 87], order: ["left", "court", "right"], rest: "court" },
  facilities: { draw: plant, top: [16, 14, 58], order: ["access", "air", "chiller"], rest: "air" },
  "auto-dealerships": {
    draw: dealership,
    top: [6, 6, 43],
    order: ["service", "ready", "new"],
    rest: "ready",
    forward: true,
  },
  "golf-courses": { draw: green, top: [47, 9, 51], order: ["pin", "cart", "clubhouse"], rest: "pin" },
  hospitality: { draw: restaurant, top: [18, 13, 54], order: ["terrace", "dining", "patio"], rest: "dining" },
  "wealth-management": { draw: ledger, top: [7, 14, 4], order: ["reserve", "savings", "income"], rest: "savings" },
};

export function industryModel(slug) {
  const { draw, top, order, rest, scale = 1.57, forward, pickOutside } = settings[slug];
  const camera = HL.Cam(45, 0.5, scale);
  HL.fit(camera, [[0, 140, 0], [172, 0, 0], [172, 140, -4], top], 200, 160);
  const scene = createScene(camera);
  scene.lot("", 0, 0, 0, 0, 0);
  scene.tile(0, 0, -4, 172, 140, 4, 8, "");
  draw({ ...scene, ...details(scene, camera) });
  return {
    layers: scene.layers,
    order,
    rest,
    pickOutside,
    base: scene.P(172, 140, -4)[1],
    direction: forward ? [7, 3.5] : [0, -6],
    slope: forward ? 0.5 : 0,
    falloff: [1, 0.2, 0.06],
  };
}

// Small objects are drawn on the same ground plane as the larger structures.
function details(scene, camera) {
  const { P, tile, line, path, face } = scene;
  function drum(x, y, z, r, h, ink = "sil", mark = false) {
    tile(x - r, y - r, z, r * 2, r * 2, h, r, ink, mark);
  }
  function wheel(x, y, z, r, ink = "sil") {
    const [u, v] = P(x, y, z),
      a = camera.S * r,
      b = a * Math.sqrt(3 / 8),
      h = a * Math.sqrt(3 / 4);
    const arc = "a" + a + " " + b + " 63.435 0 0 ";
    path("M" + u + " " + (v - h) + arc + "0 " + 2 * h + arc + "0 " + -2 * h + "Z", ink);
  }
  function stairs(x, y, z, w, n) {
    for (let i = 0; i < n; i++) tile(x - i, y + 3 * i, z, w + i * 2, 3, (n - i) * 1.6, 0.5, "");
  }
  function bench(x, y, z = 2) {
    for (const u of [x + 2, x + 17]) line("", [u, y, z], [u, y, z + 3]);
    tile(x, y - 3, z + 3, 19, 5, 1, 0.5, "");
    tile(x, y + 1, z + 4, 19, 1, 4, 0.4, "");
  }
  function fan(x, y, z, r) {
    drum(x, y, z, r, 2);
    drum(x, y, z + 2, r - 2, 0.1, "");
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line("lo", [x, y, z + 2], [x + (r - 2) * Math.cos(a), y + (r - 2) * Math.sin(a), z + 2]);
    }
    drum(x, y, z + 2, r * 0.3, 0.1, "");
  }
  function gable(x, y, z, w, d, h, mark = false) {
    const ridge = x + w / 2;
    face([
      [x, y, z],
      [ridge, y, z + h],
      [ridge, y + d, z + h],
      [x, y + d, z],
    ]);
    face(
      [
        [ridge, y, z + h],
        [x + w, y, z],
        [x + w, y + d, z],
        [ridge, y + d, z + h],
      ],
      "sil",
      mark,
    );
    for (let v = y + 4; v < y + d; v += 5) line("lo", [ridge, v, z + h], [x + w, v, z]);
    face([
      [x, y + d, z],
      [ridge, y + d, z + h],
      [x + w, y + d, z],
    ]);
    line("", [x + 5, y + d, z + 1], [ridge, y + d, z + h - 3], [x + w - 5, y + d, z + 1]);
  }
  return { drum, wheel, stairs, bench, fan, gable };
}

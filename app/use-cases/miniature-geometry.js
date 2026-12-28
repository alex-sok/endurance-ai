import { HL } from "../landing/vendor/hairline-kernel.js";

const { proj, facing, rings, prism, fillet, poly, open } = HL;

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
  function face(points, ink = "sil", mark = false) {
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
      mark,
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

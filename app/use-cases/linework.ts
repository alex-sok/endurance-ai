import { HL } from "../landing/vendor/hairline-kernel.js";

// Compose the small illustrations at build time. They share the hero's 2:1
// projection, but the twelve links only need the geometry at rest.
type Point = [number, number, number];
type Ink = "edge" | "rim" | "detail" | "seam" | "bright";
type Stroke = { d: string; ink: Ink };
const camera = HL.Cam(45, 0.5, Math.SQRT2);
const project = HL.proj(camera);
const front = HL.facing(camera);
const round = (value: number) => Math.round(value * 10) / 10;

export function sketch() {
  const paths: Stroke[] = [];
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  function point(...xyz: Point) {
    const [x, y] = project(...xyz);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    return [round(x), round(y)];
  }
  function path(d: string, ink: Ink) {
    const last = paths.at(-1);
    // Adjacent pen strokes can share one path. Solids must keep their paint order.
    if (last?.ink === ink && (ink === "detail" || ink === "seam")) last.d += d;
    else paths.push({ d, ink });
  }
  function line(...points: Point[]) {
    path(HL.open(points.map((p) => point(...p))), "detail");
  }
  function seam(...points: Point[]) {
    path(HL.open(points.map((p) => point(...p))), "seam");
  }
  function face(points: Point[], ink: Ink = "edge", radius = 1.5) {
    const corners = points.map((p) => point(...p));
    const outline = HL.fillet(corners, corners.map(() => radius), 2);
    path(HL.poly(outline.map((p: number[]) => p.map(round))), ink);
  }
  function box(x: number, y: number, z: number, w: number, d: number, h: number, ink: Ink = "edge", r = 2) {
    const inset = Math.min(1.2, w / 4, d / 4);
    const [outer, inner] = HL.rings(x, y, x + w, y + d, r, inset);
    const shape = HL.prism(point, front, outer, inner, z, z + h);
    path(shape.sil, ink);
    if (h > 2) path(shape.crease, "seam");
  }
  // The ground plane projects a circle to a 2:1 ellipse.
  function ellipse(x: number, y: number, z: number, r: number, ink: Ink = "edge") {
    const [u, v] = point(x, y, z);
    const a = round(r * Math.SQRT2),
      b = round(a / 2);
    left = Math.min(left, u - a);
    right = Math.max(right, u + a);
    top = Math.min(top, v - b);
    bottom = Math.max(bottom, v + b);
    path(`M${round(u - a)} ${v}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`, ink);
  }
  function wheel(x: number, y: number, z: number, r: number, ink: Ink = "edge") {
    const [u, v] = point(x, y, z);
    // Project a round wheel in the vertical XZ plane.
    const arc = `a${round(r * Math.SQRT2)} ${round(r * Math.sqrt(0.75))} 63.435 0 0`;
    const h = round(r * Math.sqrt(1.5));
    left = Math.min(left, u - r);
    right = Math.max(right, u + r);
    bottom = Math.max(bottom, v + Math.sqrt(1.75) * r);
    top = Math.min(top, v - Math.sqrt(1.75) * r);
    path(`M${u} ${round(v - h)}${arc} 0 ${round(2 * h)}${arc} 0 ${round(-2 * h)}Z`, ink);
  }
  function finish() {
    const bounds = [left - 2, top - 2, right - left + 4, bottom - top + 4];
    return { viewBox: bounds.map(round).join(" "), paths };
  }
  return { line, seam, face, box, ellipse, wheel, finish };
}

export type Pen = ReturnType<typeof sketch>;

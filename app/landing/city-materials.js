import { HL } from "./vendor/hairline-kernel";

const { mk, open, poly } = HL;

// Stops are percentages of reflected light between the page and the site's
// light metal tone. The container follows the public accent.
export const steel = light => `color-mix(in srgb, var(--pm-soft) ${light}%, var(--page))`;
const paintedSteel = light => `color-mix(in srgb, var(--site-accent) ${light}%, var(--page))`;
const paint = value => typeof value === "number" ? steel(value) : value;

export function cityMaterials(svg) {
  const defs = mk("defs", {}, svg);
  function finish(name, stops, x2 = 1, y2 = 0, tint = steel) {
    const id = "city-" + name;
    const gradient = mk("linearGradient", { id, x1: 0, y1: 0, x2, y2 }, defs);
    for (const [offset, value] of stops)
      mk("stop", { offset, "stop-color": tint(value) }, gradient);
    return `url(#${id})`;
  }

  // One raking light from the left. The roof, lit wall and return of each
  // solid have different finishes, with the darkest values at street level.
  const roof = finish("zinc", [[0,57], [.24,39], [.64,23], [1,13]], .9, .36);
  const wall = finish("wall", [[0,36], [.14,24], [.8,12], [1,4]], .36, 1);
  const shade = finish("return", [[0,10], [.58,4], [1,0]], .85, .52);
  const trim = finish("trim", [[0,83], [.34,52], [.68,24], [1,13]]);
  const glass = finish("glass", [[0,49], [.23,24], [.34,27], [.35,12], [.57,18], [.58,6], [1,1]], .68, .75);
  const darkGlass = finish("tinted", [[0,19], [.18,7], [.58,0], [.82,11], [1,2]], .8, .36);
  const deck = finish("concrete", [[0,42], [.42,26], [1,10]], .75, .58);
  const pavement = finish("paving", [[0,22], [.4,13], [.74,8], [1,4]], .86, .42);
  const tube = finish("tube", [[0,17], [.16,58], [.32,39], [.69,8], [.88,2], [1,13]]);
  const blade = finish("blade", [[0,96], [.4,74], [1,32]], .22, .93);
  const cargo = finish("cargo", [[0,100], [.3,86], [.8,54], [1,40]], .87, .36, paintedSteel);
  const doors = finish("doors", [[0,100], [.5,84], [1,53]], .25, 1, paintedSteel);

  // Materials list the upward, left and right facing planes in that order.
  return {
    metal: [roof, wall, shade],
    concrete: [deck, wall, shade],
    windows: [deck, glass, darkGlass],
    slab: [roof, trim, wall],
    curb: [pavement, 6, 2],
    container: [paintedSteel(98), doors, cargo],
    trim, tube, blade, glass, darkGlass, roof, deck, pavement,
  };
}

// Use Hairline's projection for every surface, seam and shadow. Batch repeated
// parts such as mullions into a single SVG path per stroke.
export function brush(parent, project) {
  const screen = point => project(...point);
  function face(points, fill, stroke = "none", width = .22) {
    return mk("path", { d: poly(points.map(screen)), fill: paint(fill), stroke: paint(stroke), "stroke-width": width }, parent);
  }
  function lines(paths, stroke, width = .25, highlight = false) {
    const d = paths.map(points => open(points.map(screen))).join("");
    const path = mk("path", { d, stroke: paint(stroke), "stroke-width": width }, parent);
    if (highlight) path.classList.add("sil");
    return path;
  }
  const line = (points, ...args) => lines([points], ...args);
  function plane(x, y, w, d, z, ...finish) {
    return face([[x,y,z], [x+w,y,z], [x+w,y+d,z], [x,y+d,z]], ...finish);
  }
  function box(x, y, w, d, z, h, [top, left, right], rim = true) {
    const a = x + w, b = y + d, t = z + h;
    // A single base for both walls avoids a transparent antialiasing seam.
    face([[x,b,t], [x,b,z], [a,b,z], [a,y,z], [a,y,t], [x,y,t]], right);
    face([[x,b,t], [x,b,z], [a,b,z], [a,b,t]], left);
    plane(x, y, w, d, t, top);
    if (rim) {
      line([[x,b,z], [x,b,t], [x,y,t], [a,y,t]], 60, .27);
      line([[x,b,t], [a,b,t], [a,y,t]], 74, .35, true);
      line([[a,b,t], [a,b,z]], 32, .26);
    }
  }
  function shadow(x, y, w, d, z = 0, length = 4) {
    const a = x + w, b = y + d;
    face([[x,y,z], [a+length,y-length*.4,z], [a+length,b-length*.4,z],
      [a,b,z], [x,b,z]], "var(--pm-shadow-deep)");
    plane(x-.65, y-.65, w+1.3, d+1.3, z, "var(--pm-shadow)");
  }
  return { line, lines, face, plane, box, shadow };
}

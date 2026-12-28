import type { Sector } from "@/lib/industry-pages";
import { sketch, type Pen, type Point } from "./linework.ts";

type Industry = Sector["slug"] | "freight-brokerage";

// Small details recur across the city block and its individual streets.
export function pine({ line, face, seam }: Pen, x: number, y: number, z: number, h: number) {
  line([x, y, z], [x, y, z + h * 0.3]);
  for (const [level, spread] of [[0.16, 0.21], [0.38, 0.16], [0.59, 0.11]]) {
    const r = spread * h,
      b = z + h * level;
    const tip: Point = [x, y, b + 0.42 * h];
    face([tip, [x - r, y + r, b], [x + r, y + r, b - r * 0.4], [x + r, y - r, b]], "edge", 0.9);
    seam(tip, [x + r, y + r, b - r * 0.4]);
  }
}

function stairs({ box }: Pen, x: number, y: number, z: number, width: number, count = 3) {
  for (let i = 0; i < count; i++) box(x, y + 3 * i, z, width, 3, (count - i) * 1.4, "rim", 0.6);
}

function tires({ wheel }: Pen, x: number, y: number, r: number) {
  wheel(x, y - 3, r, r, "rim");
  wheel(x, y, r, r);
  wheel(x, y, r, r * 0.58, "detail");
  wheel(x, y, r, r * 0.21, "seam");
}

function freight(p: Pen) {
  const { box, line, seam } = p;
  // A short length of divided road under the tractor and trailer.
  box(-11, -12, -2, 142, 66, 2, "rim", 6);
  seam([-6, -6, 0], [126, -6, 0]);
  seam([-6, 48, 0], [126, 48, 0]);
  for (let x = -4; x < 122; x += 23) line([x, 39, 0], [x + 13, 39, 0]);
  tractorTrailer(p);
}

export function tractorTrailer(p: Pen) {
  const { box, line, seam, face } = p;
  box(0, 1, 8, 108, 27, 4, "rim");
  box(0, 0, 12, 73, 29, 31, "bright");
  for (let x = 5; x < 72; x += 5) {
    seam([x, 29, 16], [x, 29, 38]);
    seam([x, 4, 43], [x, 25, 43]);
  }
  for (const z of [15, 39]) line([3, 29, z], [70, 29, z]);
  for (const y of [4, 25]) line([3, y, 43], [70, y, 43]);
  for (const x of [10, 24, 67, 80]) tires(p, x, 30, 6);

  // Sleeper, exhaust stack and swept windshield.
  box(77, 2, 12, 13, 25, 27);
  box(75, 24, 13, 3, 3, 29, "rim", 1.5);
  face([[89, 2, 12], [89, 2, 37], [100, 2, 34], [106, 2, 21], [106, 27, 21], [89, 27, 12]]);
  face([[89, 27, 12], [89, 27, 37], [100, 27, 34], [106, 27, 21], [106, 27, 12]]);
  face([[100, 2, 34], [106, 2, 21], [106, 27, 21], [100, 27, 34]]);
  seam([100, 15, 34], [106, 15, 21]);
  face([[92, 27, 22], [92, 27, 32], [99, 27, 31], [103, 27, 22]], "detail");
  line([92, 27, 19], [95, 27, 19]);
  line([102, 27, 25], [102, 31, 25], [102, 31, 29]);
  box(87, 27, 7, 10, 3, 4, "rim", 1);
  box(105, 3, 9, 11, 23, 12);
  for (const z of [11, 13.5, 16, 18.5]) line([116, 8, z], [116, 21, z]);
  for (const y of [3, 22]) box(113, y, 11, 4, 4, 3, "edge", 1);
  box(113, 0, 6, 5, 29, 3, "rim");
  tires(p, 105, 30, 6);
}

function assemblyLine({ box, line, seam, face, wheel }: Pen) {
  box(-7, -7, -2, 117, 75, 2, "rim", 5);
  for (const x of [6, 80]) for (const y of [30, 55]) box(x, y, 0, 4, 4, 12, "rim");
  box(0, 28, 11, 90, 32, 7, "edge", 3);
  line([2, 59, 18], [88, 59, 18]);
  for (let x = 5; x < 90; x += 6) {
    seam([x, 31, 18], [x, 57, 18]);
    wheel(x, 60, 14.5, 1.3, "detail");
  }
  for (const x of [7, 44]) {
    box(x, 34, 18, 21, 20, 16, "edge", 1);
    line([x + 11, 34, 34], [x + 11, 54, 34], [x + 11, 54, 29]);
    seam([x + 21, 39, 22], [x + 21, 48, 22]);
  }
  // A pick-and-place arm, with the gripper just above the second part.
  box(53, 0, 0, 31, 24, 5, "rim");
  box(58, 3, 5, 21, 18, 13, "edge", 7);
  face([[60, 9, 18], [88, 9, 70], [96, 12, 70], [77, 9, 18], [77, 17, 18], [60, 17, 18]]);
  face([[60, 17, 18], [88, 17, 70], [100, 17, 70], [77, 17, 18]], "edge", 3);
  line([69, 17, 26], [89, 17, 63]);
  line([73, 17, 26], [93, 17, 63]);
  wheel(69, 18, 21, 7);
  wheel(69, 18, 21, 3, "detail");
  face([[92, 9, 76], [94, 14, 65], [55, 40, 49], [49, 40, 53], [49, 40, 61], [86, 7, 74]], "bright", 3);
  face([[95, 16, 72], [95, 16, 63], [59, 47, 49], [53, 47, 57]], "edge", 2);
  line([62, 43, 56], [87, 21, 65]);
  wheel(94, 18, 68, 8);
  wheel(94, 18, 68, 4, "detail");
  box(49, 39, 44, 11, 11, 9, "rim", 4);
  wheel(54.5, 50, 54, 5);
  wheel(54.5, 50, 54, 2, "detail");
  box(42, 40, 41, 25, 7, 3, "edge", 1);
  for (const x of [42, 65]) box(x, 40, 33, 2, 7, 8, "edge", 0.6);
}

function construction({ box, line, seam, face }: Pen) {
  box(-7, -11, 0, 110, 82, 3, "rim", 5);
  // Formwork, concrete cores and floor plates in the next bay.
  for (const z of [3, 18]) {
    box(48, 2, z, 16, 18, 14, "rim", 1);
    for (const y of [3, 36]) for (const x of [46, 69, 91]) box(x, y, z, 3, 3, 13, "rim", 1);
    box(42, -1, z + 13, 55, 44, 2);
  }
  for (const x of [47, 70, 92]) for (const y of [4, 37]) line([x, y, 33], [x, y, 40]);
  for (const x of [47, 67, 87]) seam([x, 3, 33], [x, 40, 33]);
  for (const y of [49, 54, 59]) box(48, y, 3, 34, 4, 4, "rim", 1);
  box(51, 52, 7, 34, 4, 4, "rim", 1);
  box(6, 32, 3, 23, 22, 5);
  for (const [x, y] of [[12, 48], [22, 48], [22, 38]])
    line([x, y, 8], [x, y, 72]);
  for (let z = 8; z < 70; z += 10.5) {
    line([12, 48, z], [22, 48, z + 10.5], [22, 38, z]);
    seam([12, 48, z + 10.5], [22, 48, z], [22, 38, z + 10.5]);
  }
  // The jib turns across the site, carrying a beam over the upper deck.
  const jib = (x: number, z: number): Point => [x, 43 - (x - 17) / 2, z];
  box(10, 35, 70, 14, 15, 6);
  box(-6, 49, 68, 12, 13, 9, "rim", 1);
  box(23, 43, 67, 9, 9, 9, "edge", 1);
  line([24, 52, 70], [31, 52, 70], [32, 44, 70]);
  face([jib(-9, 76), jib(111, 76), jib(111, 84), jib(-9, 84)], "bright", 1);
  for (let x = -9; x < 110; x += 8) line(jib(x, 76), jib(x + 4, 84), jib(x + 8, 76));
  line(jib(-4, 84), jib(17, 105), jib(101, 84));
  line(jib(12, 84), jib(17, 105), jib(25, 84));
  line(jib(67, 76), jib(69, 62), jib(71, 76));
  line([56, 17, 55], jib(69, 62), [82, 17, 55]);
  box(50, 14, 50, 38, 6, 5, "edge", 1);
  seam([52, 20, 52], [86, 20, 52]);
}

function energy(p: Pen) {
  const { box, face, line, seam, wheel, ellipse, contour } = p;
  contour(
    [
      [6, 10, 0],
      [31, -12, 0],
      [76, -9, 0],
      [112, -19, 0],
      [136, 18, 0],
      [109, 50, 0],
      [64, 63, 0],
      [35, 84, 0],
      [-4, 63, 0],
    ],
    "rim",
  );
  contour(
    [
      [12, 9, 0],
      [32, -8, 0],
      [77, -4, 0],
      [112, -14, 0],
      [129, 17, 0],
      [104, 45, 0],
      [59, 58, 0],
      [37, 77, 0],
      [3, 59, 0],
    ],
    "seam",
  );
  // Smaller hilltop turbine and a nearer rotor with a different blade angle.
  for (const [x, y, h, r, phase] of [[93, -1, 58, 29, 0.17], [20, 37, 65, 34, -0.25]]) {
    ellipse(x, y, 0, 7, "rim");
    face([[x - 3, y, 0], [x - 1.3, y, h], [x + 1.3, y, h], [x + 3, y, 0]]);
    box(x - 4, y - 6, h - 3, 8, 11, 6);
    for (let i = 0; i < 3; i++) {
      const a = phase + (i * 2 * Math.PI) / 3;
      const blade = (u: number, v: number): Point => [
        x + u * Math.cos(a) + v * Math.sin(a),
        y + 6,
        h + v * Math.cos(a) - u * Math.sin(a),
      ];
      face([blade(-0.8, 1), blade(-3, 9), blade(1, r), blade(1.6, 11), blade(0.8, 1)], r === 34 ? "bright" : "edge", 0.75);
    }
    wheel(x, y + 7, h, 2.7);
  }
  pine(p, 20, 63, 0, 18);
  pine(p, 33, 66, 0, 13);
  pine(p, 119, 14, 0, 15);
  for (const x of [55, 78]) {
    for (const y of [13, 43]) line([x + 9, y, 0], [x + 9, y, 10]);
    face([[x, 10, 15], [x + 19, 10, 6], [x + 19, 47, 6], [x, 47, 15]]);
    seam([x + 9.5, 10, 10.5], [x + 9.5, 47, 10.5]);
    for (const y of [19, 28, 37]) line([x, y, 15], [x + 19, y, 6]);
  }
}

function pavilion(p: Pen) {
  const { box, line, seam, face } = p;
  box(-11, -5, 0, 119, 82, 2, "rim", 5);
  box(5, 7, 2, 80, 49, 4);
  stairs(p, 52, 56, 2, 25);
  // A low glazed house with a cantilever and a slatted sunshade.
  box(12, 11, 6, 61, 36, 18, "rim");
  for (let x = 17; x < 72; x += 7) seam([x, 47, 6], [x, 47, 24]);
  for (let y = 15; y < 45; y += 6) line([73, y, 6], [73, y, 24]);
  for (const x of [8, 43, 80]) line([x, 52, 6], [x, 52, 24]);
  box(17, 47, 6, 16, 6, 18, "edge", 1);
  for (let x = 19; x < 33; x += 3) seam([x, 53, 7], [x, 53, 23]);
  box(2, 5, 24, 85, 53, 2, "bright", 1);
  box(12, 10, 26, 44, 31, 16);
  for (let x = 17; x < 55; x += 6) line([x, 41, 26], [x, 41, 42]);
  for (let y = 16; y < 41; y += 6) seam([56, y, 26], [56, y, 42]);
  box(6, 5, 42, 56, 40, 2, "edge", 1);
  face([[10, 9, 44], [58, 9, 44], [58, 41, 44], [10, 41, 44]], "seam");
  box(28, 9, 44, 10, 8, 5, "rim", 1);
  for (let x = 62; x < 84; x += 4) line([x, 11, 26], [x, 42, 26]);
  for (const [x, y, h] of [[-1, 44, 30], [0, 58, 17], [94, 13, 24], [99, 25, 16]])
    pine(p, x, y, 2, h);
  face([[10, 61, 2], [43, 61, 2], [43, 71, 2], [10, 71, 2]], "detail");
  seam([14, 65, 2], [32, 65, 2]);
  seam([24, 68, 2], [39, 68, 2]);
}

function towers(p: Pen) {
  const { box, line, seam } = p;
  box(-12, -5, 0, 125, 94, 3, "rim", 5);
  box(-4, 0, 3, 106, 60, 2, "rim");
  stairs(p, 36, 60, 3, 23, 2);
  // Tall fins on the commercial building, horizontal balconies on its neighbour.
  box(5, 4, 5, 34, 35, 67);
  for (let z = 12; z < 72; z += 8) seam([7, 39, z], [39, 39, z], [39, 6, z]);
  for (let v = 9; v < 38; v += 5) {
    line([v, 39, 6], [v, 39, 71]);
    seam([v + 1.5, 39, 6], [v + 1.5, 39, 71]);
    seam([39, v, 6], [39, v, 71]);
  }
  box(4, 3, 72, 36, 37, 2, "bright", 1);
  box(10, 9, 74, 19, 16, 6, "rim", 1);
  for (let x = 14; x < 28; x += 4) seam([x, 11, 80], [x, 23, 80]);
  box(49, 6, 5, 35, 36, 46);
  for (let i = 13; i < 42; i += 7) {
    seam([84, i, 5], [84, i, 51]);
    line([42 + i, 42, 5], [42 + i, 42, 51]);
  }
  for (let z = 11; z < 52; z += 8) box(47, 41, z, 39, 5, 1.4, "rim", 1);
  box(47, 4, 51, 39, 40, 2);
  box(55, 9, 53, 16, 13, 4, "rim");
  for (let i = 0; i < 3; i++) seam([33, 71 + 5 * i, 3], [62, 71 + 5 * i, 3]);
  box(25, 37, 5, 32, 18, 16);
  for (let x = 29; x < 57; x += 4) line([x, 55, 6], [x, 55, 21]);
  box(23, 35, 21, 37, 23, 2);
  for (const [x, y, h] of [[-2, 48, 23], [4, 66, 14], [21, 67, 16], [77, 63, 15], [94, 53, 23]])
    pine(p, x, y, 3, h);
}

function puttingGreen(p: Pen) {
  const { ellipse, contour, line, face, seam } = p;
  // Follow a single rolling contour down the banks of the green.
  const bank = [
    [0, 38],
    [2, 8],
    [31, -4],
    [65, 3],
    [104, -5],
    [115, 22],
    [94, 44],
    [56, 51],
    [27, 77],
    [4, 69],
  ];
  for (let i = 0; i < 4; i++) {
    const inset = i * 0.05;
    contour(
      bank.map(([x, y]) => [x + (56 - x) * inset, y + (34 - y) * inset, 1.8 * i]),
      i === 0 ? "rim" : "seam",
    );
  }
  contour([[22, 18, 6], [47, 10, 6], [66, 14, 6], [71, 28, 6], [45, 43, 6], [29, 40, 6]], "edge");
  contour([[78, 12, 6], [93, 8, 6], [104, 18, 6], [89, 35, 6], [79, 35, 6], [86, 21, 6]], "detail");
  contour([[9, 39, 6], [19, 34, 6], [24, 44, 6], [38, 48, 6], [22, 56, 6], [13, 50, 6]], "detail");
  seam([31, 23, 6], [44, 15, 6]);
  seam([32, 32, 6], [57, 15, 6]);
  seam([42, 38, 6], [65, 22, 6]);
  for (const [x, y, h] of [[14, 28, 22], [10, 42, 33], [8, 57, 16], [100, 10, 23]])
    pine(p, x, y, 6, h);
  ellipse(50, 27, 6, 3);
  line([50, 27, 6], [50, 27, 66]);
  face([[50, 27, 66], [59, 25, 72], [70, 26, 71], [81, 22, 75], [72, 26, 66], [60, 25, 59], [50, 27, 52]], "bright", 4);
  seam([58, 25, 71], [60, 25, 60]);
  ellipse(46, 38, 7, 1.5);
}
function sedan(p: Pen) {
  const { face, box, line, seam } = p;
  box(-12, -10, -2, 132, 67, 2, "rim", 8);
  for (const x of [-6, 113]) seam([x, -4, 0], [x, 51, 0]);

  // The beltline wraps around the nose below the hood.
  box(0, 0, 5, 106, 44, 10, "edge", 7);
  face(
    [
      [0, 4, 18],
      [16, 2, 20],
      [31, 6, 32],
      [53, 6, 32],
      [74, 2, 19],
      [98, 2, 17],
      [105, 7, 14],
      [105, 36, 14],
      [99, 43, 17],
      [76, 44, 19],
      [69, 44, 17],
      [26, 44, 17],
      [11, 44, 20],
      [0, 40, 18],
    ],
    "edge",
    5,
  );
  face(
    [
      [0, 40, 18],
      [11, 44, 20],
      [26, 44, 17],
      [69, 44, 17],
      [76, 44, 19],
      [99, 43, 17],
      [105, 36, 14],
      [105, 36, 7],
      [100, 43, 6],
      [6, 44, 6],
      [0, 40, 10],
    ],
    "edge",
    3,
  );
  // Fastback roof, windows, B-pillar and a single mirror.
  face([[9, 41, 19], [31, 37, 32], [53, 37, 32], [74, 42, 18], [66, 43, 17], [24, 43, 17]], "bright", 5);
  line([37, 37, 31], [33, 43, 17]);
  seam([40, 37, 31], [36, 43, 17]);
  face([[53, 6, 32], [74, 2, 19], [74, 42, 18], [53, 37, 32]], "edge", 3);
  face([[30, 6, 32], [53, 6, 32], [53, 37, 32], [30, 37, 32]], "edge", 4);
  seam([55, 13, 31], [71, 9, 21]);
  seam([59, 14, 29], [71, 12, 21]);
  seam([34, 44, 17], [35, 44, 9], [64, 44, 9], [69, 44, 17]);
  line([39, 44, 15], [44, 44, 15]);
  box(63, 42, 18, 6, 4, 3, "edge", 1.5);
  for (const y of [9, 35]) seam([75, y, 19], [98, y, 16]);
  for (const y of [6, 28]) {
    face([[105, y, 14], [105, y + 10, 14], [106, y + 9, 11], [106, y, 11]], "edge", 1);
  }
  line([106, 17, 11], [106, 27, 11]);
  seam([106, 9, 8], [106, 34, 8]);
  for (const x of [18, 85]) {
    tires(p, x, 45, 9.5);
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      seam([x, 45, 9.5], [x + 5 * Math.cos(a), 45, 9.5 + 5 * Math.sin(a)]);
    }
  }
}

function airHandler({ box, line, seam, ellipse, face }: Pen) {
  box(-9, -13, -3, 127, 82, 3, "rim", 4);
  for (const x of [8, 63]) box(x, 0, 0, 6, 48, 6, "rim");
  // Twin rooftop condensers with blades below the protective grilles.
  box(0, 0, 6, 80, 47, 30, "edge", 2);
  for (const x of [21, 59]) {
    box(x - 15, 8, 36, 30, 30, 3, "rim", 15);
    ellipse(x, 23, 39, 15);
    ellipse(x, 23, 39, 12.5, "detail");
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const blade = (r: number, t: number): Point => [x + r * Math.cos(a + t), 23 + r * Math.sin(a + t), 39];
      face([blade(2, 0), blade(11, 0.15), blade(12, 0.69), blade(7, 0.75), blade(2, 0.4)], "detail", 1);
    }
    ellipse(x, 23, 39, 7, "seam");
    ellipse(x, 23, 39, 2.5);
  }
  for (let z = 10; z < 34; z += 3) seam([4, 47, z], [61, 47, z]);
  for (const x of [4, 32, 61, 65]) line([x, 47, 9], [x, 47, 33]);
  line([68, 47, 28], [75, 47, 28]);
  box(80, 7, 9, 9, 31, 23, "bright");
  // The supply and return ducts turn down to meet the roof.
  for (const y of [9, 25]) {
    box(96, y - 2, 0, 16, 16, 3, "rim", 1);
    box(98, y, 3, 12, 12, 17);
    box(89, y, 17, 21, 12, 10, "edge", 2);
    seam([93, y, 27], [93, y + 12, 27], [93, y + 12, 17]);
    seam([110, y, 11], [110, y + 12, 11], [98, y + 12, 11]);
  }
}

function ledger({ box, ellipse, line, seam, face }: Pen) {
  // A spread of ruled paper, with the page edges curving down into the binding.
  box(0, 0, 0, 94, 64, 2, "rim", 3);
  box(2, 2, 2, 90, 60, 5, "rim");
  for (const i of [3.5, 5.5]) seam([4, 62, i], [89, 62, i], [92, 4, i]);
  for (const x of [3, 47]) {
    face(
      [
        [x, 2, 7],
        [x + 5, 2, 10],
        [x + 39, 2, 10],
        [x + 44, 2, 7],
        [x + 44, 62, 7],
        [x + 39, 62, 10],
        [x + 5, 62, 10],
        [x, 62, 7],
      ],
      "edge",
      3,
    );
    line([x + 5, 9, 10], [x + 36, 9, 10]);
    for (let y = 15; y < 58; y += 5) seam([x + 5, y, 10], [x + 36, y, 10]);
    seam([x + 27, 12, 10], [x + 27, 57, 10]);
  }
  // Nib, barrel and pocket clip of the pen.
  face([[11, 13, 11], [15, 13, 11], [15, 47, 11], [13, 53, 11], [11, 47, 11]], "edge");
  line([11, 31, 11], [15, 31, 11]);
  line([12, 15, 12], [12, 25, 12]);
  line([11, 47, 11], [15, 47, 11]);
  for (const [x, y, n] of [[65, 15, 8], [81, 34, 5], [61, 48, 3]]) {
    for (let i = 0; i < n; i++) ellipse(x, y, 10 + i * 3.1, 11, "rim");
    const top = 10 + n * 3.1;
    for (const dx of [-7.8, 7.8]) line([x + dx, y - dx, 10], [x + dx, y - dx, top]);
    ellipse(x, y, top, 11, n === 8 ? "bright" : "edge");
    ellipse(x, y, top, 8, "detail");
  }
}

function cafe(p: Pen) {
  const { box, face, line, seam, ellipse } = p;
  box(-7, -5, 0, 95, 76, 2, "rim", 6);
  for (let x = 5; x <= 82; x += 13) seam([x, 36, 2], [x, 69, 2]);
  box(0, 0, 2, 69, 37, 38);
  // Storefront windows, a recessed door and a return around the corner.
  for (const x of [5, 44]) {
    face([[x, 37, 7], [x, 37, 28], [x + 20, 37, 28], [x + 20, 37, 7]], "rim");
    line([x + 10, 37, 7], [x + 10, 37, 27]);
    seam([x + 1, 37, 20], [x + 19, 37, 20]);
  }
  face([[28, 37, 2], [28, 37, 26], [41, 37, 26], [41, 37, 2]], "edge");
  line([38, 37, 10], [38, 37, 13]);
  for (const y of [4, 20]) {
    face([[69, y, 7], [69, y, 28], [69, y + 12, 28], [69, y + 12, 7]], "rim");
    seam([69, y + 6, 7], [69, y + 6, 28]);
    line([69, y, 22], [69, y + 12, 22]);
  }
  box(-2, -2, 39, 73, 41, 3, "edge", 1);
  box(1, 1, 42, 67, 35, 2, "rim", 1);
  seam([5, 4, 44], [64, 4, 44], [64, 32, 44], [5, 32, 44], [5, 4, 44]);
  box(6, 5, 44, 12, 7, 4, "rim", 1);
  // The canvas changes pitch at the valance, with a scallop on every stripe.
  face([[0, 37, 34], [69, 37, 34], [69, 50, 25], [0, 50, 25]], "bright");
  for (let i = 0; i < 10; i++) {
    const x = 6.9 * i;
    line([x, 37, 34], [x, 50, 25]);
    if (i % 2 === 0) for (const u of [2.3, 4.6]) seam([x + u, 37, 34], [x + u, 50, 25]);
    face([[x, 50, 25], [x + 6.9, 50, 25], [x + 6.9, 50, 21], [x + 3.45, 50, 19.5], [x, 50, 21]], "edge", 1);
  }
  pine(p, 78, 20, 2, 22);
  pine(p, 80, 34, 2, 16);
  for (const x of [13, 56]) {
    ellipse(x, 57, 2, 3, "detail");
    line([x, 57, 2], [x, 57, 11]);
    ellipse(x, 57, 11, 6, "edge");
    for (const delta of [-9, 9]) {
      const u = x + delta;
      for (const dx of [-2, 2]) line([u + dx, 57, 2], [u + dx, 57, 7]);
      ellipse(u, 57, 7, 3, "rim");
      line([u + delta / 3, 55, 7], [u + delta / 3, 55, 12], [u + delta / 3, 59, 12], [u + delta / 3, 59, 7]);
    }
  }
}

function courthouse(p: Pen) {
  const { box, line, seam, face } = p;
  box(-9, -5, 0, 90, 79, 2, "rim", 4);
  box(-3, 0, 2, 78, 57, 4);
  stairs(p, 4, 57, 2, 64);
  box(3, 3, 6, 66, 35, 32, "rim");
  for (const y of [6, 17, 28]) {
    face([[69, y, 13], [69, y, 32], [69, y + 7, 32], [69, y + 7, 13]], "detail", 0.8);
    seam([69, y, 25], [69, y + 7, 25]);
  }
  box(27, 38, 6, 18, 2, 22, "rim");
  line([36, 40, 6], [36, 40, 27]);
  for (const x of [6, 18, 30, 42, 54, 66]) {
    box(x - 4, 44, 6, 8, 8, 3, "rim", 1);
    box(x - 3, 45, 9, 6, 6, 24, "edge", 3);
    seam([x + 2, 49, 10], [x + 2, 49, 32]);
    box(x - 4, 44, 33, 8, 8, 3, "rim", 1);
  }
  box(-1, 0, 36, 74, 55, 4);
  box(-3, -2, 40, 78, 59, 2);
  face([[-3, -2, 42], [36, -2, 65], [75, -2, 42], [75, 57, 42], [36, 57, 65], [-3, 57, 42]], "edge");
  for (let y = 4; y < 57; y += 6) seam([36, y, 65], [74, y, 42]);
  line([36, -1, 65], [36, 57, 65]);
  face([[-4, 57, 42], [36, 57, 65], [76, 57, 42]], "bright", 1);
  face([[6, 57, 44], [36, 57, 60], [66, 57, 44]], "detail", 1);
}

const subjects = {
  "freight-brokerage": freight,
  manufacturing: assemblyLine,
  construction,
  energy,
  "architecture-firms": pavilion,
  "real-estate": towers,
  "golf-courses": puttingGreen,
  "auto-dealerships": sedan,
  facilities: airHandler,
  "wealth-management": ledger,
  hospitality: cafe,
  "legal-services": courthouse,
} satisfies Record<Industry, (pen: Pen) => void>;

export function industrySketch(slug: Industry) {
  const pen = sketch();
  subjects[slug](pen);
  return pen.finish();
}

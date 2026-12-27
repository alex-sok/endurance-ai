import type { Sector } from "@/lib/industry-pages";
import { sketch, type Pen } from "./linework.ts";

type Industry = Sector["slug"] | "freight-brokerage";

function tires({ wheel }: Pen, x: number, y: number, r: number) {
  wheel(x, y - 3, r, r, "rim");
  wheel(x, y, r, r);
  wheel(x, y, r, r * 0.53, "detail");
}

function freight(p: Pen) {
  const { box, line, seam, face } = p;
  box(0, 1, 8, 105, 27, 4, "rim");
  box(0, 0, 12, 73, 29, 31, "bright");
  for (let x = 5; x < 72; x += 5) seam([x, 29, 16], [x, 29, 38]);
  for (const y of [6, 23]) seam([4, y, 43], [69, y, 43]);
  // Sleeper, sloped windshield and a short hood.
  box(78, 2, 12, 11, 25, 26);
  face([[86, 2, 12], [86, 2, 34], [98, 2, 34], [104, 2, 21], [104, 27, 21], [86, 27, 12]]);
  face([[86, 27, 12], [86, 27, 34], [98, 27, 34], [104, 27, 21], [104, 27, 12]]);
  face([[98, 2, 34], [104, 2, 21], [104, 27, 21], [98, 27, 34]]);
  face([[90, 27, 22], [90, 27, 31], [97, 27, 31], [101, 27, 22]], "detail");
  box(102, 2, 9, 9, 25, 12);
  for (const z of [12, 15, 18]) line([111, 7, z], [111, 22, z]);
  box(107, 0, 6, 5, 29, 3, "rim");
  for (const x of [10, 24, 67, 80, 100]) tires(p, x, 30, 6);
}

function conveyor({ box, line, seam, wheel }: Pen) {
  for (const x of [7, 92]) {
    for (const y of [2, 29]) box(x, y, 0, 5, 5, 16, "rim");
  }
  box(0, 0, 14, 104, 36, 9, "edge", 4);
  for (let x = 7; x < 103; x += 9) {
    wheel(x, 36, 18, 2.1, "detail");
    seam([x, 4, 23], [x, 32, 23]);
  }
  box(60, 1, 23, 8, 4, 37, "rim");
  for (const x of [7, 40, 74]) {
    box(x, 7, 23, 22, 22, 19, x === 40 ? "bright" : "edge");
    line([x + 11, 8, 42], [x + 11, 29, 42], [x + 11, 29, 36]);
  }
  box(60, 31, 23, 8, 4, 37);
  box(58, 0, 60, 12, 36, 4);
}

function construction({ box, line, seam }: Pen) {
  box(0, 0, 0, 82, 52, 3, "rim", 4);
  for (const z of [3, 19]) {
    for (const x of [38, 54, 71]) {
      for (const y of [11, 37]) box(x, y, z, 3, 3, 16, "rim", 0.8);
    }
    box(35, 9, z + 16, 42, 35, 3);
  }
  box(6, 13, 3, 16, 16, 5);
  for (const x of [10, 18]) line([x, 26, 8], [x, 26, 70]);
  line([18, 18, 8], [18, 18, 70]);
  for (let z = 8; z < 65; z += 10) {
    seam([10, 26, z], [18, 26, z + 10], [18, 18, z]);
    seam([10, 26, z + 10], [18, 26, z], [18, 18, z + 10]);
  }
  box(8, 16, 68, 13, 13, 5);
  box(-10, 16, 67, 10, 12, 7, "rim");
  box(-12, 18, 74, 99, 8, 4, "bright");
  line([-6, 22, 78], [14, 22, 93], [75, 22, 78]);
  line([14, 22, 93], [23, 22, 78]);
  line([14, 22, 93], [12, 22, 78]);
  line([57, 22, 74], [57, 22, 58], [48, 22, 51]);
  line([57, 22, 58], [66, 22, 51]);
  box(39, 20, 47, 36, 4, 4);
}

function energy({ box, face, line, seam, wheel, ellipse }: Pen) {
  box(0, 0, 0, 88, 48, 3, "rim", 5);
  // A turbine and two banks of panels, both pitched towards the sun.
  ellipse(19, 21, 3, 7);
  face([[16, 21, 3], [17.7, 21, 68], [20.3, 21, 68], [22, 21, 3]]);
  box(15, 16, 65, 8, 11, 6);
  for (let i = 0; i < 3; i++) {
    const a = 0.22 + (i * 2 * Math.PI) / 3;
    const blade = (u: number, v: number): [number, number, number] => [
      19 + u * Math.cos(a) + v * Math.sin(a),
      28,
      68 + v * Math.cos(a) - u * Math.sin(a),
    ];
    face([blade(-0.8, 1), blade(-2.7, 10), blade(1, 34), blade(1.4, 11), blade(0.8, 1)], "bright", 0.8);
  }
  wheel(19, 29, 68, 2.7);
  for (const x of [39, 62]) {
    for (const y of [9, 36]) line([x + 8, y, 3], [x + 8, y, 12]);
    face([[x, 5, 17], [x + 18, 5, 8], [x + 18, 40, 8], [x, 40, 17]]);
    seam([x + 9, 5, 12.5], [x + 9, 40, 12.5]);
    for (const y of [14, 23, 32]) seam([x, y, 17], [x + 18, y, 8]);
  }
}

function pavilion({ box, line, seam }: Pen) {
  box(0, 0, 0, 89, 64, 3, "rim", 3);
  box(6, 8, 3, 75, 43, 3);
  for (let i = 0; i < 3; i++) box(52, 51 + i * 3, 3, 26, 3, 3 - i, "rim", 0.7);
  box(12, 12, 6, 61, 33, 18, "rim");
  for (let x = 17; x < 72; x += 8) seam([x, 45, 6], [x, 45, 24]);
  for (const x of [12, 43, 75]) line([x, 49, 6], [x, 49, 24]);
  for (let y = 16; y < 44; y += 7) seam([73, y, 6], [73, y, 24]);
  box(5, 7, 24, 77, 46, 2, "bright");
  box(12, 10, 26, 34, 26, 13);
  for (let x = 16; x < 46; x += 6) line([x, 36, 26], [x, 36, 39]);
  box(9, 7, 39, 40, 32, 2);
  box(54, 16, 26, 9, 10, 6, "rim");
}

function towers({ box, line, seam }: Pen) {
  box(0, 0, 0, 78, 58, 3, "rim", 4);
  for (const [x, y, w, d, h] of [[6, 6, 27, 31, 58], [40, 9, 30, 29, 38], [22, 33, 25, 18, 17]]) {
    box(x, y, 3, w, d, h);
    for (let z = 10; z < h; z += 6) seam([x + 2, y + d, z], [x + w, y + d, z], [x + w, y + 2, z]);
    for (let i = 1; i < 4; i++) {
      line([x + (i * w) / 4, y + d, 4], [x + (i * w) / 4, y + d, 3 + h]);
      line([x + w, y + (i * d) / 4, 4], [x + w, y + (i * d) / 4, 3 + h]);
    }
    box(x - 1, y - 1, 3 + h, w + 2, d + 2, 1.8, h === 58 ? "bright" : "edge");
    if (h > 30) box(x + 4, y + 4, 5 + h, 13, 11, 4, "rim");
  }
  for (let i = 0; i < 2; i++) box(31, 52 + i * 2, 3, 13, 2, 2 - i, "rim", 0.6);
}

function green({ face, line, ellipse }: Pen) {
  face(
    [
      [0, 19, 0],
      [14, 3, 0],
      [42, -3, 0],
      [69, 7, 0],
      [78, 29, 0],
      [68, 40, 0],
      [46, 42, 0],
      [34, 61, 0],
      [11, 58, 0],
      [1, 42, 0],
    ],
    "rim",
    21,
  );
  face(
    [
      [5, 18, 1],
      [23, 5, 1],
      [42, 2, 1],
      [67, 10, 1],
      [73, 25, 1],
      [69, 34, 1],
      [47, 34, 1],
      [30, 54, 1],
      [12, 52, 1],
      [7, 33, 1],
    ],
    "seam",
    17,
  );
  face([[11, 14, 1], [34, 3, 1], [51, 14, 1], [48, 27, 1], [25, 39, 1], [12, 28, 1]], "edge", 17);
  face([[56, 12, 1], [66, 17, 1], [64, 28, 1], [54, 33, 1], [58, 24, 1]], "detail", 6);
  ellipse(30, 22, 1, 3);
  line([30, 22, 1], [30, 22, 53]);
  face([[30, 22, 53], [50, 22, 50], [30, 22, 40]], "bright", 1);
  ellipse(24, 32, 2, 1.4, "edge");
}

function sedan(p: Pen) {
  const { face, box, line, seam } = p;
  box(-6, -5, -2, 98, 47, 2, "rim", 9);
  // Sills, a long hood and a roof inset from the two fenders.
  box(0, 0, 5, 85, 37, 10, "edge", 6);
  face(
    [
      [1, 2, 15],
      [11, 2, 18],
      [25, 5, 29],
      [46, 5, 29],
      [62, 2, 17],
      [81, 3, 15],
      [81, 33, 15],
      [62, 35, 17],
      [10, 35, 18],
      [1, 35, 15],
    ],
    "edge",
    3,
  );
  face([[9, 35, 16], [25, 32, 29], [46, 32, 29], [62, 35, 16]], "bright", 3);
  face([[46, 5, 29], [62, 2, 17], [62, 35, 17], [46, 32, 29]], "edge", 2);
  face([[25, 5, 29], [46, 5, 29], [46, 32, 29], [25, 32, 29]], "edge", 1.5);
  line([34, 32, 29], [34, 35, 16]);
  seam([34, 37, 15], [34, 37, 6]);
  for (const x of [25, 38]) line([x, 37, 13], [x + 4, 37, 13]);
  for (const y of [5, 25]) line([85, y, 13], [85, y + 7, 13]);
  seam([85, 9, 9], [85, 28, 9]);
  for (const x of [15, 69]) tires(p, x, 38, 8);
}

function airHandler({ box, line, seam, ellipse }: Pen) {
  for (const y of [3, 31]) box(1, y, 0, 77, 4, 5, "rim");
  box(0, 0, 5, 78, 40, 27, "edge", 3);
  for (const x of [20, 57]) {
    ellipse(x, 20, 32, 12, "edge");
    ellipse(x, 20, 32.5, 10, "seam");
    ellipse(x, 20, 32.5, 5, "detail");
    line([x - 12, 20, 32.5], [x + 12, 20, 32.5]);
    line([x, 8, 32.5], [x, 32, 32.5]);
  }
  for (let i = 0; i < 7; i++) seam([4, 40, 9 + i * 3], [60, 40, 9 + i * 3]);
  for (const x of [4, 32, 60, 64]) line([x, 40, 8], [x, 40, 28]);
  line([67, 40, 25], [72, 40, 25]);
  box(78, 6, 7, 9, 27, 19, "bright");
  box(87, 9, 10, 13, 21, 13, "rim");
}

function savings({ ellipse, line }: Pen) {
  for (const [x, y, n] of [[0, 0, 8], [36, 0, 5], [18, 31, 3], [56, 24, 1]]) {
    for (let i = 0; i <= n; i++) {
      ellipse(x, y, 4 * i, 16, i === n ? (n === 8 ? "bright" : "edge") : "rim");
    }
    for (const dx of [-11.3, 11.3]) line([x + dx, y - dx, 0], [x + dx, y - dx, 4 * n]);
    ellipse(x, y, 4 * n, 12.5, "seam");
  }
}

function cloche({ ellipse, face, line }: Pen) {
  ellipse(0, 0, 1, 42, "rim");
  ellipse(0, 0, 4, 44);
  ellipse(0, 0, 4, 39, "seam");
  const arc = (x: number, z: number): [number, number, number] => [x / Math.SQRT2, -x / Math.SQRT2, z];
  const dome: [number, number, number][] = [];
  for (let i = 0; i <= 18; i++) {
    const a = (Math.PI * i) / 18;
    dome.push(arc(48 * Math.cos(a), 8 + 32 * Math.sin(a)));
  }
  // Only the near half of the roll around the lower rim is visible.
  for (let i = 1; i < 18; i++) {
    const a = (Math.PI * i) / 18;
    dome.push(arc(-48 * Math.cos(a), 8 - 19.6 * Math.sin(a)));
  }
  face(dome, "bright", 4);
  for (const a of [0, Math.PI / 2]) {
    const ridge: [number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const t = (Math.PI * i) / 24;
      ridge.push([34 * Math.cos(t) * Math.cos(a), 34 * Math.cos(t) * Math.sin(a), 8 + 32 * Math.sin(t)]);
    }
    line(...ridge);
  }
  ellipse(0, 0, 40, 5, "rim");
  line([0, 0, 40], [0, 0, 45]);
  ellipse(0, 0, 46, 4.5);
}

function scales({ box, line, face, ellipse }: Pen) {
  box(24, -13, 0, 28, 26, 4, "rim", 5);
  box(27, -10, 4, 22, 20, 3);
  box(35, -3, 7, 6, 6, 57);
  ellipse(38, 0, 60, 5);
  box(-1, -2, 61, 78, 4, 3, "bright");
  ellipse(38, 0, 65, 3);
  for (const x of [1, 75]) {
    face([[x - 11, 11, 25], [x - 5, 5, 14], [x + 5, -5, 14], [x + 11, -11, 25]], "edge", 6);
    ellipse(x, 0, 25, 15.6);
    for (const [u, v] of [[-11, 11], [11, -11], [11, 11]])
      line([x, 0, 61], [x + u, v, 25]);
  }
}

const subjects = {
  "freight-brokerage": freight,
  manufacturing: conveyor,
  construction,
  energy,
  "architecture-firms": pavilion,
  "real-estate": towers,
  "golf-courses": green,
  "auto-dealerships": sedan,
  facilities: airHandler,
  "wealth-management": savings,
  hospitality: cloche,
  "legal-services": scales,
} satisfies Record<Industry, (pen: Pen) => void>;

export function industrySketch(slug: Industry) {
  const pen = sketch();
  subjects[slug](pen);
  return pen.finish();
}

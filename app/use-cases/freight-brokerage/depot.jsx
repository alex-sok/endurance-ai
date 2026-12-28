"use client";

import { HL } from "../../landing/vendor/hairline-kernel";
import { createScene, Miniature } from "../miniature";

const { Cam, fit } = HL;

function depot() {
  const camera = Cam(45, 0.5, 1.51);
  fit(
    camera,
    [
      [0, 158, 0],
      [192, 0, 0],
      [192, 158, -4],
      [6, 12, 54],
    ],
    200,
    160,
  );
  const { P, layers, lot, path, tile, line, face, glass, pine } = createScene(camera);

  lot("", 0, 0, 0, 0, 0);
  tile(0, 0, -4, 192, 158, 4, 8, "");
  for (const y of [43, 74, 105, 137]) line("lo", [65, y, 0], [136, y, 0]);
  for (const y of [60, 91, 122]) line("dash", [114, y, 0], [186, y, 0]);
  for (let y = 46; y < 85; y += 4) line("", [161, y, 0], [168, y, 0]);
  line("lo", [176, 7, 0], [176, 44, 0], [189, 44, 0]);

  // Loading hall, skylights and vents.
  tile(5, 9, 0, 58, 136, 45);
  face(
    [
      [9, 145, 22],
      [60, 145, 22],
      [60, 145, 37],
      [9, 145, 37],
    ],
    "",
  );
  for (let x = 14; x < 60; x += 5) line("lo", [x, 145, 22], [x, 145, 37]);
  for (let x = 10; x < 60; x += 6) line("lo", [x, 145, 2], [x, 145, 19]);
  tile(4, 8, 45, 60, 138, 2, 1.8);
  for (const y of [52, 84, 116]) {
    tile(12, y, 47, 43, 16, 4, 1.5);
    tile(15, y + 2, 51, 37, 12, 0.2, 1, "");
    for (let x = 19; x < 52; x += 5) line("lo", [x, y + 2, 51.2], [x, y + 14, 51.2]);
  }
  tile(14, 18, 47, 39, 20, 4, 1.5, "");
  for (const x of [25, 42]) {
    tile(x - 7, 21, 51, 14, 14, 2, 7);
    tile(x - 4, 24, 53, 8, 8, 0.1, 4, "lo");
  }
  for (const y of [47, 78, 109]) {
    tile(63, y, 3, 2, 26, 32, 0.6, "");
    for (let z = 7; z < 36; z += 4) line("lo", [65, y + 1, z], [65, y + 25, z]);
    tile(63, y - 1, 1, 4, 28, 4, 0.6, "");
  }
  tile(62, 43, 38, 11, 96, 1.8, 1);

  // A glass office on the corner, a gate and a pair of striped lanes.
  tile(63, 10, 0, 40, 30, 3, 1.5, "");
  glass(63, 11, 3, 38, 28, 33, 3, 6);
  tile(62, 9, 36, 41, 32, 2);
  tile(67, 13, 38, 13, 14, 3, 1, "");
  line("", [74, 20, 41], [74, 20, 60]);
  line("lo", [70, 20, 41], [74, 20, 47], [78, 20, 41]);
  tile(108, 6, 0, 60, 13, 2, 4, "");
  for (const [x, h] of [
    [116, 27],
    [133, 42],
    [154, 31],
  ])
    pine(x, 12, h);
  tile(136, 21, 0, 35, 21, 2, 4, "");
  tile(138, 22, 2, 24, 18, 9, 1.6);
  glass(138, 22, 11, 24, 18, 10, 1, 4);
  tile(135, 20, 21, 30, 22, 1.5);
  tile(163, 43, 0, 4, 4, 10, 1, "");
  face([
    [166, 46, 8],
    [166, 46, 10],
    [166, 72, 28],
    [166, 72, 26],
  ]);
  for (let y = 50; y < 71; y += 5) line("", [166, y, 8 + 0.69 * (y - 46)], [166, y, 10 + 0.69 * (y - 46)]);

  function tire(x, y, r) {
    const [u, v] = P(x, y, r),
      a = camera.S * r,
      b = a * 0.6124,
      h = 0.866 * a;
    const arc = (t) => "a" + a * t + " " + b * t + " 63.435 0 0 ";
    for (const t of [1, 0.5])
      path("M" + u + " " + (v - t * h) + arc(t) + "0 " + 2 * h * t + arc(t) + "0 " + -2 * h * t + "Z", t === 1 ? "sil" : "");
  }

  lot("forklift", 131, 56, 10, 22, 16);
  tile(118, 50, 3, 14, 12, 6, 1.5);
  for (const x of [121, 131]) tire(x, 62, 3);
  for (const x of [119, 131]) line("", [x, 62, 9], [x, 62, 19]);
  tile(118, 49, 19, 15, 14, 1, 1, "sil");
  tile(133, 50, 1, 2, 12, 20, 0.4, "");
  tile(135, 49, 3, 13, 14, 1, 0.4, "");
  tile(136, 50, 4, 11, 12, 11, 1, "sil", true);
  line("lo", [141, 62, 4], [141, 62, 15], [141, 50, 15]);

  lot("van", 106, 89, 24, 40, 19);
  tile(71, 80, 6, 62, 22, 3, 1, "");
  tile(71, 80, 9, 42, 22, 23, 1.5, "sil", true);
  for (const z of [12, 29]) line("lo", [73, 102, z], [111, 102, z]);
  for (let x = 76; x < 113; x += 6) line("lo", [x, 81, 32], [x, 101, 32]);
  tile(115, 81, 9, 16, 20, 16, 2);
  face(
    [
      [117, 101, 15],
      [131, 101, 15],
      [131, 101, 22],
      [117, 101, 22],
    ],
    "",
  );
  face(
    [
      [131, 82, 15],
      [131, 100, 15],
      [131, 100, 22],
      [131, 82, 22],
    ],
    "",
  );
  for (const x of [81, 108, 124]) tire(x, 102, 4.5);

  lot("semi", 123, 123, 18, 65, 30);
  tile(72, 111, 6, 98, 23, 4, 1, "");
  tile(72, 110, 10, 62, 25, 27, 1.5, "sil", true);
  for (let x = 77; x < 134; x += 5) line("lo", [x, 135, 13], [x, 135, 34]);
  for (const z of [13, 34]) line("", [74, 135, z], [132, 135, z]);
  for (const y of [113, 132]) line("lo", [74, y, 37], [132, y, 37]);
  for (const x of [81, 93, 129, 141]) tire(x, 136, 5);
  tile(137, 112, 10, 12, 21, 23);
  tile(136, 131, 11, 2, 2, 25, 1, "");
  face([
    [148, 112, 10],
    [148, 112, 32],
    [157, 112, 29],
    [162, 112, 17],
    [162, 133, 17],
    [148, 133, 10],
  ]);
  face([
    [148, 133, 10],
    [148, 133, 32],
    [157, 133, 29],
    [162, 133, 17],
    [162, 133, 10],
  ]);
  face([
    [157, 112, 29],
    [162, 112, 17],
    [162, 133, 17],
    [157, 133, 29],
  ]);
  line("lo", [157, 122, 29], [162, 122, 17]);
  face(
    [
      [151, 133, 18],
      [151, 133, 28],
      [156, 133, 26],
      [160, 133, 18],
    ],
    "",
  );
  line("", [159, 133, 19], [159, 137, 19], [159, 137, 23]);
  tile(148, 133, 6, 8, 2, 3, 0.5, "");
  tile(161, 113, 8, 11, 19, 10);
  for (const z of [10, 13, 16]) line("", [172, 117, z], [172, 128, z]);
  for (const y of [113, 129]) tile(169, y, 10, 4, 3, 3, 0.8, "");
  tile(169, 111, 5, 5, 23, 3, 1, "");
  tire(161, 136, 5);

  lot("", 0, 0, 0, 0, 0);
  tile(16, 146, 0, 77, 10, 2, 4, "");
  for (const [x, h] of [
    [26, 19],
    [40, 29],
    [53, 18],
    [80, 22],
  ])
    pine(x, 151, h);
  return layers;
}

// All three vehicles pull ahead along the same 2:1 axis as the loading lanes.
const model = {
  layers: depot(),
  order: ["forklift", "van", "semi"],
  rest: "semi",
  direction: [10, 5],
  slope: 0.5,
  falloff: [1, 0.2, 0.06],
};

export function Depot({ className }) {
  return <Miniature model={model} className={className} />;
}

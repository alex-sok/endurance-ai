// Stepped commercial towers and a low, planted retail podium on a city block.
export function property({ tile, glass, line, lot, bench, pine }) {
  tile(5, 7, 0, 161, 108, 2, 6, "");
  for (let x = 8; x < 161; x += 18) line("dash", [x, 127, 0], [x + 12, 127, 0]);
  for (let x = 42; x < 60; x += 4) line("", [x, 117, 0], [x, 137, 0]);
  for (let y = 16; y < 100; y += 14) line("lo", [157, y, 2], [164, y, 2]);
  lot("west", 44, 42, 53, 59, 95);
  tile(19, 16, 2, 57, 56, 3);
  glass(22, 18, 5, 51, 51, 71, 9, 9);
  tile(20, 16, 76, 55, 55, 2, 1);
  glass(26, 22, 78, 43, 43, 24, 3, 8);
  tile(24, 20, 102, 47, 47, 2, 1, "sil", true);
  tile(34, 27, 104, 21, 21, 5, 1.4, "");
  line("", [48, 41, 109], [48, 41, 121]);
  for (let v = 31; v < 47; v += 3) line("lo", [36, v, 109], [47, v, 109]);
  lot("east", 116, 41, 36, 51, 75);
  tile(84, 14, 2, 63, 62, 3);
  for (let z = 5; z < 68; z += 9) {
    glass(88, 18, z, 55, 54, 8, 1, 8);
    tile(86, 16, z + 8, 59, 58, 1, 0.7, "");
  }
  tile(85, 15, 68, 61, 60, 2, 1, "sil", true);
  tile(93, 21, 70, 47, 47, 0.3, 2, "lo");
  tile(109, 25, 70, 24, 17, 5, 1);
  for (let x = 112; x < 133; x += 4) line("lo", [x, 28, 75], [x, 38, 75]);
  lot("shops", 90, 89, 16, 67, 44);
  glass(59, 73, 2, 64, 28, 21, 1, 9);
  tile(55, 71, 23, 72, 34, 2, 1, "sil", true);
  tile(60, 75, 25, 61, 26, 1, 2, "");
  for (let x = 65; x < 120; x += 5) line("lo", [x, 77, 26], [x, 99, 26]);
  tile(80, 100, 14, 23, 9, 1.5, 1);
  lot("", 0, 0, 0, 0, 0);
  for (const [x, y, h] of [
    [23, 85, 39],
    [40, 90, 27],
    [19, 101, 21],
    [144, 85, 29],
    [133, 101, 23],
    [154, 98, 34],
  ])
    pine(x, y, h);
  bench(59, 110);
  bench(104, 110);
}

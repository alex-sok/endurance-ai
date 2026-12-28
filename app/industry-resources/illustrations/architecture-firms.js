// Three cantilevered wings around the reading garden of a civic library.
export function library({ tile, line, glass, pine, stairs, bench, lot }) {
  tile(6, 7, 0, 159, 124, 2, 7, "");
  tile(83, 95, 2, 73, 30, 1, 4, "");
  for (let v = 99; v < 125; v += 5) line("lo", [88, v, 3], [150, v, 3]);
  for (const x of [92, 112, 132]) line("lo", [x, 96, 3], [x, 123, 3]);
  for (const x of [12, 19, 26]) pine(x, 24, x + 10);
  lot("stacks", 64, 34, 39, 63, 70);
  tile(28, 15, 2, 71, 50, 4);
  glass(32, 18, 6, 64, 44, 60, 3, 11);
  for (let x = 35; x < 97; x += 5) tile(x, 62, 6, 1, 2, 60, 0.5, "");
  tile(24, 11, 66, 79, 58, 3, 1, "sil", true);
  tile(31, 18, 69, 65, 44, 0.3, 1.5, "lo");
  for (let x = 38; x < 91; x += 14) {
    tile(x, 23, 69, 9, 32, 2, 1, "");
    for (let y = 28; y < 55; y += 6) line("lo", [x, y, 71], [x + 9, y, 71]);
  }
  lot("gallery", 130, 52, 22, 51, 51);
  tile(101, 15, 2, 54, 65, 5);
  glass(103, 17, 7, 50, 60, 29, 1, 10);
  tile(99, 11, 36, 61, 75, 3, 1, "sil", true);
  for (let y = 24; y < 76; y += 6) line("", [153, y, 20], [155, y, 20], [155, y, 36]);
  for (let y = 20; y < 80; y += 5) line("lo", [108, y, 39], [150, y, 39]);
  for (let x = 105; x < 155; x += 11) tile(x, 81, 2, 2, 2, 34, 0.6);
  lot("entrance", 61, 90, 19, 73, 48);
  tile(20, 64, 2, 82, 42, 6.4);
  glass(28, 65, 8.4, 72, 34, 19, 1, 10);
  tile(18, 62, 27.4, 111, 46, 3, 1, "sil", true);
  for (const x of [23, 36, 76, 90, 103, 121]) tile(x, 103, 2, 2, 2, 25.4, 0.6);
  for (let x = 103; x < 126; x += 4) line("", [x, 70, 30.4], [x, 104, 30.4]);
  stairs(39, 106, 2, 35, 4);
  lot("", 0, 0, 0, 0, 0);
  for (const [x, y, h] of [
    [15, 84, 32],
    [15, 105, 23],
    [26, 120, 15],
    [156, 93, 34],
    [149, 108, 18],
  ])
    pine(x, y, h);
  bench(94, 120);
  bench(119, 120);
}

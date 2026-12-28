// A rooftop service plant with access stairs, intake louvers and cooling fans.
export function plant({ tile, face, line, lot, fan, drum, stairs }) {
  tile(4, 4, 0, 164, 132, 5, 5, "");
  for (let x = 10; x < 160; x += 15) line("lo", [x, 8, 5], [x, 132, 5]);
  for (let y = 15; y < 134; y += 15) line("lo", [6, y, 5], [166, y, 5]);
  for (let x = 8; x < 160; x += 14) line("", [x, 8, 5], [x, 8, 17]);
  for (let y = 8; y < 128; y += 14) line("", [8, y, 5], [8, y, 17]);
  for (const z of [11, 17]) line("", [8, 120, z], [8, 8, z], [162, 8, z]);
  lot("access", 42, 38, 34, 53, 70);
  tile(18, 16, 5, 48, 38, 50);
  tile(16, 14, 55, 52, 42, 3, 1, "sil", true);
  tile(22, 19, 58, 27, 27, 2, 1, "");
  fan(35, 32, 60, 11);
  face(
    [
      [24, 54, 10],
      [42, 54, 10],
      [42, 54, 40],
      [24, 54, 40],
    ],
    "",
  );
  line("", [37, 54, 23], [40, 54, 23]);
  tile(22, 54, 41, 22, 7, 1, 1);
  stairs(24, 54, 5, 18, 3);
  for (let z = 21; z < 41; z += 3) line("lo", [66, 26, z], [66, 43, z]);
  for (const x of [49, 57]) line("", [x, 55, 5], [x, 55, 62], [x, 51, 62]);
  for (let z = 8; z < 62; z += 5) line("", [49, 55, z], [57, 55, z]);
  lot("chiller", 115, 42, 23, 66, 53);
  tile(84, 15, 5, 68, 53, 4, 2, "");
  for (const x of [103, 133]) {
    for (let z = 9; z < 40; z += 5) drum(x, 40, z, 14, 5, "");
    drum(x, 40, 42, 15, 3, "sil", x === 133);
    fan(x, 40, 45, 12);
    tile(x - 6, 53, 13, 12, 30, 12, 1.5);
  }
  lot("air", 84, 98, 28, 87, 57);
  for (const x of [44, 118]) tile(x, 79, 5, 9, 41, 7, 1, "");
  tile(32, 74, 12, 103, 48, 36, 3);
  for (const x of [37, 78]) {
    face(
      [
        [x, 122, 18],
        [x + 37, 122, 18],
        [x + 37, 122, 42],
        [x, 122, 42],
      ],
      "",
    );
    for (let z = 21; z < 42; z += 3) line("lo", [x + 1, 122, z], [x + 36, 122, z]);
  }
  tile(31, 73, 48, 105, 50, 2, 1, "sil", true);
  for (const x of [58, 108]) fan(x, 98, 50, 20);
  tile(135, 86, 16, 20, 23, 20, 1.5);
  tile(144, 86, 5, 14, 23, 28, 1);
  for (const z of [10, 19, 29]) line("", [144, 109, z], [158, 109, z], [158, 86, z]);
}

// Foundations, concrete floor plates and a luffing hook on a tower crane.
export function construction({ tile, face, line, lot }) {
  for (let y = 9; y < 132; y += 12) line("lo", [6, y, 0], [6, y, 9]);
  line("", [6, 9, 8], [6, 129, 8], [51, 129, 8]);
  for (let x = 7; x < 125; x += 15) line("", [x, 5, 0], [x, 5, 9]);
  line("lo", [7, 5, 8], [120, 5, 8]);
  lot("deck", 112, 40, 29, 73, 67);
  tile(68, 11, 0, 92, 70, 2, 3, "");
  for (const z of [2, 19, 36]) {
    tile(76, 17, z, 21, 17, 16, 1, "");
    for (const x of [75, 99, 123, 148]) for (const y of [18, 46, 71]) tile(x, y, z, 3, 3, 15, 0.7, "");
    tile(71, 14, z + 15, 85, 63, 2, 1, "sil", z === 36);
  }
  for (const x of [76, 100, 124, 149]) {
    line("lo", [x, 16, 53], [x, 75, 53]);
    for (const y of [18, 46, 71]) line("", [x, y, 53], [x, y, 62]);
  }
  for (const y of [19, 45, 71]) line("lo", [74, y, 53], [152, y, 53]);
  for (const z of [2, 19, 36]) {
    line("", [73, 76, z + 7], [151, 76, z + 7], [151, 18, z + 7]);
    for (let x = 79; x < 149; x += 5) line("lo", [x, 76, z], [x, 76, z + 7]);
  }
  lot("crane", 29, 73, 61, 46, 95);
  tile(17, 60, 0, 27, 26, 7);
  for (const [x, y] of [
    [23, 80],
    [37, 80],
    [37, 66],
  ])
    line("sil", [x, y, 7], [x, y, 107]);
  for (let z = 7; z < 107; z += 12.5) {
    line("", [23, 80, z], [37, 80, z + 12.5], [37, 66, z]);
    line("lo", [23, 80, z + 12.5], [37, 80, z], [37, 66, z + 12.5]);
  }
  tile(20, 63, 105, 20, 19, 6);
  tile(1, 65, 100, 16, 15, 11, 1, "");
  tile(38, 72, 101, 11, 12, 10, 1);
  line("", [39, 84, 105], [49, 84, 105], [49, 73, 105]);
  const boom = (x, z) => [x, 73 - (x - 30) * 0.32, z];
  face([boom(-4, 111), boom(146, 111), boom(146, 119), boom(-4, 119)], "sil", true);
  for (let x = -4; x < 146; x += 10) line("", boom(x, 111), boom(x + 5, 119), boom(x + 10, 111));
  for (const x of [-2, 19, 44, 140]) line("", boom(x, 119), boom(30, 139));
  line("sil", boom(108, 111), boom(110, 91), boom(112, 111));
  line("", [91, 47, 79], boom(110, 91), [129, 47, 79]);
  tile(87, 43, 74, 46, 8, 5, 1);
  line("lo", [90, 51, 76], [131, 51, 76]);
  tile(20, 97, 0, 35, 20, 14, 1);
  tile(19, 96, 14, 37, 22, 1, 1);
  for (let x = 24; x < 54; x += 4) line("lo", [x, 117, 1], [x, 117, 13]);
  for (let x = 23; x < 54; x += 4) line("lo", [x, 98, 15], [x, 116, 15]);
  lot("steel", 111, 112, 8, 66, 31);
  for (const x of [91, 134]) tile(x, 91, 0, 5, 38, 3, 1, "");
  for (const y of [94, 103, 112, 121]) tile(81, y, 3, 67, 8, 5, 1, "");
  for (const y of [98, 107, 116]) tile(81, y, 8, 67, 8, 5, 1, "sil", y === 107);
  for (const x of [93, 135]) line("", [x, 124, 8], [x, 124, 13], [x, 98, 13]);
}

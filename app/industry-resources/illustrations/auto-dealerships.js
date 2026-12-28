// Three cars poised outside glazed service bays.
export function dealership({ tile, glass, line, lot, face, wheel, pine }) {
  tile(5, 5, 0, 54, 130, 2, 3, "");
  glass(8, 8, 2, 48, 124, 38, 2, 8);
  tile(6, 6, 40, 52, 128, 3, 1);
  tile(12, 12, 43, 40, 116, 0.4, 1, "lo");
  for (const y of [19, 60, 101]) {
    tile(22, y, 43, 22, 16, 3, 1, "");
    for (let x = 26; x < 44; x += 4) line("lo", [x, y, 46], [x, y + 16, 46]);
  }
  for (const y of [13, 54, 95]) {
    tile(56, y, 2, 2, 31, 29, 0.5);
    for (let z = 6; z < 31; z += 4) line("lo", [58, y + 1, z], [58, y + 30, z]);
    face(
      [
        [58, y + 2, 17],
        [58, y + 29, 17],
        [58, y + 29, 23],
        [58, y + 2, 23],
      ],
      "",
    );
    for (let v = y + 8; v < y + 29; v += 6) line("lo", [58, v, 17], [58, v, 23]);
    for (const v of [y - 2, y + 33]) tile(62, v, 0, 2, 2, 7, 1, "");
  }
  tile(56, 6, 33, 11, 128, 2, 1);
  for (const y of [9, 49, 90, 131]) line("", [63, y, 0], [149, y, 0]);
  line("dash", [159, 10, 0], [159, 131, 0]);
  for (const [id, x, y] of [
    ["new", 71, 13],
    ["ready", 87, 54],
    ["service", 79, 95],
  ]) {
    lot(id, x + 34, y + 14, 10, 48, 22);
    const pt = (u, v, z) => [x + u, y + v, z];
    tile(x, y, 4, 64, 29, 6, 4);
    face(
      [
        [0, 3, 11],
        [10, 2, 12],
        [22, 4, 21],
        [35, 4, 21],
        [48, 1, 12],
        [61, 2, 11],
        [64, 5, 9],
        [64, 25, 9],
        [60, 29, 11],
        [46, 29, 12],
        [12, 29, 12],
        [0, 27, 11],
      ].map((p) => pt(...p)),
    );
    face(
      [
        [7, 28, 12],
        [21, 25, 21],
        [35, 25, 21],
        [47, 28, 12],
      ].map((p) => pt(...p)),
      "",
    );
    line("", pt(25, 25, 21), pt(22, 28, 12));
    face(
      [
        [35, 4, 21],
        [48, 1, 12],
        [47, 28, 12],
        [35, 25, 21],
      ].map((p) => pt(...p)),
    );
    face(
      [
        [21, 4, 21],
        [35, 4, 21],
        [35, 25, 21],
        [21, 25, 21],
      ].map((p) => pt(...p)),
      "sil",
      true,
    );
    line("lo", pt(25, 29, 12), pt(25, 29, 6), pt(40, 29, 6), pt(43, 29, 12));
    for (const v of [4, 19]) line("sil", pt(64, v, 8), pt(64, v + 6, 8));
    for (const v of [5, 23]) line("lo", pt(48, v, 12), pt(59, v, 10));
    line("", pt(64, 10, 6), pt(64, 19, 6));
    for (const u of [11, 52]) {
      wheel(x + u, y + 29, 6, 6);
      wheel(x + u, y + 30, 6, 3.6, "nf");
      wheel(x + u, y + 30, 6, 1, "nf lo");
    }
  }
  lot("", 0, 0, 0, 0, 0);
  for (const [x, h] of [
    [17, 14],
    [29, 22],
    [42, 16],
  ])
    pine(x, 134, h);
}

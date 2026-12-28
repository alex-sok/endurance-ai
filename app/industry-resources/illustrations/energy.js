// Two wind turbines, their service road, and a south-facing solar array.
export function energy({ P, path, tile, face, line, lot, pine, drum }) {
  line("dash", [12, 78, 0], [66, 78, 0], [66, 15, 0], [160, 15, 0]);
  for (const [x, y, h] of [
    [11, 20, 17],
    [24, 18, 25],
    [40, 17, 13],
    [134, 15, 21],
    [151, 22, 27],
    [158, 39, 17],
  ])
    pine(x, y, h);
  tile(60, 26, 0, 31, 23, 2, 2, "");
  tile(64, 30, 2, 22, 15, 14, 1);
  tile(63, 29, 16, 24, 17, 1, 1);
  for (let x = 68; x < 84; x += 3) line("", [x, 45, 4], [x, 45, 14]);
  for (let x = 69; x < 85; x += 6) {
    drum(x, 38, 17, 1.5, 6, "");
    drum(x, 38, 21, 2, 1);
  }
  for (const [id, x, y, h, a] of [
    ["west", 39, 74, 94, -1.45],
    ["east", 116, 44, 76, -0.85],
  ]) {
    lot(id, x, y, h * 0.85, 55, 84);
    drum(x, y, 0, 10, 2, "");
    drum(x, y, 2, 6, 3);
    face([
      [x - 3, y, 4],
      [x - 1.3, y, h],
      [x + 1.3, y, h],
      [x + 3, y, 4],
    ]);
    line("lo", [x, y, 5], [x, y, h]);
    tile(x - 4, y - 10, h - 3, 8, 15, 6, 2);
    const [u, v] = P(x, y + 5, h);
    const rotor = (b, r, t = 0) => [u + r * Math.cos(b) - t * Math.sin(b), v + r * Math.sin(b) + t * Math.cos(b)];
    for (let i = 0; i < 3; i++) {
      const b = a + (i * Math.PI * 2) / 3;
      path(
        "M" +
          rotor(b, 3, -1.5) +
          "Q" +
          rotor(b, 11, -5.5) +
          " " +
          rotor(b, 47, -1) +
          "Q" +
          rotor(b, 49, 0) +
          " " +
          rotor(b, 47, 0.3) +
          "L" +
          rotor(b, 10, 2.4) +
          "L" +
          rotor(b, 3, 1.5) +
          "Z",
        "sil",
        i === 0,
      );
      path("M" + rotor(b, 7, 0) + "L" + rotor(b, 20, 0.5), "nf lo");
    }
    path("M" + [u - 4, v] + "a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "sil");
  }
  lot("solar", 116, 105, 10, 70, 41);
  for (const y of [82, 110]) {
    for (const x of [86, 116, 148]) line("", [x, y + 3, 0], [x, y + 3, 17], [x, y + 21, 1]);
    face(
      [
        [77, y, 18],
        [155, y, 18],
        [155, y + 21, 4],
        [77, y + 21, 4],
      ],
      "sil",
      y === 110,
    );
    for (let x = 83; x < 155; x += 6) line(x % 12 === 5 ? "" : "lo", [x, y, 18], [x, y + 21, 4]);
    for (const t of [1, 2]) line("lo", [77, y + 7 * t, 18 - (t * 14) / 3], [155, y + 7 * t, 18 - (t * 14) / 3]);
  }
  lot("", 0, 0, 0, 0, 0);
  for (const [x, y, h] of [
    [34, 114, 19],
    [53, 118, 27],
    [65, 127, 16],
  ])
    pine(x, y, h);
}

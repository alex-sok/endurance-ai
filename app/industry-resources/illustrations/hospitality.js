// A corner brasserie with striped awnings and two tables under parasols.
export function restaurant({ tile, line, glass, face, drum, lot, pine, P, path }) {
  tile(6, 6, 0, 160, 128, 2, 6, "");
  for (let x = 14; x < 165; x += 13) line("lo", [x, 13, 2], [x, 130, 2]);
  lot("dining", 70, 45, 37, 84, 69);
  tile(18, 13, 2, 104, 61, 5);
  glass(21, 16, 7, 98, 55, 44, 2, 9);
  tile(18, 13, 51, 104, 61, 3, 1.3, "sil", true);
  tile(23, 18, 54, 94, 51, 0.4, 1.5, "");
  tile(33, 25, 54, 19, 16, 8, 1, "");
  for (let x = 37; x < 50; x += 3) line("lo", [x, 26, 62], [x, 39, 62]);
  for (const x of [93, 106]) {
    drum(x, 31, 54, 4, 9);
    drum(x, 31, 63, 5, 2);
  }
  for (const x of [22, 44, 66, 88]) {
    face([
      [x, 71, 38],
      [x + 22, 71, 38],
      [x + 22, 84, 24],
      [x, 84, 24],
    ]);
    for (let u = x; u < x + 22; u += 5.5) {
      line("", [u, 71, 38], [u, 84, 24]);
      const a = P(u, 84, 24),
        b = P(u + 5.5, 84, 24);
      path("M" + a + "L" + b + "q-1,8 -6.1,-3.05Z", "sil");
    }
  }
  tile(118, 27, 6, 2, 20, 33, 1);
  line("", [120, 37, 6], [120, 37, 38]);
  tile(118, 24, 39, 15, 26, 1.5, 1);
  for (const y of [50, 57, 64]) line("", [119, y, 9], [119, y, 27]);
  for (let i = 0; i < 3; i++) tile(120 + i * 3, 26, 2, 3, 23, 4.5 - i * 1.5, 0.6, "");
  for (const [id, x, y] of [
    ["terrace", 53, 110],
    ["patio", 134, 88],
  ]) {
    lot(id, x, y, 22, 40, 38);
    drum(x, y, 2, 5, 1.5, "");
    drum(x, y, 3, 1.5, 31);
    drum(x, y, 13, 12, 1);
    for (const v of [-16, 16]) {
      drum(x, y + v, 2, 1, 7, "");
      drum(x, y + v, 9, 5, 1);
      tile(x - 4, y + v + Math.sign(v) * 4, 9, 8, 1, 8, 0.5, "");
    }
    const top = [x, y, 41],
      rim = (i) => [x + 21 * Math.cos((i * Math.PI) / 4), y + 21 * Math.sin((i * Math.PI) / 4), 33];
    for (let i = -3; i < 5; i++) face([top, rim(i), rim(i + 1)], "sil", i === 1);
    drum(x, y, 40, 1.3, 3);
  }
  lot("", 0, 0, 0, 0, 0);
  tile(74, 121, 2, 23, 6, 4, 1);
  for (let x = 79; x < 97; x += 6) drum(x, 124, 6, 3, 6, "");
  for (const [x, y, h] of [
    [13, 96, 24],
    [22, 106, 15],
    [103, 114, 18],
    [155, 51, 32],
    [153, 64, 19],
  ]) {
    pine(x, y, h);
    drum(x, y, 2, 4, 4, "");
  }
}

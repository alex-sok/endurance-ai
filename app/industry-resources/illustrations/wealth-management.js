// An open household ledger with a pen, a row of binder rings, and a desk calculator.
export function ledger({ tile, line, path, P, lot, drum }) {
  tile(7, 14, 0, 158, 112, 4, 6, "");
  for (const x of [10, 87]) {
    tile(x, 18, 4, 74, 104, 7, 4);
    tile(x + 2, 20, 11, 70, 100, 1, 5);
    for (let y = 41; y < 118; y += 8) line("lo", [x + 7, y, 12], [x + 67, y, 12]);
    for (const u of [x + 41, x + 55]) line("", [u, 34, 12], [u, 114, 12]);
    for (const y of [33, 106]) line("", [x + 7, y, 12], [x + 67, y, 12]);
    for (const z of [6, 8, 10]) line("lo", [x + 4, 122, z], [x + 70, 122, z]);
  }
  for (let y = 26; y < 122; y += 10) {
    const a = P(80, y, 12),
      b = P(91, y, 12);
    path("M" + a + " C" + [a[0], a[1] - 10] + " " + [b[0], b[1] - 10] + " " + b, "nf sil");
  }
  tile(16, 27, 12, 48, 67, 7, 4);
  tile(20, 31, 19, 40, 13, 0.2, 2, "");
  for (let x = 21; x < 60; x += 10) for (let y = 50; y < 89; y += 10) tile(x, y, 19, 8, 7, 1.5, 1, "");
  tile(16, 102, 12, 49, 4, 4, 2);
  tile(18, 102, 16, 16, 1, 1, 0.4, "");
  tile(64, 102, 12, 4, 4, 4, 1, "");
  line("", [68, 102, 14], [75, 104, 14], [68, 106, 14]);
  for (const [id, x, y, n] of [
    ["savings", 116, 47, 12],
    ["income", 139, 79, 8],
    ["reserve", 108, 98, 5],
  ]) {
    lot(id, x, y, 12 + 2.1 * n, 32, 22 + 2.1 * n);
    for (let i = 0; i < n; i++) drum(x, y, 12 + 4 * i, 14, 4, i === n - 1 ? "sil" : "", i === n - 1);
    drum(x, y, 12 + 4 * n, 11, 0.1, "");
    drum(x, y, 12.1 + 4 * n, 9.5, 0.1, "lo");
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(
        "lo",
        [x + 11 * Math.cos(a), y + 11 * Math.sin(a), 12 + 4 * n],
        [x + 13 * Math.cos(a), y + 13 * Math.sin(a), 12 + 4 * n],
      );
    }
  }
}

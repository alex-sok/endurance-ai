// A putting green, a golf cart and the clubhouse at the far side of the fairway.
export function green({ P, path, tile, face, line, glass, lot, pine, drum, wheel, gable }) {
  function contour(x, y, z, w, d, ink, mark = false) {
    const pt = (a, b) => P(x + a * w, y + b * d, z);
    path(
      "M" +
        pt(-1, 0) +
        "C" +
        pt(-1, -1.2) +
        " " +
        pt(-0.55, -1.05) +
        " " +
        pt(-0.2, -0.9) +
        "S" +
        pt(0.98, -1.08) +
        " " +
        pt(1, -0.15) +
        "S" +
        pt(0.51, 0.61) +
        " " +
        pt(0.05, 0.94) +
        "S" +
        pt(-1, 0.75) +
        " " +
        pt(-1, 0) +
        "Z",
      ink,
      mark,
    );
  }
  for (const [x, y, h] of [
    [12, 32, 16],
    [15, 20, 21],
    [29, 17, 16],
    [44, 18, 12],
    [141, 12, 28],
    [147, 27, 42],
    [156, 42, 21],
  ])
    pine(x, y, h);
  lot("clubhouse", 93, 36, 30, 72, 53);
  glass(52, 12, 2, 78, 37, 24, 1, 12);
  tile(47, 9, 26, 89, 46, 2, 1);
  gable(47, 9, 28, 89, 46, 23, true);
  tile(47, 49, 17, 89, 11, 1, 1);
  for (let x = 51; x < 135; x += 13) tile(x, 56, 1, 2, 2, 16, 0.7);
  tile(104, 21, 44, 8, 7, 13, 1);
  tile(103, 20, 57, 10, 9, 2, 1);
  contour(116, 86, 0.3, 46, 15, "lo");
  contour(142, 74, 0.5, 18, 8, "");
  lot("pin", 55, 93, 27, 68, 60);
  for (const [w, d, z] of [
    [53, 35, 1],
    [48, 32, 2],
    [43, 29, 3],
  ])
    contour(54, 94, z, w, d, "");
  contour(56, 93, 4, 33, 22, "sil", true);
  contour(23, 105, 4, 12, 6, "");
  drum(54, 93, 4, 3, 1, "");
  line("sil", [54, 93, 5], [54, 93, 80]);
  const a = P(54, 93, 80);
  path("M" + a + "c14,-11 21,6 35,-4q-9,12 -35,20Z", "sil");
  path("M" + a + "m12,-5q-3,4 1,15", "nf lo");
  drum(68, 101, 4, 1.7, 2);
  line("dash", [66, 99, 5], [57, 94, 5]);
  for (const [x, y, h] of [
    [112, 74, 18],
    [129, 65, 21],
  ])
    pine(x, y, h);
  lot("cart", 128, 115, 13, 40, 31);
  tile(106, 103, 5, 44, 23, 6, 2);
  for (const x of [114, 143]) {
    wheel(x, 126, 5, 5);
    wheel(x, 126, 5, 2, "nf");
  }
  line("", [136, 111, 11], [137, 111, 18], [131, 111, 19], [136, 111, 15]);
  tile(116, 106, 11, 11, 18, 4, 1);
  tile(115, 106, 12, 3, 18, 11, 1);
  for (const y of [105, 124]) {
    line("", [111, y, 11], [111, y, 31]);
    line("", [145, y, 11], [139, y, 31]);
  }
  tile(107, 102, 31, 36, 25, 2, 2, "sil", true);
  for (const y of [105, 120]) tile(149, y, 8, 2, 5, 2, 0.5, "");
  line("", [120, 127, 8], [132, 127, 8], [136, 127, 10]);
  face(
    [
      [145, 105, 14],
      [145, 124, 14],
      [141, 124, 24],
      [141, 105, 24],
    ],
    "",
  );
}

import { pine, tractorTrailer } from "../industry-sketches";
import { LineDrawing } from "../line-drawing";
import { sketch } from "../linework";
import styles from "./freight.module.css";

function crossing() {
  const pen = sketch();
  const { box, seam, line, face } = pen;
  // A shallow river between two stands of firs.
  for (const [x, y, length] of [
    [47, -25, 72],
    [55, 36, 34],
    [71, 6, 60],
    [85, -28, 54],
    [63, 45, 27],
  ]) {
    seam([x, y, -42], [x, y + length, -42]);
  }
  for (const x of [-24, 97]) {
    box(x, -32, -48, 55, 102, 6, "rim", 10);
    if (x > 0) {
      pine(pen, x + 12, -16, -42, 63);
      pine(pen, x + 30, -24, -42, 81);
      pine(pen, x + 44, -10, -42, 46);
    }
  }
  // Cast piers and the two curved shoulders of the span.
  for (const x of [11, 111]) {
    box(x - 4, 1, -42, 20, 40, 4, "rim");
    for (const y of [6, 32]) box(x, y, -38, 12, 6, 32);
    box(x - 4, -1, -11, 20, 43, 4, "rim");
  }
  for (const y of [2, 38]) {
    face(
      [
        [19, y, -36],
        [19, y, -7],
        [113, y, -7],
        [113, y, -36],
        [89, y, -13],
        [43, y, -13],
      ],
      "rim",
      3,
    );
    for (let x = 28; x <= 104; x += 8) seam([x, y, -8], [x, y, -12]);
  }
  box(-22, -11, -7, 172, 65, 7, "edge", 4);
  seam([-19, 54, -3], [147, 54, -3]);
  for (let x = -17; x < 144; x += 22) line([x, 36, 0], [x + 10, 36, 0]);
  for (const y of [-9, 49]) {
    const edge = y === 49 ? 43 : -4;
    seam([-21, edge, 0], [149, edge, 0]);
    for (let x = -17; x <= 143; x += 10) line([x, y, 0], [x, y, 4]);
    box(-21, y, 4, 170, 2, 1.5, "rim", 0.7);
  }
  tractorTrailer(pen);
  for (const [x, y, h] of [
    [-16, 59, 36],
    [1, 62, 52],
    [17, 61, 30],
    [126, 61, 36],
    [141, 57, 28],
  ]) {
    pine(pen, x, y, -42, h);
  }
  return pen.finish();
}

export function DispatchTruck() {
  return <LineDrawing className={styles.truck} drawing={crossing()} />;
}

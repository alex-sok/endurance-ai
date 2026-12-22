export type Trial = {
  id: string;
  record: string;
  shortcut: boolean;
  expected: boolean;
  why: string;
};

export function score(rows: Trial[], decisions: boolean[]) {
  if (rows.length !== decisions.length) throw new Error("Supply one decision per case");
  const missed = rows.filter((r,i) => r.expected && !decisions[i]).length;
  const extra = rows.filter((r,i) => !r.expected && decisions[i]).length;
  return { missed, extra, matched: rows.length - missed - extra };
}

export function compare(rows: Trial[]) {
  return score(rows, rows.map(row => row.shortcut));
}

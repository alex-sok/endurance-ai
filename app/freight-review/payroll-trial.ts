import { reviewRuns } from "../guides/commission-review.ts";

// Each entry is a full revised entitlement, never an incremental paycheck.
// The two prior columns contain signed payments. null means no payment row.
type Row = [
  book: string, load: string, earner: string, agreement: string, owners: number,
  margin: number, originalRate: number, futureRate: number,
  paidWeekOne: number | null, paidWeekTwo: number | null,
];

export const payrollInput: Row[] = [
  ["NORTH", "901", "A", "D1", 1, 2000, 20, 20, 400, null],
  ["NORTH", "902", "B", "D2", 1, 2500, 20, 25, 480, null],
  ["NORTH", "903", "C", "D3", 1, 2000, 15, 15, 300, null],
  ["NORTH", "903", "D", "D4", 1, 2000, 20, 20, null, null],
  ["SOUTH", "901", "A", "D1", 1, 2000, 20, 20, 400, -40],
  ["SOUTH", "904", "E", "D5", 1, 3000, 10, 15, 325, null],
  ["SOUTH", "905", "F", "D6", 1, 3200, 20, 20, 600, 40],
  ["SOUTH", "906", "G", "D7", 2, 1500, 20, 20, null, null],
];

// A separate, manually worked key. Hold ambiguous identity even if
// the arithmetic yields a positive difference.
export const payrollKey: Record<string, [number | null, string]> = {
  "NORTH-901-A": [0, "Already paid in week one. Hold a possible repeat."],
  "NORTH-902-B": [20, "The revised margin is $100 higher. Use the original 20% rate."],
  "NORTH-903-C": [0, "Keep the original $300 statement. Check for a repeat."],
  "NORTH-903-D": [400, "Review a second earner’s 20% share separately."],
  "SOUTH-901-A": [40, "A $40 reversal reduced settled pay to $360. Ignore the other book."],
  "SOUTH-904-E": [-25, "Use the original 10% rate. Investigate prior pay above entitlement."],
  "SOUTH-905-F": [0, "Include the week two adjustment when checking for a repeat."],
  "SOUTH-906-G": [null, "Two people share the code. Stop and verify identity before assigning money."],
};

export function trialFiles(rows = payrollInput) {
  const roster = new Set<string>();
  const history: string[] = [];
  const draft: string[] = [];
  for (const [book, load, earner, deal, owners, margin, rate, , one, two] of rows) {
    const key = [load, earner, deal];
    for (let i = 1; i <= owners; i++) roster.add([book, earner, "ID-" + earner + i].join(","));
    if (one !== null) history.push([book, "W1", ...key, one].join(","));
    if (two !== null) history.push([book, "W2", ...key, two].join(","));
    draft.push([book, ...key, margin, rate, 0].join(","));
  }
  return { history: history.join("\n"), draft: draft.join("\n"), roster: Array.from(roster).join("\n") };
}

export function payrollTrial(withAssignments: boolean) {
  const input = trialFiles();
  const result = reviewRuns(input.history, input.draft, true, withAssignments ? input.roster : undefined);
  if (!result.results) throw new Error(result.error);
  return result.results.map(row => {
    const id = [row.book, row.load, row.broker].join("-");
    const [expected, note] = payrollKey[id];
    const observed = row.difference === null ? null : row.difference / 100;
    return { id, expected, note, observed, label: row.label, same: expected === observed };
  });
}

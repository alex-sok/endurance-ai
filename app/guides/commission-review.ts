import { cents } from "../industry-resources/cost-model.ts";

// The closed rows are signed amounts actually disbursed, including corrections.
// The draft specifies the full revised entitlement, never a second incremental payment.
export const sampleHistory = "W1,702,BR02,B,480\nW1,703,BR03,C,560\nW2,703,BR03,C,40";
export const sampleDraft = "701,BR01,A,8000,15,-50\n702,BR02,B,2400,20,0\n703,BR03,C,3250,20,0\n704,BR01,A,2000,15,0\n704,BR02,B,2000,20,0";

// A book is an independent paying entity and client ledger. Two providers
// can reuse the same load, earner and deal numbers. Never net across books.
export const bookHistory = "EAST,W1,807,B1,A,480\nWEST,W1,807,B1,A,400\nWEST,W2,807,B1,A,-20";
export const bookDraft = "EAST,807,B1,A,2400,20,0\nWEST,807,B1,A,2000,20,0\nWEST,807,B2,B,2000,10,0";

type Key = { book: string; load: string; broker: string; deal: string };
type Paid = Key & { week: string; paid: number };
type Draft = Key & { margin: number; share: number; amount: number };
const validId = (s: string) => /^[A-Z0-9][A-Z0-9_-]{0,23}$/.test(s);
function signed(s: string) {
  if (!s.startsWith("-")) return cents(s);
  const v = cents(s.slice(1));
  return v === null ? null : -v;
}
const rows = (data: string) => data.trim().split(/\r?\n/).map(line =>
  line.split(/[,\t]/).map(value => value.trim().toUpperCase()));

function examine(row: Draft, draft: Draft[], history: Paid[], directory?: Map<string, Set<string>>) {
  const group = draft.filter(d => d.book === row.book && d.load === row.load);
  const earlier = history.filter(h => h.book === row.book && h.load === row.load && h.broker === row.broker);
  const matches = earlier.filter(h => h.deal === row.deal);
  const prior = matches.reduce((sum, p) => sum + p.paid, 0);
  const base = { ...row, prior, weeks: [...new Set(matches.map(p => p.week))] };
  const hold = (reason: string) => ({ ...base, label: reason, difference: null });
  if (directory) {
    const owners = directory.get(row.book + "/" + row.broker);
    if (!owners) return hold("Missing agent assignment");
    if (owners.size > 1) return hold("Shared agent code");
  }
  if (row.book && !history.some(h => h.book === row.book)) return hold("Check missing book history");
  if (group.some(d => d.margin !== row.margin)) return hold("Check conflicting margins");
  if (new Set(group.map(d => d.broker)).size !== group.length) {
    return hold("Check repeated broker on this load");
  }
  if (group.reduce((sum, d) => sum + d.share, 0) > 10000 ||
      group.reduce((sum, d) => sum + Math.max(0, d.amount), 0) > row.margin) {
    return hold("Check split above available margin");
  }
  if (earlier.length !== matches.length) return hold("Check change of deal");
  if (row.amount < 0 || prior < 0) return hold("Review negative balance");
  const difference = row.amount - prior;
  const label = !matches.length ? (group.length > 1 ? "Check shared load" : "No prior match") :
    difference === 0 ? "Hold possible duplicate" : "Review adjustment";
  return { ...base, difference, label };
}

export function reviewRuns(closed: string, current: string, separateBooks = false, roster?: string) {
  if (!closed.trim() || !current.trim()) return { error: "Enter both closed payments and the draft to compare runs." };
  const history: Paid[] = [], draft: Draft[] = [];
  function readBook(fields: string[]) {
    return separateBooks ? fields.shift() ?? "" : "";
  }
  const directory = roster === undefined ? undefined : new Map<string, Set<string>>();
  if (directory && roster !== undefined) {
    const people = rows(roster);
    if (people.length > 250) return { error: "Use at most 250 assignments." };
    for (const [index, fields] of people.entries()) {
      const book = readBook(fields);
      if ((separateBooks && !validId(book)) || fields.length !== 2 || !fields.every(validId)) {
        return { error: "Check the IDs on assignment row " + (index + 1) + "." };
      }
      const [agent, person] = fields;
      const key = book + "/" + agent;
      const owners = directory.get(key) ?? new Set<string>();
      owners.add(person);
      directory.set(key, owners);
    }
  }
  const priorRows = rows(closed), draftRows = rows(current);
  if (priorRows.length > 250 || draftRows.length > 250) return { error: "Use at most 250 rows in each list." };
  for (const [i, fields] of priorRows.entries()) {
    const book = readBook(fields);
    if (separateBooks && !validId(book)) return { error: "Check the book ID on closed row " + (i+1) + "." };
    const [week, load, broker, deal, value] = fields;
    const paid = fields.length === 5 ? signed(value) : null;
    if (paid === null || ![week, load, broker, deal].every(validId)) {
      return { error: "Check closed row " + (i+1) + ". Check the field order and signed payment amount." };
    }
    if (history.some(h => h.book === book && h.week === week && h.load === load && h.broker === broker && h.deal === deal)) {
      return { error: "Check closed row " + (i+1) + ". Combine payments for this week, load, broker and deal once." };
    }
    history.push({ book, week, load, broker, deal, paid });
  }
  for (const [i, fields] of draftRows.entries()) {
    const book = readBook(fields);
    if (separateBooks && !validId(book)) return { error: "Check the book ID on draft row " + (i+1) + "." };
    const [load, broker, deal, dollars, percent, value] = fields;
    if (fields.length !== 6 || ![load, broker, deal].every(validId)) {
      return { error: "Check draft row " + (i+1) + ". Check the field order. Use short IDs without spaces." };
    }
    const margin = cents(dollars), share = cents(percent), adjustment = signed(value);
    if (margin === null || share === null || share > 10000 || adjustment === null) {
      return { error: "Check draft row " + (i+1) + ". Use a nonnegative margin, 0–100 percent and a signed adjustment. Use at most two decimal places." };
    }
    draft.push({ book, load, broker, deal, margin, share, amount: Math.round(margin * share / 10000) + adjustment });
  }
  return { results: draft.map(row => examine(row, draft, history, directory)) };
}

import { cents } from "../industry-resources/cost-model.ts";

// The closed rows are signed amounts actually disbursed, including corrections.
// The draft specifies the full revised entitlement, never a second incremental payment.
export const sampleHistory = "W1,702,BR02,B,480\nW1,703,BR03,C,560\nW2,703,BR03,C,40";
export const sampleDraft = "701,BR01,A,8000,15,-50\n702,BR02,B,2400,20,0\n703,BR03,C,3250,20,0\n704,BR01,A,2000,15,0\n704,BR02,B,2000,20,0";

type Key = { load: string; broker: string; deal: string };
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

function examine(row: Draft, draft: Draft[], history: Paid[]) {
  const group = draft.filter(d => d.load === row.load);
  const earlier = history.filter(h => h.load === row.load && h.broker === row.broker);
  const matches = earlier.filter(h => h.deal === row.deal);
  const prior = matches.reduce((sum, p) => sum + p.paid, 0);
  const base = { ...row, prior, weeks: [...new Set(matches.map(p => p.week))] };
  const hold = (reason: string) => ({ ...base, label: reason, difference: null });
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

export function reviewRuns(closed: string, current: string) {
  if (!closed.trim() || !current.trim()) return { error: "Enter both closed payments and the draft to compare runs." };
  const history: Paid[] = [], draft: Draft[] = [];
  const priorRows = rows(closed), draftRows = rows(current);
  if (priorRows.length > 250 || draftRows.length > 250) return { error: "Use at most 250 rows in each list." };
  for (const [i, fields] of priorRows.entries()) {
    const [week, load, broker, deal, value] = fields;
    const paid = fields.length === 5 ? signed(value) : null;
    if (paid === null || ![week, load, broker, deal].every(validId)) {
      return { error: "Check closed row " + (i+1) + ". Enter a week, load, broker, deal and signed amount." };
    }
    if (history.some(h => h.week === week && h.load === load && h.broker === broker && h.deal === deal)) {
      return { error: "Check closed row " + (i+1) + ". Combine payments for this week, load, broker and deal once." };
    }
    history.push({ week, load, broker, deal, paid });
  }
  for (const [i, fields] of draftRows.entries()) {
    const [load, broker, deal, dollars, percent, value] = fields;
    if (fields.length !== 6 || ![load, broker, deal].every(validId)) {
      return { error: "Check draft row " + (i+1) + ". Enter all six fields. Use short IDs without spaces." };
    }
    const margin = cents(dollars), share = cents(percent), adjustment = signed(value);
    if (margin === null || share === null || share > 10000 || adjustment === null) {
      return { error: "Check draft row " + (i+1) + ". Use a nonnegative margin, 0–100 percent and a signed adjustment. Use at most two decimal places." };
    }
    draft.push({ load, broker, deal, margin, share, amount: Math.round(margin * share / 10000) + adjustment });
  }
  return { results: draft.map(row => examine(row, draft, history)) };
}

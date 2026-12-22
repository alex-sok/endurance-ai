import { cents } from "../industry-resources/cost-model.ts";

// One line per distinct agreed charge. Repeated stops or charges need
// distinct keys, for example STOP1-LIFT and STOP2-LIFT.
export const deliveredExample = [
  "EAST,AC01,608,BASE,2400,Y,SPLIT",
  "EAST,AC01,608,LUMPER,200,N,SPLIT",
  "EAST,AC02,609,BASE,1800,Y,FULL",
  "EAST,AC03,610,BASE,2100,Y,FULL",
  "EAST,AC03,610,LUMPER,150,N,FULL",
  "EAST,AC04,611,BASE,1950,N,FULL",
].join("\n");
export const ledgerExample = "EAST,AC02,609,BASE,INV09,POSTED,1800";

type Charge = { id: string; load: string; amount: number; supported: boolean; full: boolean };
type Entry = { ref: string; kind: string; amount: number };
const code = /^[A-Z0-9][A-Z0-9_-]{0,29}$/;
const rows = (text: string) => text.trim().split(/\r?\n/).map(row => row.split(/[,\t]/).map(v => v.trim()));
const sameKey = (fields: string[], count: number) => fields.slice(0, count).join(" / ");

export function unbilledReport(delivered: string, register: string) {
  if (!delivered.trim() || !register.trim()) return { error: "Include both exports. Enter NONE only if you verified an empty register." };
  const expected = rows(delivered);
  const entries = register.trim() === "NONE" ? [] : rows(register);
  if (expected.length > 100 || entries.length > 250) return { error: "Use up to 100 delivery lines and 250 ledger lines." };
  const charges = new Map<string, Charge>();
  const groups = new Map<string, boolean>();
  const ledger = new Map<string, Entry[]>();
  for (const [i, fields] of expected.entries()) {
    const id = sameKey(fields, 4), load = sameKey(fields, 3);
    const [, , , , value, proof, terms] = fields;
    const amount = cents(value);
    if (fields.length !== 7 || !fields.slice(0, 4).every(v => code.test(v)) ||
        !amount || !["Y", "N"].includes(proof) || !["FULL", "SPLIT"].includes(terms)) {
      return { error: "Check delivery row " + (i + 1) + ". Use four uppercase IDs, a positive USD amount, Y or N and FULL or SPLIT." };
    }
    const full = terms === "FULL";
    if (charges.has(id)) return { error: "Repeated charge on delivery row " + (i + 1) + ". Use one code per charge and stop." };
    if (groups.has(load) && groups.get(load) !== full) return { error: "Conflicting billing terms for " + load + "." };
    groups.set(load, full);
    charges.set(id, { id, load, amount, supported: proof === "Y", full });
  }

  for (const [i, fields] of entries.entries()) {
    const id = sameKey(fields, 4);
    const [, , , , ref, kind, value] = fields;
    const amount = cents(value);
    if (fields.length !== 7 || !fields.slice(0, 5).every(v => code.test(v)) ||
        !["POSTED", "CREDIT", "DRAFT"].includes(kind) || !amount) {
      return { error: "Check register row " + (i + 1) + ". Use five uppercase IDs, a status and a positive USD amount." };
    }
    if (!charges.has(id)) return { error: "Unmatched register row " + (i + 1) + ". Verify the IDs and include the corresponding delivery before continuing." };
    const records = ledger.get(id) ?? [];
    if (records.some(record => record.ref === ref)) return { error: "Repeated register reference for " + id + ". Include each transaction once." };
    records.push({ ref, kind, amount });
    ledger.set(id, records);
  }

  // Never add drafts to posted revenue or treat a credit as permission to rebill.
  const blocked = new Set<string>();
  const checks = Array.from(charges.values(), charge => {
    const matches = ledger.get(charge.id) ?? [];
    const net = matches.reduce((sum, line) => sum + (line.kind === "POSTED" ? line.amount :
      line.kind === "CREDIT" ? -line.amount : 0), 0);
    const gap = charge.amount - net;
    const status = matches.some(r => r.kind === "DRAFT") ? "Review open draft" :
      matches.some(r => r.kind === "CREDIT") ? "Review credit" :
      !charge.supported ? "Check missing proof" :
      matches.length && gap !== 0 ? "Reconcile difference" :
      matches.length ? "Already invoiced" : "Review for billing";
    if (charge.full && (matches.length || !charge.supported)) blocked.add(charge.load);
    return { ...charge, net, status };
  });
  const lines = checks.map(row => blocked.has(row.load) && row.status === "Review for billing"
    ? { ...row, status: "Hold for complete invoice" } : row);
  const review = lines.filter(row => row.status === "Review for billing");
  return {
    lines, loads: groups.size, reviewCount: review.length,
    reviewAmount: review.reduce((sum, row) => sum + row.amount, 0),
  };
}

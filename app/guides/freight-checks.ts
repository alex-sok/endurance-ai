import { reviewRuns, sampleDraft, sampleHistory } from "./commission-review.ts";

// Public, fictional input fields only. No answer columns, uploads or connectors.
export const loads = [
  { id: 608, signed: true, billed: false, base: 2400, fee: 200, receipt: "missing", split: true },
  { id: 609, signed: true, billed: true,  base: 1800, fee: 0, receipt: "none", split: false },
  { id: 610, signed: true, billed: false, base: 2100, fee: 150, receipt: "wrong load", split: false },
  { id: 611, signed: false, billed: false, base: 1950, fee: 0, receipt: "none", split: false },
];

export function billDecision(load: typeof loads[number]) {
  if (load.billed) return "Reconcile existing invoice";
  if (!load.signed) return "Hold for signature";
  if (load.fee && load.receipt !== "matched") {
    if (!load.split) return "Hold for receipt";
    return "Review $" + load.base + " base only";
  }
  return "Review $" + (load.base + load.fee);
}

const approved = { ref: "R24", stop: "Dock B", pickup: "10:30" };
const saved = { ...approved, order: "D45" };
export const orders = [
  { id: "A", approved: false, confirmed: false, rows: [] },
  { id: "B", approved: true, confirmed: true, rows: [{ ...saved, pickup: "08:00" }] },
  { id: "C", approved: true, confirmed: true, rows: [saved] },
  { id: "D", approved: true, confirmed: true, rows: [saved, { ...saved, order: "D46" }] },
];

// Approval is supplied as a separate fact. A confirmation is not proof of it.
export function readBack(record: typeof orders[number]) {
  if (!record.approved || !record.confirmed) return record.rows.length ? "Investigate unexpected save" : "Draft only";
  if (!record.rows.length) return "Look up the order before retrying";
  if (record.rows.length > 1) return "Hold for duplicate review";
  const [row] = record.rows;
  return row.order && row.ref === approved.ref && row.stop === approved.stop && row.pickup === approved.pickup
    ? "Verified " + row.order : "Hold for mismatch";
}

export const checkPaths = {
  signatures: "/workflows/proof-of-delivery",
  billing: "/guides/unbilled-loads",
  commissions: "/guides/freight-commission-audit",
  dispatch: "/guides/mcleod-order-entry",
} as const;
export type Check = keyof typeof checkPaths;

type Result = { id: string; decision: string };
export function runCheck(check: Check, changed = false): Result[] {
  if (check === "commissions") {
    const result = reviewRuns(sampleHistory, changed ? sampleDraft.replace("2400,20", "2500,20") : sampleDraft);
    if (!result.results) throw new Error(result.error);
    return result.results.map(row => ({
      id: row.load + " / " + row.broker,
      decision: row.label + (row.difference === null ? "" : " · $" + row.difference / 100),
    }));
  }
  if (check === "dispatch") return orders.map(order => ({
    id: order.id,
    decision: readBack(changed && order.id === "C" ? { ...order, rows: [] } : order),
  }));
  return loads.map(load => {
    const next = changed && load.id === 611 ? { ...load, signed: true } : load;
    return {
      id: String(load.id),
      decision: check === "signatures" ? (next.signed ? "Signed copy on file" : "Request signed page") : billDecision(next),
    };
  });
}

export const checkCopy = {
  signatures: {
    title: "Which carrier needs a signature request?",
    result: "The signature check flagged only load 611. The other three loads had signed copies. A missing unloading receipt calls for a different request.",
    change: "Add the signed page to 611",
    limit: "The exercise reads a supplied signature status. A reviewer still needs to inspect the file. Automatic signature recognition by brainOS remains unverified.",
  },
  billing: {
    title: "What if every bill date is blank?",
    result: "Of four delivered loads, only 608 sent money to review. Its $2,400 base charge qualified and the $200 fee stayed on hold. Load 609 already had an invoice.",
    change: "Add the signed page to 611",
    limit: "All four records have blank bill dates. The example uses the register match, receipt, signature status and split terms provided with each load. No invoice is sent.",
  },
  commissions: {
    title: "Can a repeat and a split look alike?",
    result: "Five statement lines produced one possible duplicate on 702, a $50 difference on 703 and two valid shares on 704 for review. Load 701 had no prior match.",
    change: "Add $100 to 702’s margin",
    limit: "The commission checker subtracts two weeks of prior payments for the same load, broker and deal. Amounts below are differences to review. The example never pays a broker.",
  },
  dispatch: {
    title: "Which order matches the approved pickup?",
    result: "Only case C matched. The draft in A had no approval, B retained 8:00 a.m. and D returned two records. The expected order had reference R24, Dock B and a 10:30 a.m. pickup.",
    change: "Remove the save in C",
    limit: "This check compares fictional records in the browser. A reviewer supplies the approval and confirmation status. It does not connect to Teams or McLeod or test production permissions.",
  },
} satisfies Record<Check, { title: string; result: string; change: string; limit: string }>;

import { Download, Plus } from "lucide-react";
import type { guides } from "./guides";
import { GuideLink } from "./guide-link";
import styles from "./guides.module.css";

const examples = {
  "/guides/mcleod-order-entry": {
    title: "Who can change an order from Teams?",
    intro: "Dispatch, billing and leadership could all request draft order changes at the brokerage Endurance studied in September 2026. Brain OS used each sender’s role to decide which records and tools they could access.",
    columns: ["Role", "What the person can do", "What to check"],
    rows: [
      ["Dispatch", "Look up a load in McLeod and request a draft change in Teams.", "Check stops, local times and rates against the load sheet. Dispatch has no billing tools."],
      ["Billing", "Check receivables and customer credit alongside the load.", "Confirm who has access to settlements and commissions. Each operation sets those permissions."],
      ["Leadership", "Review company totals and release a pause on writes.", "Anyone can request a pause. Only leadership or a maintainer can release it."],
    ],
    note: "Try the 10:30 a.m. pickup in a test account. Send the new sheet in a Teams direct message and pause at the draft. The earlier trip should still show 8:00 a.m. and no new order should exist. After approval, compare the new McLeod order number, the saved 10:30 a.m. pickup and the audit entry with the Teams draft.",
  },
  "/guides/unbilled-loads": {
    title: "Which loads can billing review today?",
    intro: "All four sample loads show delivery and a blank bill date. Use the Billing sheet to check the ledger, proof of delivery, receipts and the customer’s rules for splitting an invoice.",
    columns: ["Sample load", "What billing finds", "Next step"],
    rows: [
      ["608", "Signed proof of delivery. The $200 receipt is missing. The customer accepts split invoices.", "Review the $2,400 base charge. Hold the fee until the receipt matches."],
      ["609", "The ledger already shows an invoice for the same load and customer reference.", "Reconcile the bill date before drafting another invoice."],
      ["610", "The receipt names another shipment. The customer requires a single invoice.", "Hold the full draft and request the right receipt."],
      ["611", "The customer requires a signature. The proof of delivery is missing that page.", "Request the signed page and keep the load on the follow-up list."],
    ],
    note: "Check the customer’s actual billing terms before using the blank rows.",
  },
  "/guides/freight-commission-audit": {
    title: "Which statement lines need a second look?",
    intro: "Use the Commissions sheet to compare a statement with eligible margin × broker share plus the signed adjustment. Check earlier pay runs for the same load, broker and deal before entering the history.",
    columns: ["Sample load", "What payroll finds", "Next step"],
    rows: [
      ["701", "15% of $8,000 with a $50 deduction. The statement shows $1,150.", "The figures match. Keep the approval for the deduction."],
      ["702", "The same broker already received a payment under the same deal for this load.", "Check for a duplicate, even if the arithmetic matches."],
      ["703", "The shipper revised the bill. A $600 statement now compares with a $650 calculation.", "Review the $50 difference against the prior payment."],
      ["704", "Two brokers share the same $2,000 margin under separate deals.", "Check each agreement. BR01 earns $300 at 15% and BR02 earns $400 at 20%."],
    ],
    note: "The worksheet highlights repeated combinations in the rows you enter. Check past files yourself and record the result. A positive difference means the calculation exceeds the statement.",
  },
};

function WorksheetPreview({ billing }: { billing: boolean }) {
  const lines = billing ? [
    ["12 · 608", "Missing", "$2,400", "Review base only"],
    ["12 · 608", "Matched", "$2,600", "Review full draft"],
  ] : [
    ["14 · 703", "BR03 · C", "$3,250 × 20% = $650", "+$50"],
    ["15 · 704", "BR01 · A", "$2,000 × 15% = $300", "$0"],
    ["16 · 704", "BR02 · B", "$2,000 × 20% = $400", "$0"],
  ];
  const columns = billing
    ? ["Row · Load ID", "Fee receipt", "For review", "Next step"]
    : ["Row · Load ID", "Broker · Deal", "Calculated", "Difference"];
  return <details className={styles.preview}>
    <summary>{billing ? "Excel preview · Load 608" : "Excel preview · Rebill and split"}<Plus size={18} aria-hidden="true"/></summary>
    <div className={styles.sheet}>
      <table>
        <caption>{billing ? "Billing · Row 12 before and after changing G12" : "Commissions · Rows 14 to 16"}</caption>
        <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{lines.map(([id, ...cells]) => <tr key={id + cells[0]}>
          <th scope="row"><span aria-hidden="true">{columns[0]}</span>{id}</th>
          {cells.map((cell, i) => <td key={i}><span aria-hidden="true">{columns[i + 1]}</span>{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p>{billing
      ? "After checking the $200 receipt, change G12 from Missing to Matched. I12 adds the fee to the $2,400 freight charge. If billing already sent the base invoice, review only the unpaid fee."
      : "On row 14, subtract the $600 statement from the $650 calculation. If the $600 was paid, only the $50 difference needs review. Rows 15 and 16 share a load ID, but each has its own broker, deal and payment."}</p>
  </details>;
}

export function Practice({ path }: { path: (typeof guides)[number]["path"] }) {
  const { title, intro, columns, rows, note } = examples[path];
  const dispatch = path === "/guides/mcleod-order-entry";
  const billing = path === "/guides/unbilled-loads";
  return (
    <section className={`wrap chapter ${styles.practice}`} id={dispatch ? "permissions" : "worksheet"} aria-labelledby="practice-title">
      <p className="eyebrow">{dispatch ? "Microsoft Teams and McLeod" : "Practice with fictional records"}</p>
      <h2 id="practice-title">{title}</h2>
      <p>{intro}</p>
      <table className={styles.decisions} aria-labelledby="practice-title">
        <thead><tr>{columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([label, finding, action]) => (
          <tr key={label}><th scope="row">{label}</th><td>{finding}</td><td>{action}</td></tr>
        ))}</tbody>
      </table>
      {!dispatch && <WorksheetPreview billing={billing}/>}
      <p>{note}</p>
      {dispatch ? (
        <div className="actions">
          <GuideLink className="inline" href="/integrations/mcleod">See what the McLeod integration can read and change</GuideLink>
          <a className="inline" href="/brain-os/technical#guard">See the full permissions table</a>
        </div>
      ) : (
        <div className="actions">
          <a className="btn" href="/resources/freight-review.xlsx" download>
            <Download size={17} aria-hidden="true" /> Download worksheets (Excel)
          </a>
          {billing && (
            <a className="inline" href="/resources/unbilled-loads-practice.csv" download>Get the four loads (CSV)</a>
          )}
        </div>
      )}
      {billing && <GuideLink className="inline" href="/compare/brain-os-vs-workflow-automation">When are fixed rules enough for freight billing?</GuideLink>}
      {!dispatch && !billing && <a className="inline" href="/margins/proof#catches">See how one brokerage checked duplicate loads across 20 pay runs</a>}
    </section>
  );
}

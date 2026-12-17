import { Download } from "lucide-react";
import type { guides } from "./guides";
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
    note: "To test the setup with a sample order, send a changed appointment in a Teams direct message. Review the draft, withhold approval and check that the original time remains in McLeod. After confirmation, compare the saved order and audit entry with the approved change.",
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
    note: "Try changing the receipt for load 608 to Matched. The amount for review rises to $2,600. Check the customer’s actual billing terms before using the blank rows.",
  },
  "/guides/freight-commission-audit": {
    title: "Which statement lines need a second look?",
    intro: "Use the Commissions sheet to compare a statement with eligible margin × broker share plus the signed adjustment. Check earlier pay runs for the same load, broker and deal before entering the history.",
    columns: ["Sample load", "What payroll finds", "Next step"],
    rows: [
      ["701", "15% of $8,000 with a $50 deduction. The statement shows $1,150.", "The figures match. Keep the approval for the deduction."],
      ["702", "The same broker already received a payment under the same deal for this load.", "Check for a duplicate, even if the arithmetic matches."],
      ["703", "The shipper revised the bill. A $600 statement now compares with a $650 calculation.", "Review the $50 difference against the prior payment."],
      ["704", "Two brokers share one load under separate deals.", "Compare each line with its own agreement before treating it as a duplicate."],
    ],
    note: "The worksheet highlights repeated combinations in the rows you enter. Check past files yourself and record the result. A positive difference means the calculation exceeds the statement.",
  },
};

export function Practice({ path }: { path: (typeof guides)[number]["path"] }) {
  const { title, intro, columns, rows, note } = examples[path];
  const dispatch = path === "/guides/mcleod-order-entry";
  return (
    <section className={`wrap chapter ${styles.practice}`} id={dispatch ? "permissions" : "worksheet"} aria-labelledby="practice-title">
      <p className="eyebrow">{dispatch ? "Microsoft Teams and McLeod" : "Practice with fictional records"}</p>
      <h2 id="practice-title">{title}</h2>
      <p>{intro}</p>
      <table aria-labelledby="practice-title">
        <thead><tr>{columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([label, finding, action]) => (
          <tr key={label}><th scope="row">{label}</th><td>{finding}</td><td>{action}</td></tr>
        ))}</tbody>
      </table>
      <p>{note}</p>
      {dispatch ? (
        <a className="inline" href="/brain-os/technical#guard">See the full permissions table</a>
      ) : (
        <div className="actions">
          <a className="btn" href="/resources/freight-review.xlsx" download>
            <Download size={17} aria-hidden="true" /> Download worksheets (Excel)
          </a>
          {path === "/guides/unbilled-loads" && (
            <a className="inline" href="/resources/unbilled-loads-practice.csv" download>Get the four loads (CSV)</a>
          )}
        </div>
      )}
    </section>
  );
}

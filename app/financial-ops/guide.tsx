import { Pause, Play, RotateCcw, X } from "lucide-react";

const stages = [
  { source: "Sales ledger", amount: "$1,000", caption: "The ledger records the full amount the customer paid." },
  {
    source: "Processor statement",
    amount: "−$30",
    caption: "The processor deducted a $30 fee before sending the payment.",
  },
  {
    source: "Bank deposit",
    amount: "$970",
    caption: "The deposit matches the sale less the fee. Nothing is missing.",
  },
];

export function DepositGuide() {
  return (
    <dialog id="deposit-guide" className="fo-dialog fo-guide" aria-labelledby="guide-title">
      <form method="dialog">
        <button aria-label="Close walkthrough">
          <X size={19} />
        </button>
      </form>
      <div className="fo-guide-content">
        <p className="fo-label">Bank reconciliation · Sample data</p>
        <h3 id="guide-title">From sale to settlement</h3>
        <div role="group" aria-label="Reconciliation steps">
          {stages.map(({ source, amount }, i) => (
            <button key={source} aria-pressed={i === 0}>
              {source}
              <strong>{amount}</strong>
            </button>
          ))}
        </div>
        <div className="fo-guide-caption">
          <button aria-label="Pause walkthrough">
            <Pause />
            <Play />
            <RotateCcw />
          </button>
          {stages.map(({ caption }, i) => (
            <p key={caption} hidden={i !== 0}>
              {caption}
            </p>
          ))}
        </div>
      </div>
    </dialog>
  );
}

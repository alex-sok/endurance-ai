"use client";

import { useState } from "react";
import { Check, CornerDownRight, Paperclip, RotateCcw, Truck } from "lucide-react";

export function BillingExample() {
  const [matched, setMatched] = useState(false);
  return (
    <div className="mini-result case-record">
      <div className="screen-bar">
        <Truck size={18} aria-hidden="true" /> Load 608 <span>Sample invoice</span>
      </div>
      <dl>
        <div><dt>Oakland to Reno</dt><dd>$2,400</dd></div>
        <div><dt>Proof of delivery</dt><dd>Signed</dd></div>
        <div><dt>Unloading fee</dt><dd>{matched ? "$200" : "$200 on hold"}</dd></div>
        <div><dt>Ready to bill</dt><dd>{matched ? "$2,600" : "$2,400"}</dd></div>
      </dl>
      <p role="status">
        {matched ? (
          <><Check size={16} aria-hidden="true" />The receipt matches load 608. Billing can review the full $2,600 draft.</>
        ) : (
          <><CornerDownRight size={16} aria-hidden="true" />The driver sent a receipt. Match it to this load to include the unloading fee.</>
        )}
      </p>
      <button type="button" className="quiet" onClick={() => setMatched(!matched)}>
        {matched ? (
          <><RotateCcw size={15} aria-hidden="true" />Reset example</>
        ) : (
          <><Paperclip size={15} aria-hidden="true" />Match $200 receipt</>
        )}
      </button>
    </div>
  );
}

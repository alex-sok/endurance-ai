"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import {
  ArrowRight, ArrowUpRight, ChartNoAxesCombined, Check, CircleDashed, FileCheck2,
  FileText, Minus, MoveRight, Paperclip, Plus, ReceiptText, RotateCcw, Truck, UsersRound,
} from "lucide-react";

function Report({ matched }: { matched: boolean }) {
  const line = "M0 101L14 98 28 101 42 79 56 82 70 65 84 70 98 60 112 65 126 54 140 62 154 59 168 43 182 42 196 49 210 33 224 37 238 31 252 14 266 23 280 18";
  const last = matched ? 6 : 21;
  return (
    <div className="pm-window pm-report">
      <div className="pm-bar"><ChartNoAxesCombined/>Daily financials<small>Sample</small></div>
      <div className="pm-report-body">
        <span>Ready to bill</span>
        <div className="pm-amount">
          {matched ? "$42,880" : "$42,680"}
          {matched && <span className="pm-delta">+$200</span>}
        </div>
        <svg viewBox="0 0 300 122" className="pm-graph" aria-hidden="true">
          <defs>
            <linearGradient id="bill-fill" x2="0" y2="1">
              <stop stopColor="var(--pm-chart-line)" stopOpacity=".21"/><stop offset="1" stopColor="var(--pm-chart-line)" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d="M0 16H300M0 48H300M0 80H300M0 112H300" stroke="var(--pm-hairline)" strokeDasharray="3 4"/>
          <g className="pm-plot">
            <path d={line + " 294 " + last + "V122H0Z"} fill="url(#bill-fill)"/>
            <path className="pm-line" d={line + " 294 " + last} fill="none" stroke="var(--pm-chart-line)" strokeWidth="1.7" strokeLinejoin="round"/>
            <circle cx="294" cy={last} r="6" fill="var(--pm-rim)"/><circle cx="294" cy={last} r="3.1" fill="var(--ink)"/>
          </g>
        </svg>
        <Stack className="pm-dates" direction="horizontal" hAlign="between" gap={0}>
          {["Tue", "Wed", "Thu", "Fri", "Mon"].map(day => <Stack as="span" key={day} gap={0}>{day}</Stack>)}
        </Stack>
      </div>
    </div>
  );
}

function ReceiptButton({ matched, toggle }: { matched: boolean; toggle: () => void }) {
  return (
    <Button
      className="pm-match"
      type="button"
      size="lg"
      variant={matched ? "secondary" : "primary"}
      icon={<Icon icon={matched ? RotateCcw : Paperclip} size="sm"/>}
      label={matched ? "Reset example" : "Match $200 receipt"}
      onClick={toggle}
    />
  );
}

function Checklist({ matched, toggle }: { matched: boolean; toggle: () => void }) {
  return (
    <div className="pm-window pm-checklist">
      <div className="pm-bar"><Truck/>Load 608<small className={matched ? "pm-cleared" : "pm-pending"}>{matched ? "Ready to bill" : "$200 on hold"}</small></div>
      <ul>
        <li><Check/>Rate confirmed</li>
        <li><Check/>Delivery signed</li>
        <li>{matched ? <Check/> : <CircleDashed className="pm-hold"/>}{matched ? "$200 receipt matched" : "Unloading receipt"}</li>
      </ul>
      <ReceiptButton matched={matched} toggle={toggle}/>
    </div>
  );
}

function Thread({ matched }: { matched: boolean }) {
  return (
    <div className="pm-window pm-thread">
      <div className="pm-bar"><UsersRound/>Dispatch &amp; billing<small>3 members</small></div>
      <div className="pm-conversation" data-matched={matched}>
        <div><span className="pm-face">JR</span>
          <div><strong>Jon</strong><small>Billing</small><p>Can we bill the unloading fee on 608?</p></div>
        </div>
        <div><span className="pm-face">MA</span>
          <Stack gap={0} hAlign="start">
            <Stack as="header" direction="horizontal" gap={0} vAlign="center"><strong>Maya</strong><small>Dispatch</small></Stack>
            <p>{matched ? "It’s on 608 now. Take a look." : "The driver sent it to me. Here it is."}</p>
            <span className="pm-attachment"><FileText/>Receipt_608.pdf{matched && <Check/>}</span>
          </Stack>
        </div>
      </div>
    </div>
  );
}

const views = [
  { title: "Ask brainOS", short: "Ask", copy: "Which charges can we bill today?" },
  { title: "Check the signature", short: "Proof", copy: "Who accepted the delivery in Reno?" },
  { title: "Read the receipt", short: "Receipt", copy: "Does the load number match?" },
  { title: "Review the invoice", short: "Invoice", copy: "Did the unloading fee make it onto the bill?" },
];

function Manifest({ matched, step, select, toggle }: {
  matched: boolean; step: number; select: (i: number) => void; toggle: () => void;
}) {
  const lines = [
    ["Freight", "$2,400"],
    ["Unloading", matched ? "$200" : "On hold"],
    ["Ready to bill", matched ? "$2,600" : "$2,400"],
  ];
  switch (step) {
    case 0: return (
      <div className="pm-answer">
        <p className="pm-ask">Can we bill load 608?</p>
        <h3>
          <span className="pm-answer-name ribbon-label">brainOS</span>{" "}
          {matched ? "All $2,600 is ready to bill." : "Bill the freight. Hold the $200 fee."}
        </h3>
        <p>{matched ? "A. Rivera signed for delivery. The $200 unloading receipt matches load 608." : "A. Rivera signed for delivery. We still need to match the unloading receipt to load 608."}</p>
        <div className="pm-sources">
          <button onClick={() => select(1)}><FileCheck2/>Proof of delivery</button>
          <button onClick={() => select(2)}><ReceiptText/>Unloading receipt</button>
        </div>
        <button className="pm-link" onClick={() => select(3)}>View draft invoice <ArrowRight/></button>
      </div>
    );
    case 1: return (
      <div className="pm-record">
        <div className="pm-record-title"><FileCheck2/><h3>Proof of delivery</h3></div>
        <div className="pm-route"><span>Oakland, CA</span><MoveRight/><span>Reno, NV</span></div>
        <dl>
          <div><dt>Dispatch record</dt><dd>Load 608</dd></div>
          <div><dt>Delivered</dt><dd>Friday, 9:42 AM</dd></div>
          <div><dt>Received by</dt><dd>A. Rivera</dd></div>
        </dl>
        <button className="pm-link" onClick={() => select(2)}>Review the fee <ArrowRight/></button>
      </div>
    );
    case 2: return (
      <div className="pm-record">
        <div className="pm-record-title"><ReceiptText/><h3>Unloading receipt</h3></div>
        <dl>
          <div><dt>From dispatch</dt><dd>Receipt_608.pdf</dd></div>
          <div><dt>Load reference</dt><dd>608</dd></div>
          <div><dt>Unloading fee</dt><dd>$200</dd></div>
          <div><dt>Billing status</dt><dd>{matched ? "Matched" : "Awaiting match"}</dd></div>
        </dl>
        <div className="pm-record-actions"><ReceiptButton matched={matched} toggle={toggle}/>
          {matched && <button className="pm-link" onClick={() => select(3)}>View invoice <ArrowRight/></button>}</div>
      </div>
    );
    default: return (
      <div className="pm-record">
        <div className="pm-record-title"><FileText/><h3>Draft invoice</h3></div>
        <dl>{lines.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        {!matched && <button className="pm-link" onClick={() => select(2)}>Match the receipt <ArrowRight/></button>}
        <button className="pm-link" data-app="billing">Explore Shipper Billing <ArrowUpRight/></button>
      </div>
    );
  }
}

export function LoadReview() {
  const details = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [matched, setMatched] = useState(false);
  const [step, setStep] = useState(0);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const toggle = () => setMatched(value => !value);
  const select = (choice: number) => {
    setStep(choice);
    const tab = controls.current[choice];
    tab?.focus({ preventScroll: true });
    tab?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  useEffect(() => {
    const heroLink = document.querySelector('.quay a[href="#how-it-works"]');
    const showAnswer = () => {
      if (details.current) details.current.open = true;
      setStep(0);
    };
    const followLink = () => {
      if (location.hash === "#how-it-works" || location.hash === "#product") showAnswer();
    };
    followLink();
    heroLink?.addEventListener("click", showAnswer);
    window.addEventListener("hashchange", followLink);
    return () => {
      heroLink?.removeEventListener("click", showAnswer);
      window.removeEventListener("hashchange", followLink);
    };
  }, []);

  return (
    <details id="freight" ref={details} onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary className="pm-width">
        <Stack as="span" paddingBlock={6} direction="horizontal" hAlign="between" vAlign="center">
          <strong>Try a freight example with sample records</strong>
          {expanded ? <Minus aria-hidden="true"/> : <Plus aria-hidden="true"/>}
        </Stack>
      </summary>
      <section className="pm-section" id="freight-teams" aria-labelledby="freight-title">
        <div className="pm-width">
          <h2 id="freight-title">How can a receipt be missing if you have it?</h2>
          <p className="pm-intro">Dispatch has it in a message. The person preparing invoices needs it on the load.</p>
          <div className="pm-grid" role="group" aria-label="Interactive example with sample data">
            <article>
              <Stack className="pm-art" hAlign="center" vAlign="center" gap={0}><Thread matched={matched}/></Stack>
              <Stack className="pm-caption" gap={0}>
                <h3>Dispatch</h3>
                <p>On Friday, the driver sent Maya a $200 unloading receipt.</p>
              </Stack>
            </article>
            <article>
              <div className="pm-art"><Checklist matched={matched} toggle={toggle}/></div>
              <Stack className="pm-caption" gap={0}>
                <h3>Billing</h3>
                <p>{matched ? "The load numbers match. Jon can bill the $200." : "On Monday, Jon needs the receipt to bill the fee. Match it to load 608."}</p>
              </Stack>
            </article>
            <article>
              <Stack className="pm-art" hAlign="center" vAlign="center" gap={0}><Report matched={matched}/></Stack>
              <Stack className="pm-caption" gap={0}>
                <h3>Finance</h3>
                <p>{matched ? "The day’s total now includes the $200 fee." : "Today’s $42,680 excludes the unloading fee."}</p>
              </Stack>
            </article>
          </div>
          <p className="sr-only" role="status">{matched ? "Receipt matched. The team can review load 608. Total ready to bill is now $42,880." : "Sample load 608 has a $200 charge on hold."}</p>
        </div>
      </section>
      <section className="pm-section" id="product" aria-labelledby="connections-title">
        <div className="pm-width">
          <h2 id="connections-title">Two charges, two kinds of proof</h2>
          <p className="pm-intro">The signature confirms delivery. Matching the unloading receipt takes the draft invoice from $2,400 to $2,600.</p>
          <div className="pm-connect" id="how-it-works" tabIndex={-1}>
            <div className="pm-tabs" role="tablist" aria-label="Review load 608">
              {views.map(({title, copy, short}, i) =>
                <button key={title} id={"review-" + i} role="tab" aria-selected={i === step}
                  aria-controls="load-review" ref={el => { controls.current[i] = el; }}
                  tabIndex={step === i ? 0 : -1} onClick={() => setStep(i)}
                  onKeyDown={e => {
                    const next = ({ ArrowDown:i+1, ArrowRight:i+1, ArrowUp:i-1, ArrowLeft:i-1,
                      Home:0, End:views.length-1 } as Record<string, number>)[e.key];
                    if (next === undefined) return;
                    e.preventDefault();
                    select((next + views.length) % views.length);
                  }}>
                  <strong>{title}</strong><span>{copy}</span><b>{short}</b>
                </button>)}
            </div>
            <div className="pm-stage" role="tabpanel" id="load-review" aria-labelledby={"review-" + step} tabIndex={0}>
              <div className="pm-window pm-workspace">
                <div className="pm-bar"><Truck/>Load 608<small>Sample data</small></div>
                <div key={step} className="pm-view">
                  <Manifest step={step} select={select} matched={matched} toggle={toggle}/>
                </div>
              </div>
            </div>
          </div>
          <p className="pm-billing-guide">
            <GuideLink className="inline" href="/guides/unbilled-loads">Get the unbilled loads checklist <ArrowUpRight size={16} aria-hidden="true"/></GuideLink>
          </p>
          <p className="pm-billing-guide">
            <GuideLink className="inline" href="/guides/mcleod-order-entry">See how dispatchers check orders in McLeod <ArrowUpRight size={16} aria-hidden="true"/></GuideLink>
          </p>
        </div>
      </section>
    </details>
  );
}

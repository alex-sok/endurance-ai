"use client";

import { useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import { plan } from "../case-studies/freight-load-planning/records";

// One parking space per truck. The planner’s count stays fixed between trials.
function Fleet({ count, label }: { count: number; label: string }) {
  const slots = Array.from({ length: Math.max(plan.initial, plan.reference, plan.repeat) });
  return (
    <Stack className="field-fleet" gap={2}>
      <Stack direction="horizontal" hAlign="between" vAlign="center" gap={2}>
        <p>{label}</p><strong>{count} trucks</strong>
      </Stack>
      <svg viewBox="0 0 480 91" aria-hidden="true">
        {slots.map((_, i) =>
          <g key={i} transform={`translate(${i * 30 + 4} 2)`}>
            <path d="M0 0h22v86H0z" className="yard-mark"/>
            {i < count && <use href="#open-deck" className={i >= plan.reference ? "yard-extra" : "yard-truck"} />}
          </g>
        )}
      </svg>
    </Stack>
  );
}

export function FieldTest() {
  const [revised, setRevised] = useState(false);
  return (
    <section id="field-test" className="pm-section" aria-labelledby="study-title">
      <Stack className="pm-width field-story" gap={0}>
        <Stack gap={5} hAlign="start">
          <h2 id="study-title">We were two trucks apart.</h2>
          <p>A freight planner looked at a packing list and counted <strong>{plan.reference} trucks</strong>. Our first draft called for {plan.initial}.</p>
          <p>The planner spotted two incorrect trailer deck heights. We fixed them, revised the instructions and changed the model. On the same list, brainOS came back with {plan.repeat}.</p>
          <p>The planner still had to check what fit on each truck.</p>
          <a className="inline" href="/case-studies/freight-load-planning">See the test and its limits</a>
        </Stack>
        <figure className="yard">
          <svg width="0" height="0" aria-hidden="true">
            <defs>
              <g id="open-deck" stroke="var(--pm-base)" strokeWidth=".7">
                <path d="M4 4h14v80H4zM1 10v7m20-7v7M1 24v5m20-5v5M1 33v5m20-5v5M1 65v6m20-6v6M1 74v6m20-6v6" stroke="var(--pm-steel)" strokeWidth="1.5"/>
                <path d="M3 3q8-3 16 0l1 15-2 2H4l-2-2zM2 22h18v61H2z" fill="currentColor"/>
                <path d="m5 7 12 0 1 5H4z" fill="var(--pm-sheet)"/>
                <path d="M3 15h16M3 24h16M3 39h16M3 41h16M3 57h16M3 59h16M3 78h16" fill="none"/>
                <path d="M4 3v14M4 23v59M7 24v54" stroke="var(--ink)" opacity=".55"/>
              </g>
            </defs>
          </svg>
          <Fleet label="Planner’s count" count={plan.reference}/>
          <Stack role="status" aria-atomic="true" gap={0}>
            <Fleet key={String(revised)} label={revised ? "Revised draft" : "First draft"} count={revised ? plan.repeat : plan.initial}/>
          </Stack>
          <figcaption>
            <button type="button" className="quiet" onClick={() => setRevised(!revised)}>
              {revised ? "Show first draft" : "Show revised draft"}
            </button>
            <small>One shipment, same packing list</small>
          </figcaption>
        </figure>
      </Stack>
      <details className="pm-width field-notes">
        <summary>More from the brokerage</summary>
        <p>Separately, one customer reported drafting a truckload plan in <strong>30 seconds</strong> with brainOS, down from about two hours by hand. We don’t have a time for the review.</p>
        <p>On <GuideLink href="/guides/unbilled-loads">sample load 608</GuideLink>, dispatch has a $200 receipt in a message. The person preparing invoices needs it on the load. Matching it raises the draft invoice from $2,400 to $2,600.</p>
        <Stack as="nav" aria-label="Freight case studies" direction="horizontal" gap={5} wrap="wrap">
          <a className="inline" href="/brain-os/use-cases">Read the dispatch study</a>
          <a className="inline" href="/research/freight-operations">Check the freight data</a>
          <GuideLink className="inline" href="/guides/mcleod-order-entry">Check orders in McLeod</GuideLink>
          <a className="inline" href="/margins/proof">Read the Margins audit</a>
        </Stack>
      </details>
    </section>
  );
}

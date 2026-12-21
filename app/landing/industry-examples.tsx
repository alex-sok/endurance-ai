"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Boxes, DraftingCompass, HardHat, RotateCcw } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { asset } from "@/lib/asset";

const run = 120, onHand = 92, reserved = 12;
const available = onHand - reserved;
const original = 42, issued = 48, counted = 48;

const examples = [
  {
    id: "manufacturing", name: "Manufacturing", icon: Boxes,
    question: "How can a shortage grow when nothing leaves the shelf?",
    setup: `Monday’s run needs ${run} housings. On Friday morning the planner counted ${onHand}. That left a shortage of ${run - onHand}.`,
    action: "Check reservations",
    source: "Production plan",
    records: [
      ["Next run", `${run} housings`],
      ["On the shelf", onHand],
      ["Reserved for another job", reserved],
      ["Available for this run", available],
    ],
    finding: `${run - available} short`,
    answer: `Another job reserved ${reserved} on Friday afternoon. All ${onHand} are still there, but only ${available} are free. Can the planner get ${run - available} more in time?`,
    path: "/use-cases/manufacturing/workflows/production-shortages",
    link: "Follow the parts count",
  },
  {
    id: "construction", name: "Construction", icon: HardHat,
    question: "Six more sets of hardware. Should you add six to the bid?",
    setup: `Friday’s addendum raises the count from ${original} to ${issued}. Which number is in the estimator’s latest takeoff?`,
    action: "Check the takeoff",
    source: "Bid review",
    records: [
      ["Original schedule", `${original} sets`],
      ["Addendum 3", `${issued} sets`],
      ["Latest takeoff", `${counted} sets`],
      ["Sets still to add", issued - counted],
    ],
    finding: "Already counted",
    answer: `The estimator’s latest takeoff already includes all ${counted} sets. Applying the change again would put ${counted + issued - original} in the bid.`,
    path: "/use-cases/construction/workflows/bid-addenda",
    link: "Trace the addendum",
  },
  {
    id: "architecture-firms", name: "Architecture", icon: DraftingCompass,
    question: "Does the new drawing settle the question about door D14?",
    setup: "The door schedule gives one rating. The specification gives another. A revised sheet came in on Friday.",
    action: "Compare the revision",
    source: "Drawing review",
    records: [
      ["Door mark", "D14"],
      ["Earlier rating", "Differs from spec"],
      ["Revised rating", "Matches spec"],
      ["Review comment", "Open"],
    ],
    finding: "Ready for review",
    answer: "The ratings now agree. brainOS shows the design lead both references. The comment stays open until the lead checks them.",
    path: "/use-cases/architecture-firms/workflows/drawing-revision-review",
    link: "Follow the drawing review",
  },
] as const;

function Example({ example }: { example: typeof examples[number] }) {
  const [checked, setChecked] = useState(false);
  const { id, name, icon: Symbol, question, setup, action, source, records, finding, answer, path, link } = example;
  const resultId = id + "-result";
  return (
    <article id={id} aria-labelledby={id + "-title"}>
      <Stack className="pm-art" gap={0}>
        {checked ? (
          <Stack className="pm-window pm-payout" gap={0}>
            <Stack className="pm-bar" direction="horizontal" vAlign="center" gap={2}>
              <Symbol aria-hidden="true"/>{source}<small>Sample</small>
            </Stack>
            <Stack as="dl" gap={0}>
              {records.map(([label,value]) =>
                <Stack key={label} direction="horizontal" hAlign="between" vAlign="center" gap={1}>
                  <dt>{label}</dt><dd>{value}</dd>
                </Stack>)}
            </Stack>
            <Stack paddingInline={5} paddingBlockEnd={3} direction="horizontal" vAlign="center" hAlign="between" gap={1}>
              <strong className="ribbon-label">brainOS</strong>
              <h3>{finding}</h3>
            </Stack>
          </Stack>
        ) : (
          <Stack hAlign="center" paddingInline={6} gap={0}>
            <Image src={asset(`/assets/industry/directory/${id}-model-400.webp`)} className="pm-parts"
              width={400} height={400} unoptimized alt=""/>
          </Stack>
        )}
      </Stack>
      <Stack className="pm-caption" gap={4} hAlign="start" vAlign="between">
        <Stack gap={2}>
          <h3 id={id + "-title"}>{name}</h3>
          <strong>{question}</strong>
          <p id={resultId} role="status" aria-atomic="true">{checked ? answer : setup}</p>
        </Stack>
        <Stack gap={3} hAlign="start">
          <Button type="button" size="lg" className="pm-match" variant="secondary"
            label={checked ? "Reset example" : action}
            icon={<Icon icon={checked ? RotateCcw : ArrowRight} size="sm"/>}
            aria-controls={resultId} aria-label={checked ? "Reset " + name.toLowerCase() + " example" : action}
            onClick={() => setChecked(previous => !previous)}/>
          <GuideLink className="inline" href={path}>{link}</GuideLink>
        </Stack>
      </Stack>
    </article>
  );
}

export function IndustryExamples() {
  return (
    <section className="pm-section" id="brain" aria-labelledby="brain-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="brain-title">AI for everyday operations.</h2>
        <Stack className="pm-intro" gap={2}>
          <p>How much of Monday morning goes into finding out what changed on Friday?</p>
          <p>brainOS brings together the information scattered across your business so your team knows what needs attention.</p>
        </Stack>
        <Stack id="apps" className="pm-grid" gap={0} role="group" aria-label="Try three examples with sample records">
          {examples.map(example => <Example key={example.id} example={example}/>)}
        </Stack>
        <Stack as="nav" className="pm-explore" direction="horizontal" vAlign="center" wrap="wrap" aria-label="Explore more workflows">
          <button data-catalog="" className="inline">Browse all apps</button>
          <GuideLink className="inline" href="/use-cases">Explore all industries</GuideLink>
        </Stack>
      </Stack>
    </section>
  );
}

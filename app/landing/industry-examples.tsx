"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Boxes, DraftingCompass, HardHat, RotateCcw } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { asset } from "@/lib/asset";
import { addenda, drawingReview, shortages } from "@/public/assets/industry-samples.js";

const stock = shortages.run();
const bid = addenda.run();
const drawing = drawingReview.run();
const { requirement: run, onHand, reserved, available, short } = stock.counts;

const examples = [
  {
    id: "manufacturing", app: "shortages", name: "Manufacturing", icon: Boxes,
    question: "How can a shortage grow when nothing leaves the shelf?",
    setup: `Monday’s run needs ${run} housings. On Friday morning the planner counted ${onHand}. That left a shortage of ${run - onHand}.`,
    action: shortages.label,
    source: "Production plan",
    records: [
      ["Next run", `${run} housings`],
      ["On the shelf", onHand],
      ["Reserved for another job", reserved],
      ["Available for this run", available],
    ],
    finding: `${short} short`,
    answer: `Another job reserved ${reserved} on Friday afternoon. ${stock.summary}`,
    path: "/use-cases/manufacturing/workflows/production-shortages",
    link: "Follow the parts count",
  },
  {
    id: "construction", app: "cn-addenda", name: "Construction", icon: HardHat,
    question: "Six more sets of hardware. Should you add six to the bid?",
    setup: addenda.policy,
    action: addenda.label,
    source: "Bid review",
    records: bid.rows.map(([label, value]) => [label, `${value} sets`]),
    finding: "Already counted",
    answer: bid.summary,
    path: "/use-cases/construction/workflows/bid-addenda",
    link: "Trace the addendum",
  },
  {
    id: "architecture-firms", app: "drawing-review", name: "Architecture", icon: DraftingCompass,
    question: "The sheets agree. Can we close the comment on D14?",
    setup: "Friday’s revision changed the door schedule. Check it against the specification.",
    action: drawingReview.label,
    source: "Drawing review",
    records: drawing.rows,
    finding: "Ready for review",
    answer: drawing.summary,
    path: "/use-cases/architecture-firms/workflows/drawing-revision-review",
    link: "Follow the drawing review",
  },
] as const;

function Example({ example }: { example: typeof examples[number] }) {
  const [checked, setChecked] = useState(false);
  const { id, app, name, icon: Symbol, question, setup, action, source, records, finding, answer, path, link } = example;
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
          <Stack direction="horizontal" vAlign="center" wrap="wrap" gap={4}>
            <GuideLink className="inline" href={path}>{link}</GuideLink>
            {checked && <button type="button" className="inline" data-app={app} data-edit-sample="" aria-haspopup="dialog">Change the inputs</button>}
          </Stack>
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
          <GuideLink className="inline" href="/demos">Explore all demos</GuideLink>
        </Stack>
      </Stack>
    </section>
  );
}

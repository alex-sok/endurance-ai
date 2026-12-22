import { useEffect, useEffectEvent, useState } from "react";
import Image from "next/image";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Boxes, DraftingCompass, HardHat, RotateCcw } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { sampleIds, type SampleId } from "./hero-scenes";
import { SampleDiagram } from "./sample-diagrams";
import { asset } from "@/lib/asset";
import { addenda, drawingReview, shortages } from "@/public/assets/industry-samples.js";

const stock = shortages.run();
const bid = addenda.run();
const drawing = drawingReview.run();
const { requirement: run, onHand, reserved, available, short } = stock.counts;

const examples = {
  manufacturing: {
    intro: `The crew counted ${onHand} housings on Friday. Ask brainOS how many are available for Monday’s run.`,
    app: "shortages", name: "Manufacturing", icon: Boxes,
    question: "How can a shortage grow when nothing leaves the shelf?",
    setup: `Monday’s run needs ${run} housings. On Friday morning the planner counted ${onHand}. That left a shortage of ${run - onHand}.`,
    action: shortages.label,
    values: [run, onHand, reserved],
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
  construction: {
    intro: "Friday’s addendum calls for more hardware. Ask brainOS if the estimator has already counted it.",
    app: "cn-addenda", name: "Construction", icon: HardHat,
    question: "Six more sets of hardware. Should you add six to the bid?",
    setup: addenda.policy,
    action: addenda.label,
    values: bid.rows.slice(0, 3).map(([, value]) => value),
    source: "Bid review",
    records: bid.rows.map(([label, value]) => [label, `${value} sets`]),
    finding: "Already counted",
    answer: bid.summary,
    path: "/use-cases/construction/workflows/bid-addenda",
    link: "Trace the addendum",
  },
  "architecture-firms": {
    intro: "Friday’s drawings are in. Ask brainOS what changed for door D14 and what still needs review.",
    app: "drawing-review", name: "Architecture", icon: DraftingCompass,
    question: "The sheets agree. Can we close the comment on D14?",
    setup: "Friday’s revision changed the door schedule. Check it against the specification.",
    action: drawingReview.label,
    values: [],
    source: "Drawing review",
    records: drawing.rows,
    finding: "Ready for review",
    answer: drawing.summary,
    path: "/use-cases/architecture-firms/workflows/drawing-revision-review",
    link: "Follow the drawing review",
  },
} as const;

type PickerProps = { choice: SampleId; onSelect: (id: SampleId) => void };

function Example({ id, choice, onSelect }: PickerProps & { id: SampleId }) {
  const [checked, setChecked] = useState(false);
  const example = examples[id];
  const { app, name, icon: Symbol, question, setup, action, source, records, finding, answer, path, link } = example;
  const resultId = id + "-result";
  return (
    <article id={id} aria-labelledby={id + "-title"} aria-current={choice === id} data-checked={checked}>
      <figure className="example-art">
        <Image src={asset(`/assets/industry/directory/${id}-model-400.webp`)} className="pm-parts"
          width={400} height={400} unoptimized alt=""/>
        {checked && <SampleDiagram id={id} values={example.values}/>}
      </figure>
      <Stack className="pm-caption" gap={4} hAlign="start" vAlign="between">
        <Stack gap={2}>
          <Stack direction="horizontal" hAlign="between" vAlign="center" gap={2}>
            <h3 id={id + "-title"}>{name} sample</h3>
            {checked && <strong className="finding">{finding}</strong>}
          </Stack>
          <strong>{question}</strong>
          <p id={resultId} role="status" aria-atomic="true">{checked ? answer : setup}</p>
          {checked && <details className="proof-sheet">
            <summary><Symbol aria-hidden="true"/>{source} records</summary>
            <dl>
              {records.map(([label, value]) =>
                <Stack key={label} direction="horizontal" hAlign="between" gap={2}><dt>{label}</dt><dd>{value}</dd></Stack>)}
            </dl>
          </details>}
        </Stack>
        <Stack gap={3} hAlign="start">
          <Button type="button" size="lg" className="pm-match" variant="secondary"
            label={checked ? "Reset example" : action}
            icon={<Icon icon={checked ? RotateCcw : ArrowRight} size="sm"/>}
            aria-controls={resultId} aria-label={checked ? "Reset " + name.toLowerCase() + " example" : action}
            onClick={() => {
              onSelect(id);
              setChecked(previous => !previous);
            }}/>
          <Stack direction="horizontal" vAlign="center" wrap="wrap" gap={4}>
            <GuideLink className="inline" href={path}>{link}</GuideLink>
            {checked && <button type="button" className="inline" data-app={app} data-edit-sample="" aria-haspopup="dialog"
              onClick={() => onSelect(id)}>Change the inputs</button>}
          </Stack>
        </Stack>
      </Stack>
    </article>
  );
}

export function WorkflowExamples({ choice, onSelect }: PickerProps) {
  function pickSample(id: SampleId, button: HTMLButtonElement) {
    // Both the introduction and the walkthrough above can change height on phones.
    const top = button.getBoundingClientRect().top;
    onSelect(id);
    requestAnimationFrame(() => {
      if (!button.isConnected) return;
      const shift = button.getBoundingClientRect().top - top;
      if (shift) window.scrollBy({ top: shift, behavior: "instant" });
    });
  }

  const selectLinked = useEffectEvent(onSelect);
  useEffect(() => {
    function followExample() {
      const id = sampleIds.find(item => location.hash === "#" + item);
      if (!id) return;
      selectLinked(id);
      // A deep link may target a panel hidden on small screens.
      if (matchMedia("(max-width: 60rem)").matches)
        document.getElementById("example-picker")?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    followExample();
    window.addEventListener("hashchange", followExample);
    return () => window.removeEventListener("hashchange", followExample);
  }, []);

  return (
    <section className="pm-section" id="workflow-examples" aria-labelledby="workflow-examples-title">
      <Stack className="pm-width" gap={0}>
        <h2 id="workflow-examples-title">How much of Monday morning goes into finding out what changed on Friday?</h2>
        <p className="pm-intro">{examples[choice].intro}</p>
        <Stack id="example-picker" direction="horizontal" gap={0} role="group" aria-label="Choose an industry sample">
          {sampleIds.map(id =>
            <button type="button" key={id} aria-pressed={choice === id} aria-controls={id}
              onClick={event => pickSample(id, event.currentTarget)}>{examples[id].name}</button>)}
        </Stack>
        <Stack id="apps" className="pm-grid" gap={0} role="group" aria-label="Try three examples with sample records">
          {sampleIds.map(id => <Example key={id} id={id} choice={choice} onSelect={onSelect}/>)}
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

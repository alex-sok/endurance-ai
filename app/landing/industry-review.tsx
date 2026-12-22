"use client";

import { useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Stack } from "@astryxdesign/core/Stack";
import { GuideLink } from "@/app/guides/guide-link";
import {
  ArrowRight, ArrowUpRight, Building2, CarFront, ChartNoAxesCombined, Check, CircleDashed,
  Factory, FileCheck2, FileText, HardHat, MoveRight, Paperclip, ReceiptText, RotateCcw,
  Truck, UsersRound, type LucideIcon,
} from "lucide-react";
import type { HeroScene } from "./hero-scenes";
import { examples, type Example } from "./industry-examples";

const symbols = {
  construction: HardHat,
  "real-estate": Building2,
  manufacturing: Factory,
  dealerships: CarFront,
  port: Truck,
};

type Review = {
  example: Example;
  matched: boolean;
  toggle: () => void;
};

function Bar({ icon: Symbol, title, note, tone }: {
  icon: LucideIcon; title: string; note: string; tone?: string;
}) {
  return (
    <header className="pm-bar">
      <Symbol aria-hidden="true"/>{title}<small className={tone}>{note}</small>
    </header>
  );
}

function BillingChart({ matched }: { matched: boolean }) {
  const line = "M0 101L14 98 28 101 42 79 56 82 70 65 84 70 98 60 112 65 126 54 140 62 154 59 168 43 182 42 196 49 210 33 224 37 238 31 252 14 266 23 280 18";
  const last = matched ? 6 : 21;
  return (
    <>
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
      <footer className="pm-dates" aria-hidden="true">{["Mon", "Tue", "Wed", "Thu", "Fri"].map(day => <Stack as="span" key={day}>{day}</Stack>)}</footer>
    </>
  );
}

function Report({ report, matched }: { report: Example["report"]; matched: boolean }) {
  const { initial, increase, total, unit } = report;
  const value = initial + (matched ? increase : 0);
  const format = (n: number) => (unit === "usd" ? "$" : "") + n.toLocaleString("en-US");
  return (
    <Stack className="pm-window pm-report" gap={0}>
      <Bar icon={ChartNoAxesCombined} title={report.title} note="Sample"/>
      {total ? (
        <Stack className="pm-tally" gap={3} hAlign="center" vAlign="center">
          <Stack className="pm-gauge" gap={0} hAlign="center" vAlign="center">
            <svg viewBox="0 0 120 120" fill="none" strokeWidth="5" aria-hidden="true">
              <circle cx="60" cy="60" r="55" stroke="var(--pm-track)"/>
              <circle cx="60" cy="60" r="55" stroke="var(--pm-chart-line)" pathLength="100"
                strokeDasharray="100" strokeDashoffset={100 - 100 * value / total} transform="rotate(-90 60 60)"/>
            </svg>
            <strong className="pm-amount">{format(value)}</strong>
            <p>of {format(total)}</p>
          </Stack>
          <p>{report.label}</p>
        </Stack>
      ) : (
        <Stack className="pm-report-body" gap={0}>
          <p>{report.label}</p>
          <Stack className="pm-amount" direction="horizontal" vAlign="center" gap={0}>
            {format(value)}
            {matched && <strong className="pm-delta">+{format(increase)}</strong>}
          </Stack>
          <BillingChart matched={matched}/>
        </Stack>
      )}
    </Stack>
  );
}

function MatchButton({ example, matched, toggle }: Review) {
  return (
    <Button className="pm-match" type="button" size="lg"
      variant={matched ? "secondary" : "primary"}
      icon={<Icon icon={matched ? RotateCcw : Paperclip} size="sm"/>}
      label={matched ? "Reset example" : example.action}
      onClick={toggle}/>
  );
}

function Checklist({ icon, ...review }: Review & { icon: LucideIcon }) {
  const { example, matched } = review;
  const complete = matched && (!example.report.total || example.report.initial + example.report.increase === example.report.total);
  return (
    <Stack className="pm-window pm-checklist" gap={0}>
      <Bar icon={icon} title={example.record} note={example.status[matched ? 1 : 0]}
        tone={complete ? "pm-cleared" : "pm-pending"}/>
      <ul>
        {example.checks.map(check => <li key={check}><Check/>{check}</li>)}
        <li>{matched ? <Check/> : <CircleDashed className="pm-hold"/>}
          {example.document.title}{matched && " matched"}
        </li>
      </ul>
      <MatchButton {...review}/>
    </Stack>
  );
}

function Thread({ example, matched }: Review) {
  const { chat, captions, document } = example;
  return (
    <Stack className="pm-window pm-thread" gap={0}>
      <Bar icon={UsersRound} title={chat.team} note="3 members"/>
      <Stack className="pm-conversation" data-matched={matched}>
        <Stack direction="horizontal">
          <Stack as="span" className="pm-face" aria-hidden="true">JR</Stack>
          <section><strong>Jon</strong><small>{captions[1][0]}</small><p>{chat.ask}</p></section>
        </Stack>
        <Stack direction="horizontal">
          <Stack as="span" className="pm-face" aria-hidden="true">MA</Stack>
          <section>
            <strong>Maya</strong><small>{captions[2][0]}</small>
            <p>{matched ? chat.confirmed : chat.reply}</p>
            <Stack as="span" className="pm-attachment" direction="horizontal" vAlign="center">
              <FileText/>{document.file}{matched && <Check/>}
            </Stack>
          </section>
        </Stack>
      </Stack>
    </Stack>
  );
}

function Manifest({ step, select, app, ...review }: Review & {
  step: number; select: (index: number) => void; app: string;
}) {
  const { example, matched } = review;
  const { proof, document, result } = example;
  const [headline, explanation] = matched ? example.resolved : example.answer;
  if (step === 0) return (
    <section className="pm-answer">
      <p className="pm-ask">{example.question}</p>
      <h3>
        <Stack as="span" direction="horizontal" vAlign="center" className="pm-answer-name ribbon-label">brainOS</Stack>
        {headline}
      </h3>
      <p>{explanation}</p>
      <Stack className="pm-sources" direction="horizontal" wrap="wrap">
        <button onClick={() => select(1)}><FileCheck2/>{proof.title}</button>
        <button onClick={() => select(2)}><ReceiptText/>{document.title}</button>
      </Stack>
      <button className="pm-link" onClick={() => select(3)}>View {result.title.toLowerCase()} <ArrowRight/></button>
    </section>
  );

  const Symbol = [FileCheck2, ReceiptText, FileText][step - 1];
  const rows = step === 1 ? proof.fields : step === 2 ? [
    ["File", document.file], ...document.fields, ["Status", matched ? "Matched" : "Awaiting match"],
  ] : result.rows;
  return (
    <section className="pm-record">
      <header className="pm-record-title"><Symbol/><h3>{[proof, document, result][step - 1].title}</h3></header>
      {step === 1 && proof.route && (
        <p className="pm-route">{proof.route[0]}<MoveRight/>{proof.route[1]}</p>
      )}
      <dl>
        {rows.map(([name, value, after]) => (
          <Stack key={name} direction="horizontal" hAlign="between" vAlign="center">
            <dt>{name}</dt><dd>{matched && after ? after : value}</dd>
          </Stack>
        ))}
      </dl>
      {step === 1 && <button className="pm-link" onClick={() => select(2)}>Review {document.title.toLowerCase()} <ArrowRight/></button>}
      {step === 2 && (
        <Stack className="pm-record-actions" direction="horizontal" vAlign="center" wrap="wrap">
          <MatchButton {...review}/>
          {matched && <button className="pm-link" onClick={() => select(3)}>View {result.title.toLowerCase()} <ArrowRight/></button>}
        </Stack>
      )}
      {step === 3 && (
        <>
          {!matched && <button className="pm-link" onClick={() => select(2)}>{example.action} <ArrowRight/></button>}
          <button className="pm-link" data-app={app}>{result.appLabel} <ArrowUpRight/></button>
        </>
      )}
    </section>
  );
}

export function IndustryReview({ scene, step, onStep, onInteract }: {
  scene: HeroScene; step: number; onStep: (index: number) => void; onInteract: () => void;
}) {
  const { id, name, app, href, demo } = scene;
  const example = examples[id];
  const [matches, setMatches] = useState<Partial<Record<HeroScene["id"], boolean>>>({});
  const matched = matches[id] ?? false;
  const review = { example, matched, toggle: () => setMatches(previous => ({ ...previous, [id]: !previous[id] })) };
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const select = (index: number) => {
    onStep(index);
    const button = controls.current[index];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  const panels = [
    <Report key={id} report={example.report} matched={matched}/>,
    <Checklist key="checklist" icon={symbols[id]} {...review}/>,
    <Thread key="thread" {...review}/>,
  ];

  return (
    <>
      <section className="pm-section" id="brain" aria-labelledby="brain-title"
        onFocus={onInteract} onPointerDown={onInteract}>
        <Stack className="pm-width" gap={0}>
          <Stack as="header" className="pm-example-head" direction="horizontal" hAlign="between" vAlign="start" gap={3}>
            <Stack gap={0}>
              <h2 id="brain-title">{matched ? example.resolved[0] : example.title}</h2>
              <p className="pm-intro">{matched ? example.resolved[1] : example.intro}</p>
            </Stack>
            <button type="button" className="inline pm-open-demo" aria-label={"Open " + name + " demo"} aria-haspopup="dialog"
              data-demo={demo?.id} data-page={demo?.page} data-app={demo ? undefined : app}>
              Open demo <ArrowUpRight aria-hidden="true"/>
            </button>
          </Stack>
          <Stack className="pm-grid" role="group" aria-label={name + " example with sample data"} gap={0}>
            {example.captions.map(([title, copy], i) => (
              <article key={i}>
                <Stack className="pm-art" gap={0}>{panels[i]}</Stack>
                <footer className="pm-caption"><h3>{title}</h3><p>{copy}</p></footer>
              </article>
            ))}
          </Stack>
          <p className="sr-only" role="status" key={id}>
            {example.record}. {matched ? example.resolved[0] : example.status[0]}
          </p>
        </Stack>
      </section>
      <section className="pm-section" id="product" aria-labelledby="connections-title"
        onFocus={onInteract} onPointerDown={onInteract}>
        <Stack className="pm-width" gap={0}>
          <h2 id="connections-title">{example.question}</h2>
          <p className="pm-intro">{example.description}</p>
          <Stack className="pm-connect" id="how-it-works" tabIndex={-1} gap={0}>
            <Stack className="pm-tabs" role="tablist" aria-label={"Review " + example.record} gap={0}>
              {example.tabs.map(([title, copy, short], i) =>
                <button key={i} id={"review-" + i} role="tab" aria-selected={i === step}
                  aria-controls="load-review" ref={el => { controls.current[i] = el; }}
                  tabIndex={step === i ? 0 : -1} onClick={() => onStep(i)}
                  onKeyDown={e => {
                    const count = example.tabs.length;
                    const next = ({ ArrowDown:i+1, ArrowRight:i+1, ArrowUp:i-1, ArrowLeft:i-1,
                      Home:0, End:count-1 } as Record<string, number>)[e.key];
                    if (next === undefined) return;
                    e.preventDefault();
                    select((next + count) % count);
                  }}>
                  <strong>{title}</strong><Stack as="span">{copy}</Stack><b>{short}</b>
                </button>)}
            </Stack>
            <Stack className="pm-stage" role="tabpanel" id="load-review" aria-labelledby={"review-" + step} tabIndex={0}>
              <Stack className="pm-window pm-workspace" gap={0}>
                <Bar icon={symbols[id]} title={example.record} note="Sample data"/>
                <Stack key={step} className="pm-view" gap={0}>
                  <Manifest step={step} select={select} app={app ?? "billing"} {...review}/>
                </Stack>
              </Stack>
            </Stack>
          </Stack>
          <p className="pm-billing-guide">
            <GuideLink className="inline" href={href === "#how-it-works" ? "/guides/unbilled-loads" : href}>
              {example.result.guide} <ArrowUpRight size={16} aria-hidden="true"/>
            </GuideLink>
            {" · "}<a className="inline" href={"#decision-" + id}>Check the answer</a>
          </p>
        </Stack>
      </section>
    </>
  );
}

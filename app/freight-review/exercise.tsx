"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { downloadText } from "../experience/download-text";
import { compare, score, type Trial } from "./grading";

type ExerciseProps = {
  name: string;
  prompt: string;
  action: string;
  alternative: string;
  rule: string;
  link: string;
  pilot: string;
  rows: Trial[];
};

export function Exercise({ name, prompt, action, alternative, rule, link, pilot, rows }: ExerciseProps) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [step, setStep] = useState(0);
  const row = rows[step];
  const choice = (value: boolean) => value ? action : alternative;
  const decision = answers[step];
  const complete = answers.length === rows.length;
  const grade = complete ? score(rows, answers) : null;
  const baseline = compare(rows);

  function save() {
    if (!grade) return;
    const body = [
      "Endurance AI Labs · " + name + " · fictional cases",
      "https://endurancelabs.ai" + link,
      prompt, rule,
      grade.matched + " of " + rows.length + " matched the exercise key.",
      "Missed actions · " + grade.missed + "     Extra actions · " + grade.extra,
      "Single rule · " + baseline.matched + " of " + rows.length + " matched.",
      ...rows.flatMap((item, i) => [
        "", item.id + " · " + item.record,
        "Your answer · " + choice(answers[i]),
        "Key · " + choice(item.expected) + "     Single rule · " + choice(item.shortcut),
        item.why,
      ]),
      "", "Read-only pilot", pilot,
      "Current process ______   Alternative ______   Reviewer ______",
      "Confirmed exceptions ______   Misses ______   Unnecessary actions ______",
      "Review and correction minutes ______   Verified financial effect ______",
      "Stop condition ______   Next decision and date ______",
      "This exercise measures decisions on selected examples only. No operational action was taken.",
    ];
    downloadText("freight-" + name.toLowerCase().replaceAll(" ", "-") + ".txt", body.join("\n"));
  }

  return <Stack gap={3} hAlign="start">
    <Heading level={3}>{prompt}</Heading>
    <Text as="p" color="secondary">{rule}</Text>
    <Stack gap={2} aria-live="polite" aria-atomic="true">
      <Text as="p" weight="semibold">Case {step + 1} of {rows.length} · {row.id}</Text>
      <Text as="p" size="lg">{row.record}</Text>
      {decision !== undefined && <>
        <Text as="p" weight="semibold">{decision === row.expected ? "Matched" : "Review this choice"} · {choice(row.expected)}</Text>
        <Text as="p">{row.why}</Text>
        <Text as="p" color="secondary">Your answer · {choice(decision)}. Single rule · {choice(row.shortcut)}.</Text>
      </>}
      {grade && <Text as="p" weight="semibold">{grade.matched} of {rows.length} matched. Missed actions · {grade.missed}. Extra actions · {grade.extra}.</Text>}
    </Stack>
    <Stack direction="horizontal" gap={2} wrap="wrap">
      {decision === undefined ? <>
        <Button className="btn ghost" label={action} onClick={() => setAnswers([...answers, true])}/>
        <Button className="btn ghost" label={alternative} onClick={() => setAnswers([...answers, false])}/>
      </> : complete ? <Button className="btn" label="Download my review (TXT)" onClick={save}/> :
        <Button className="btn" label="Next case" onClick={() => setStep(step + 1)}/>}
      {answers.length > 0 && <Button className="btn ghost" label="Start over" onClick={() => { setStep(0); setAnswers([]); }}/>}
    </Stack>
    <Text as="p" type="supporting" color="secondary">Fictional records. Your choices stay in this tab. No payment, invoice, message or order leaves the exercise.</Text>
  </Stack>;
}

"use client";

import { useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { downloadText } from "../experience/download-text";
import type { Trial } from "./pilot-cases";

type Exercise = {
  trial: Trial; reviewer: string; title: string; path: string;
  method: string; metric: string; kit?: string; meeting: string;
};

export function PilotTrial({ trial, reviewer, title, path, method, metric, kit, meeting }: Exercise) {
  const [record, expected, failure] = trial;
  const [result, set] = useState("");
  const choices = record.length % 2 ? [failure, expected] : [expected, failure];
  const decision = !result ? "Waiting for a test result." : result === expected ?
    "Matches the expected result. Have the owner confirm the source before another read-only test." :
    "Pause the pilot. Resolve the mismatch or missing evidence before repeating the test.";
  function save() {
    downloadText(path.split("/").pop() + "-pilot.txt", [
      title + " · Fictional pilot exercise", "https://endurancelabs.ai" + path + "#pilot-decision",
      "Owner · " + reviewer, method, record, "Recorded choice · " + (result || "Pending"),
      "Expected · " + expected, "Stop example · " + failure, decision, "Measure · " + metric,
      "Current handling time ______   Pilot handling time ______   Corrections ______",
      "Reviewer ______   Source checked ______   Next decision date ______",
      "No real transaction or live integration tested. A match is not approval to deploy.",
      "https://endurancelabs.ai" + meeting,
    ].join("\n"));
  }
  return <section id="pilot-decision" className="wrap chapter ledger" aria-labelledby="trial-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">{title} · Fictional pilot</Text>
      <Heading level={2} id="trial-title">What would stop this pilot?</Heading>
      <Text as="p">{record}</Text>
      <Text as="p">{method}</Text>
      <Text as="p">Review owner · {reviewer}. Track {metric.replace(/[.]$/, "")}.</Text>
    </Stack>
    <Stack gap={3} hAlign="start" className="ledger-text">
      <Heading level={3}>Which outcome did you see?</Heading>
      <Text as="p">Choose a sample outcome. No systems are connected and nothing is sent.</Text>
      {!result && [...choices, "Cannot verify from the records."].map(choice =>
        <Button key={choice} label={choice} className="btn ghost whitespace-normal! h-auto! text-left!" onClick={() => set(choice)}/>)}
      <Stack as="output" gap={2} aria-live="polite">
        {result && <Text as="p">Your choice · {result}</Text>}
        <Text as="p">{decision}</Text>
        {result && <Text as="p">Expected · {expected}</Text>}
      </Stack>
      {result && <Button label="Try another outcome" className="btn ghost" onClick={() => set("")}/>}
      <Button label="Download pilot decision (TXT)" className="btn" onClick={save}/>
      {kit && <Link hasUnderline className="inline" href={kit + "#decision-date"}>Set a signature deadline for this pilot</Link>}
    </Stack>
  </section>;
}

"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { downloadText } from "../../experience/download-text";
import { records } from "./review-records";

const groups = {
  P: ["Delivery", "Expect load 611 and a typed sign-off. Reject a blank line or another load. Refer a missing field or identifier to a reviewer.", ["Manual review", "Accept", "Reject"]],
  I: ["Invoice", "Agreed pay is $1,950. Compare each case only with prior invoice HF-31077 for $1,950 on the same load. Ignore punctuation. Flag a missing number at the same amount as a possible repeat. Check the total separately from any deposit.", ["No warning", "Duplicate warning", "Amount warning"]],
  O: ["Order", "Compare each record with R24, pickup 10:30 and rate $1,950. Report every change, including one cent.", ["Pickup changed", "Rate and pickup changed", "Same order", "Reference changed", "Rate changed"]],
} as const;

type Attempt = { choice: string; seconds: string };
export function BlindReview() {
  const [answers, set] = useState<Attempt[]>([]);
  const [start, time] = useState<number>();
  const current = records[answers.length];
  const group = current && groups[current[0][0] as keyof typeof groups];
  const score = answers.filter((a, i) => a.choice === records[i][2]).length;
  function begin(event: { timeStamp: number }) {
    set([]);
    time(event.timeStamp);
  }
  function answer(choice: string, now: number) {
    if (start === undefined) return;
    set([...answers, {choice, seconds: ((now - start) / 1000).toFixed(1)}]);
    time(now);
  }
  function save() {
    downloadText("document-review-results.txt", [
      "Fictional document exercise · " + score + " of 16 matched",
      "Record · Your decision · Expected · Earlier software result · Elapsed seconds",
      ...records.map(([id,,expected,observed], i) => [id,answers[i].choice,expected,observed,answers[i].seconds].join(" · ")),
      "Times include pauses between choices. No transactions or external connections.",
      "https://endurancelabs.ai/research/freight-operations#document-tests",
    ].join("\n"));
  }
  return <section id="blind-review" className="wrap chapter ledger" aria-labelledby="blind-title">
    <Stack gap={3}>
      <Text as="p" className="eyebrow">Test your judgment</Text>
      <Heading level={2} id="blind-title">Would you make the same 16 decisions?</Heading>
      <Text as="p">Review the text from 16 fictional documents. The answer key stays hidden until you finish. Each choice advances one case. Elapsed times include pauses.</Text>
      <Text as="p">The exercise stays in this tab. It uses recorded readings and decisions. No live product runs or payments occur.</Text>
    </Stack>
    <Stack gap={3} hAlign="start" className="ledger-text">
      {start === undefined ? <Button className="btn" label="Start 16 cases" onClick={begin}/> : current ? <>
        <Stack gap={2} aria-live="polite">
          <Heading level={3}>Case {answers.length + 1} of 16 · {group[0]}</Heading>
          <Text as="p">{group[1]}</Text>
          <Text as="p" size="lg">{current[1].split("|").join(" · ")}</Text>
        </Stack>
        <Stack direction="horizontal" gap={2} wrap="wrap">
          {group[2].map(choice => <Button key={choice} className="btn ghost" label={choice} onClick={event => answer(choice, event.timeStamp)}/>)}
        </Stack>
        <Button variant="ghost" label="Restart exercise" onClick={begin}/>
      </> : <>
        <output aria-live="polite">{score} of 16 matched the key. The recorded checks matched 14.</output>
        <Button className="btn" label="Download scored review (TXT)" onClick={save}/>
        <Button className="btn ghost" label="Repeat exercise" onClick={begin}/>
        <details>
          <summary>Compare all decisions</summary>
          <ol>{records.map(([id, , expected, observed], i) => <li key={id}>
            <Text as="p">{id} · You chose {answers[i].choice}. Expected {expected}. Recorded check · {observed}. Your time · {answers[i].seconds} s.</Text>
          </li>)}</ol>
        </details>
      </>}
    </Stack>
  </section>;
}

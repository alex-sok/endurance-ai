"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Stack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Link } from "@astryxdesign/core/Link";
import { downloadText } from "../experience/download-text";
import { count, economics, fields, keys, sampleFor, thresholdText, usd, valueOf, volumeMemo, type Workload } from "./volume";

export function VolumeReview({ workload, title, path }: { workload: Workload; title: string; path: string }) {
  const original = sampleFor(workload);
  const [input, set] = useState(original);
  const unit = workload[1];
  const result = economics(input);
  const sample = keys.every(k => input[k] === original[k]);
  function save() {
    const body = volumeMemo(title, path, unit, input);
    if (body) downloadText(path.split("/").pop() + "-volume.txt", body);
  }
  function group(from: number, to: number) {
    return keys.slice(from, to).map(k => {
      const [label, min, max, money] = fields[k];
      const message = money ? "Enter $0 to $" + count(max) + " with up to two decimal places." :
        "Enter a whole number from " + min + " to " + count(max) + ".";
      return <TextInput key={k} label={label} value={input[k]} inputMode={money ? "decimal" : "numeric"}
        onChange={v => set({ ...input, [k]: v })}
        status={valueOf(k, input[k]) === null ? { type: "error", message } : undefined}/>;
    });
  }
  return <section className="wrap chapter ledger" id="break-even-volume" aria-labelledby="volume-title">
    <Stack gap={3}>
      <Text as="p" className="eyebrow">{title} · Year one</Text>
      <Heading level={2} id="volume-title">At what volume does this pay for itself?</Heading>
      <Text as="p">This separate model starts with the worked example. Count {unit} as cases. Use the extra costs above your current process and include review and corrections in both times.</Text>
      <Text as="p">The first site starts now. Other sites start together after the delay. Charge shared setup once and monthly fees only while each site is active.</Text>
      <Stack gap={2}>
        {group(0, 4)}
        {group(8, 9)}
        <details>
          <summary>Setup, sites and rollout timing</summary>
          <Stack gap={2}>{group(4, 8)}</Stack>
        </details>
        <details>
          <summary>Errors and unrecovered costs</summary>
          <Stack gap={2}>{group(9, 12)}</Stack>
        </details>
      </Stack>
    </Stack>
    <Stack gap={3} hAlign="start" className="ledger-text">
      <Text as="p" className="eyebrow">{sample ? "Fictional inputs · USD" : "Edited assumptions · USD"}</Text>
      <Stack as="output" aria-live="polite" gap={2}>
        {result ? <>
          <Text as="p" size="lg">{thresholdText(result, unit)}</Text>
          <Text as="p">{count(result.cases)} cases across {count(result.active)} active site-months. Net first-year value is {usd(result.net)} after {usd(result.cost)} in fees and setup.</Text>
          <Text as="p">Change in available hours · {count(result.hours)}. Staff time value · {usd(result.labor)}. Expected loss reduction · {usd(result.loss)}.</Text>
          <Text as="p">Maximum extra fee per active site per month · {result.cap === null ? "Over budget even at zero" : usd(result.cap)}.</Text>
          <Text as="p">Downside value · {usd(result.downside)}. {result.decision}</Text>
        </> : <Text as="p">Check the inputs, including setup and errors. Reduce very large totals before exporting.</Text>}
      </Stack>
      <Text as="p">The downside keeps 80% of any time saved and assumes no improvement in errors. Extra time or errors still count in full.</Text>
      <Text as="p">Value per case equals minutes saved × hourly cost ÷ 60 plus avoided misses per 1,000 × loss ÷ 1,000. Divide the added first-year cost by that value and by active site-months. Round up to whole cases.</Text>
      <Text as="p">Record payroll reductions separately. Time freed, bills collected earlier and amounts under review do not establish cash savings. Confirm prices in writing.</Text>
      <Button className="btn" isDisabled={!result} onClick={save} label="Download volume review (TXT)"/>
      <Button className="btn ghost" onClick={() => set(original)} label="Restore volume example"/>
      <Link className="inline" hasUnderline href="/tools/ai-agent-roi#quotes">Compare two written quotes</Link>
    </Stack>
  </section>;
}

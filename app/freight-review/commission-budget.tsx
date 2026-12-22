"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { downloadText } from "../experience/download-text";
import { caveat, commissionCase, example, labels, keys } from "./commission-case";

export function CommissionBudget({ booking }: { booking: string }) {
  const [inputs, set] = useState(example);
  const result = commissionCase(inputs);
  function save() {
    if (!result.lines) return;
    downloadText("commission-business-case.txt", [
      "Margins · First-year commission review · USD",
      "https://endurancelabs.ai/workflows/commission-reconciliation#commission-budget",
      ...keys.map(k => labels[k] + " · " + inputs[k]), "", ...result.lines, "", caveat,
      "Payroll reviewer ______   Evidence for cash benefit ______   Quote date ______",
      "Approved first-year fees ______   Written credits and conditions ______",
      "https://endurancelabs.ai" + booking,
    ].join("\n"));
  }
  return <section id="commission-budget" className="wrap chapter ledger">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>How many payroll hours would cover Margins?</Heading>
      <Text as="p" size="lg">At 60 weekly payees and $40 an hour, a team would need to free 20.44 hours per week to cover a $33,000 subscription and $9,500 implementation over 52 weeks. This example assumes zero cash benefit and no credits.</Text>
      <Text as="p">Time the same pay run twice. Include investigating exceptions, fixing splits and producing corrected statements. Count people paid in the run, even when each earns several commissions.</Text>
      <Link hasUnderline href="/margins/pricing">Check the payee bands and written terms</Link>
      <Link hasUnderline href={booking}>Discuss a parallel pay run</Link>
    </Stack>
    <Stack gap={3}>
      {keys.map(k => <TextInput key={k} inputMode={k === "payees" ? "numeric" : "decimal"}
        label={labels[k]} value={inputs[k]} onChange={value => set({ ...inputs, [k]: value })}/>)}
      <Stack gap={1} aria-live="polite">
        {result.lines?.map(line => <Text as="p" key={line}>{line}</Text>)}
        {result.issue && <Text as="p">{result.issue}</Text>}
      </Stack>
      <Text as="p" color="secondary">{caveat}</Text>
      <Stack direction="horizontal" gap={2} wrap="wrap">
        <Button className="btn" label="Download payroll estimate (TXT)" isDisabled={!result.lines} onClick={save}/>
        <Button className="btn ghost" label="Restore payroll example" onClick={() => set(example)}/>
      </Stack>
    </Stack>
  </section>;
}

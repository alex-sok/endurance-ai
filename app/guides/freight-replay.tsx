"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { checkCopy, runCheck, type Check } from "./freight-checks";

export function FreightReplay({ check }: { check: Check }) {
  const [change, setChange] = useState(false);
  const copy = checkCopy[check];
  const file = check === "signatures" ? "billing" : check;
  const baseline = runCheck(check);
  const results = change ? runCheck(check, true) : baseline;
  return <section className="wrap chapter ledger" id="replay" aria-labelledby="replay-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Fictional records · December 21, 2026</Text>
      <Heading level={2} id="replay-title">{copy.title}</Heading>
      <Text as="p" size="lg">{copy.limit}</Text>
      <Link hasUnderline href={"/resources/freight-tests/" + file + ".csv"} download>Download inputs (CSV)</Link>
      <Link hasUnderline href="/resources/freight-tests/results.csv" download>Download all four tests and results (CSV)</Link>
    </Stack>
    <Stack gap={4} hAlign="start" className="ledger-text">
      <Stack gap={3} aria-live="polite" aria-atomic="true">
        <Heading level={3}>{change ? copy.change : "Original results"}</Heading>
        {results.map(({ id, decision }, index) =>
          <Text as="p" key={id}><strong>{id}</strong> · {decision}
            {decision !== baseline[index].decision && <> (previously {baseline[index].decision.toLowerCase()})</>}
          </Text>)}
      </Stack>
      <Button size="sm" className="btn" label={change ? "Restore original records" : copy.change}
        onClick={() => setChange(current => !current)}/>
      <Link hasUnderline href="/research/freight-operations#tests">Compare the four checks and their limits</Link>
    </Stack>
  </section>;
}

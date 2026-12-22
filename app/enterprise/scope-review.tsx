"use client";

import { useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { downloadText } from "../experience/download-text";
import { basis, exclusions, scopeSample, scopeCosts, scopeLines, scopeBrief } from "./scope-model";

export function ScopeReview({ pricing, meeting }: { pricing?: boolean; meeting: string }) {
  const [input,set] = useState(scopeSample);
  const result = scopeCosts(input);
  function save() {
    const text = scopeBrief(input);
    if (text) downloadText("two-location-review.txt",text);
  }
  return <section id="enterprise-scope" className="wrap chapter ledger" aria-labelledby="scope-title">
    <Stack gap={3}>
      <Text as="p" className="eyebrow">Enterprise planning · Example only</Text>
      <Heading level={2} id="scope-title">{pricing ? "What changes the cost of a second location?" : "Can one team serve both locations?"}</Heading>
      <Text as="p">{pricing ? "A shared integration can reduce duplicate setup. Site onboarding, monthly minimums and running two processes during the transition can still raise costs." :
        "Try one hub if both locations share a system and permissions. Use a staged rollout when teams have separate ledgers, approval chains or access boundaries."}</Text>
      <Text as="p">{basis}</Text>
      <TextInput label="Monthly tasks at each location" inputMode="numeric" value={input.cases} onChange={cases => set({...input,cases})}/>
      <TextInput label="Months before the second site starts" inputMode="numeric" value={input.delay} onChange={delay => set({...input,delay})}/>
      <Stack as="output" aria-live="polite" gap={2}>
        {result ? scopeLines(result).map((line,i) => <Text as="p" key={i}>{line}</Text>) :
          <Text as="p">Enter 1 to 1,000,000 whole tasks and 0 to 11 whole months.</Text>}
      </Stack>
      <Stack gap={2} hAlign="start">
        <Button label="Download scope review (TXT)" className="btn" onClick={save} isDisabled={!result}/>
        <Button label="Restore scope example" className="btn ghost" onClick={() => set(scopeSample)}/>
      </Stack>
    </Stack>
    <Stack className="ledger-text" gap={3} hAlign="start">
      <Heading level={3}>What should finance confirm?</Heading>
      <Text as="p">{exclusions}</Text>
      <Text as="p">Keep estimated usage and optional sites separate from the signed minimum. If only the first site is committed, exclude the second site until approved. For Margins, confirm each credit separately in the written quote.</Text>
      <Heading level={3}>What should IT bring?</Heading>
      <Text as="p">List each software edition, the records a reviewer can read, who can approve a write and how to stop access. Check retention and audit logs. Leave credentials and customer files out of the request.</Text>
      <Heading level={3}>When should the second site start?</Heading>
      <Text as="p">Set a security decision and budget date before signing. Ask the second site to replay one rejected task and one duplicate in read-only mode. Pause expansion if records cross sites or the reviewer cannot trace the decision.</Text>
      <Link hasUnderline className="inline" href="/enterprise#decision-date">Work back from a signature date</Link>
      <Link hasUnderline className="inline" href="/tools/ai-agent-roi#quotes">Compare written quotes and downside costs</Link>
      <Link className="btn" href={meeting}>Plan a two-location rollout</Link>
    </Stack>
  </section>;
}

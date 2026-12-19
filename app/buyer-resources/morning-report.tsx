"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function MorningReport() {
  const [nextDay, setNextDay] = useState(false);
  return <section className="wrap chapter ledger" id="morning-report">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>Who needs a POD reminder this morning?</Heading>
      <Text as="p" size="lg">One brokerage follows up when more than three days have passed since delivery and no POD is on file. Try that rule on three fictional loads before sending any email.</Text>
      <Link className="inline" hasUnderline href="/brain-os/use-cases#missing-pod">Read the brokerage’s approval process</Link>
      <Link className="inline" hasUnderline href="/resources/missing-pod-report.csv" download>Download the sample loads (CSV)</Link>
    </Stack>
    <Stack gap={4} className="ledger-text" hAlign="start">
      <Stack gap={3} aria-live="polite" aria-atomic="true">
        <Heading level={3}>{nextDay ? "Tuesday · 2 overdue PODs" : "Monday · 1 overdue POD"}</Heading>
        <Text as="p">Load 812 · Carrier A · {nextDay ? 6 : 5} days since delivery. No POD. Check for an earlier request before asking the carrier for a signed copy.</Text>
        <Text as="p">Load 813 · Carrier B · {nextDay
          ? "4 days since delivery. Still no POD. Add Carrier B to the follow-up list."
          : "3 days since delivery. No POD. Wait until tomorrow’s check."}</Text>
        <Text as="p">Load 814 · Carrier C · Signed POD on file. Leave it off the reminder list.</Text>
      </Stack>
      <Button className="btn" size="sm" label={nextDay ? "Return to Monday" : "Advance to Tuesday"} onClick={() => setNextDay(!nextDay)}/>
      <Text as="p" color="secondary">This example sends no messages. A file on record can still lack a signature. Test partial files separately. The deployment evidence does not establish automatic signature checks or an invoice block.</Text>
    </Stack>
  </section>;
}

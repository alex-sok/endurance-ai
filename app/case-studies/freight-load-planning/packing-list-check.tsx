"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function PackingListCheck() {
  const [corrected, setCorrected] = useState(false);
  return <section id="packing-list" className="wrap chapter ledger">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>Which crate did the draft miss?</Heading>
      <Text as="p" size="lg">Give a planner or a software vendor the same four pieces. Ask for a draft by trailer and check every piece ID against the packing list.</Text>
      <Link className="inline" hasUnderline download href="/resources/open-deck-packing-list.csv">Download the sample packing list (CSV)</Link>
      <Text as="p" color="secondary">This fictional exercise is separate from the shipment above. It illustrates a review step. A planner must still verify the equipment and loading constraints.</Text>
    </Stack>
    <Stack gap={4} className="ledger-text" hAlign="start">
      <Heading level={3}>Four crates · 7,000 lb</Heading>
      <Text as="p">Crates A and C weigh 1,800 and 2,800 lb. B and D each weigh 1,200 lb, but D is taller. Swapping them changes the cargo without changing the total.</Text>
      <Stack gap={2} aria-live="polite" aria-atomic="true">
        <Text as="p" weight="semibold">Flatbed draft · A and B · 3,000 lb</Text>
        <Text as="p" weight="semibold">Step deck draft · C and {corrected ? "D" : "B"} · 4,000 lb</Text>
        <Text as="p">{corrected
          ? "Each crate appears once. The total is still 7,000 lb. Have the planner check D’s height on the proposed deck before accepting the draft."
          : "The draft assigns B twice and leaves D behind. Both truck weights add up correctly. The piece IDs reveal the error."}</Text>
      </Stack>
      <Button className="btn" size="sm" label={corrected ? "Reset the draft" : "Replace the second B with D"} onClick={() => setCorrected(!corrected)}/>
    </Stack>
  </section>;
}

"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { downloadText } from "../experience/download-text";
import { evidence, fields, handoff, resolveShipment, startingFile, terms } from "./shipment";

export function ShipmentDemo() {
  const [input, change] = useState(startingFile);
  const result = resolveShipment(input);
  return <section id="shipment-941" className="wrap chapter ledger" aria-labelledby="order-title">
    <Stack gap={4} hAlign="start">
      <Text as="p" className="eyebrow">Fictional order 941 · Provider EAST</Text>
      <Heading level={2} id="order-title">What changes if the carrier revises its bill?</Heading>
      <Text as="p">{terms}</Text>
      <Text as="p">Try approving the $130 revision. Then match the receipt. The first change affects payroll. The second adds $150 to each side of the load.</Text>
      <Stack gap={3}>
        {fields.map(k => <CheckboxInput key={k} value={input[k]} label={evidence[k]}
          onChange={checked => change(previous => ({ ...previous, [k]: checked }))}/>)}
      </Stack>
      <Button className="btn ghost" label="Restore order 941" onClick={() => change(startingFile)}/>
    </Stack>
    <Stack gap={4} className="ledger-text" hAlign="start">
      <Heading level={3}>Broker and 3PL review</Heading>
      <Stack gap={2} aria-live="polite">
        <Text as="p">{result.dispatch}</Text>
        <Text as="p">{result.delivery}</Text>
        <Text as="p">{result.billing}</Text>
        <Text as="p">{result.payable}</Text>
        <Text as="p">{result.payroll}</Text>
      </Stack>
      <Heading level={3}>What the 4PL receives</Heading>
      <Text as="p">{result.oversight.join(" · ")}</Text>
      <Text as="p" color="secondary">This sample handoff includes status and space for an owner and a reference. It omits carrier prices and broker pay. Nothing is sent.</Text>
      <Button className="btn" label="Download 4PL handoff (TXT)" onClick={() => downloadText("4pl-handoff-941.txt", handoff(input))}/>
    </Stack>
  </section>;
}

"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { downloadText } from "../experience/download-text";
import {
  assess, basis, controllerMemo, creditTerms, meetingAgenda, meetings, reviewNotes, starts, workflowNames,
  type Entry, type Workflow,
} from "./controller-model";

export function ControllerPlan({ entry, booking }: { entry: Entry; booking: string }) {
  const [input, setInput] = useState(starts);
  const [selected, setSelected] = useState<Workflow[]>([entry]);
  const optional: Workflow[] = [entry === "billing" ? "payroll" : "billing", "carrier"];
  const meeting = meetings[entry];
  const plan = assess(input, selected);
  function download() {
    const memo = controllerMemo(input, selected, booking);
    if (memo) downloadText(entry + "-controller-review.txt", memo);
  }
  return <section id="controller-plan" className="wrap chapter ledger" aria-labelledby="controller-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Controller review · {workflowNames[entry]}</Text>
      <Heading level={2} id="controller-title">What would the first year need to cover?</Heading>
      <Text as="p">Invite the controller, {reviewNotes[entry].owner.toLowerCase()} and systems owner. Bring counts and examples of exceptions. Keep real records out of public forms.</Text>
      <Text as="p">Agree on a read-only test and the report finance needs. {meeting.output}</Text>
      <Link className="btn" href={booking}>{meeting.title}</Link>
      <Button className="btn ghost" label="Download meeting agenda (TXT)"
        onClick={() => downloadText(entry + "-agenda.txt", meetingAgenda(entry, booking))}/>
      <Link hasUnderline href={"/resources/freight-audit/" + meeting.report} download>Sample {entry} report with fictional records (CSV)</Link>
      <Heading level={3}>What to check before signing</Heading>
      {selected.map(key => <Stack key={key} gap={1}>
        <Text as="p" weight="semibold">{workflowNames[key]} · {reviewNotes[key].owner}</Text>
        <Text as="p">{reviewNotes[key].sample} {reviewNotes[key].test}</Text>
      </Stack>)}
      {entry === "payroll" && <Text as="p">The free two-to-three-day Margins test is one step in a longer approval process. Allow time for access, finance and legal review.</Text>}
      <Link hasUnderline href="#decision-date">Work back from a target signature date</Link>
    </Stack>
    <Stack gap={3}>
      <Heading level={3}>Try a fictional budget</Heading>
      <Text as="p">{basis} Only Margins uses published pricing. Replace the other example costs with written quotes. Entries stay in this browser.</Text>
      {optional.map(key => <CheckboxInput key={key} label={"Add a separate estimate for " + workflowNames[key].toLowerCase()}
        value={selected.includes(key)} onChange={checked => setSelected(current => checked ? [...current, key] : current.filter(k => k !== key))}/>)}
      {selected.map(key => <Stack gap={2} key={key}>
        <Heading level={3}>{workflowNames[key]}</Heading>
        <TextInput label={key === "payroll" ? "Weekly payees on closed runs" : workflowNames[key] + " first-year fees ($)"}
          value={input[key].cost} inputMode={key === "payroll" ? "numeric" : "decimal"}
          onChange={cost => setInput({ ...input, [key]: { ...input[key], cost } })}/>
        <TextInput label={workflowNames[key] + " first-year cash benefit ($)"} inputMode="decimal"
          value={input[key].benefit} onChange={benefit => setInput({ ...input, [key]: { ...input[key], benefit } })}/>
        <Text as="p">{reviewNotes[key].benefit}</Text>
      </Stack>)}
      <TextInput label="Shared first-year costs ($)" value={input.shared} inputMode="decimal" onChange={shared => setInput({ ...input, shared })}/>
      <TextInput label="Staff hours freed in year one" value={input.hours} inputMode="decimal" onChange={hours => setInput({ ...input, hours })}/>
      <TextInput label="Staff cost per hour ($)" value={input.hourly} inputMode="decimal" onChange={hourly => setInput({ ...input, hourly })}/>
      <Stack gap={2} aria-live="polite" aria-atomic="true">
        {plan.lines ? plan.lines.map(line => <Text as="p" key={line}>{line}</Text>) : <Text as="p">{plan.error}</Text>}
      </Stack>
      {selected.includes("payroll") && <Text as="p">{creditTerms} <Link hasUnderline href="/margins/pricing#credit-terms">Read the terms</Link>.</Text>}
      <Button className="btn" label="Download controller review (TXT)" isDisabled={!plan.lines} onClick={download}/>
      <Button className="btn ghost" label="Restore example budget" onClick={() => { setInput(starts); setSelected([entry]); }}/>
    </Stack>
  </section>;
}

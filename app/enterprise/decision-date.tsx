"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "@astryxdesign/core/Button";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { downloadText } from "../experience/download-text";
import { backwardSchedule, closedDates, daysValid, defaults, durationKeys, planMemo, type Context } from "./calendar";

const labels = { security: "Security and access", purchasing: "Procurement", legal: "Legal review" };
const format = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const day = (iso: string) => format.format(new Date(iso + "T00:00:00Z"));

export function ScheduleFields({ input, set }: { input: typeof defaults; set: (value: typeof defaults) => void }) {
  return <>
    <DateInput label="Target signature date" presentation="native" value={(input.target || undefined) as ComponentProps<typeof DateInput>["value"]}
      onChange={v => set({ ...input, target: v ?? "" })}/>
    {durationKeys.map(k => <TextInput key={k} label={labels[k] + " (workdays)"} value={input[k]} inputMode="numeric"
      onChange={v => set({ ...input, [k]: v })}
      status={daysValid(input[k]) ? undefined : { type: "error", message: "Enter 1 to 60 whole workdays." }}/>)}
    <TextInput label="Closures, if any (YYYY-MM-DD, separated by commas)" value={input.closed}
      onChange={v => set({ ...input, closed: v })}
      status={closedDates(input.closed) ? undefined : { type: "error", message: "Use up to 60 dates, such as 2027-03-26, 2027-03-29." }}/>
  </>;
}

export function DecisionDate({ context, standalone = false }: { context: Context; standalone?: boolean }) {
  const [input, set] = useState(defaults);
  const plan = backwardSchedule(input, context);
  function save() {
    const text = planMemo(input, context);
    if (text && plan) downloadText("purchase-plan-" + plan.signature + ".txt", text);
  }
  const setup = <Stack gap={3}>
    <Text as="p" className="eyebrow">Purchasing planner · {context.title}</Text>
    <Heading level={2} id="decision-date-title">When should the review start?</Heading>
    <Text as="p">For a March 31, 2027 signature, start February 23 in this example. Allow three weekdays for access, 15 for the pilot decision, three for purchasing, five for legal and one for signing. Schedule implementation separately.</Text>
    <Text as="p">Choose the latest signature date. Steps run in sequence. The plan skips weekends and the closures you enter. Confirm local holidays and signer availability.</Text>
    <ScheduleFields input={input} set={set}/>
    <Button className="btn ghost" label="Restore sample dates" onClick={() => set(defaults)}/>
  </Stack>;
  const calendar = <Stack gap={3} hAlign="start">
    <output aria-live="polite">{plan ? "Begin by " + day(plan.start) + " · " + plan.days + " workdays" : "Enter a target date and valid scheduling assumptions."}</output>
    {plan && <>
      {plan.signature !== input.target && <Text as="p">Your target falls on a weekend or closure. The last available weekday is {day(plan.signature)}.</Text>}
      {plan.steps.map(step => <Stack key={step.title} gap={1}>
        <Heading level={3}>{step.title}</Heading>
        <Text as="p">{day(step.start)}{step.days > 1 && " – " + day(step.finish)} · {step.owner}</Text>
        <Text as="p">{step.task}</Text>
      </Stack>)}
    </>}
    <Button className="btn" label="Download purchase plan (TXT)" isDisabled={!plan} onClick={save}/>
    <Link hasUnderline className="inline" href="/tools/ai-agent-roi#quotes">Compare first-year quotes</Link>
    <Link hasUnderline className="inline" href={context.meeting}>Review the plan together</Link>
  </Stack>;
  return <section className={standalone ? "wrap chapter ledger" : undefined} id="decision-date" aria-labelledby="decision-date-title">
    {standalone ? <>{setup}{calendar}</> : <Stack gap={5}>{setup}{calendar}</Stack>}
  </section>;
}

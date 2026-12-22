"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import type { Tool } from "../../lib/operations-tools";
import { defaults } from "../enterprise/calendar";
import { ScheduleFields } from "../enterprise/decision-date";
import { downloadText } from "../experience/download-text";
import { usd } from "../industry-resources/volume";
import { calculate } from "./calculations";
import { assumptions, assumptionKeys, bidLine, datedPlan, evaluateQuotes, makeProposal,
  proposalSample, validAssumption, type ProposalContext } from "./proposal";

export function ProposalBuilder({ tool, values, context }: { tool: Tool; values: string[]; context: ProposalContext }) {
  const [input,set] = useState(proposalSample);
  const [timing,schedule] = useState(defaults);
  const plan = datedPlan(timing,context);
  const results = evaluateQuotes(input);
  const item = calculate(tool,values);
  const ready = Boolean(plan && results && !("error" in item));
  function save() {
    const text = makeProposal(tool,values,input,timing,context);
    if (text) downloadText(tool + "-cfo-proposal.txt",text);
  }
  return <section className="wrap chapter ledger" id="proposal" aria-labelledby="proposal-title">
    <Stack gap={3}>
      <Text as="p" className="eyebrow">{context.title} · Buyer estimates</Text>
      <Heading level={2} id="proposal-title">What would justify the first-year fee?</Heading>
      <Text as="p">Start with a verified monthly benefit. The worksheet above covers one case. Its amount never counts automatically as recurring savings.</Text>
      <Text as="p">Replace the fictional USD quotes with written totals for the same work. Include shared setup once. One site starts immediately. Other sites begin after the delay.</Text>
      {assumptionKeys.map(k => <TextInput key={k} label={assumptions[k]} value={input[k]}
        inputMode={k === "sites" || k === "delay" ? "numeric" : "decimal"} onChange={v => set({...input,[k]:v})}
        status={validAssumption(k,input[k]) ? undefined : {type:"error",message:k === "delay" ? "Enter 0 to 11 whole months." :
          k === "sites" ? "Enter 1 to 1,000 whole sites." : "Enter $0 to $10 million with up to two decimal places."}}/>)}
    </Stack>
    <Stack gap={3} className="ledger-text">
      <Heading level={3}>Finance review</Heading>
      <Stack as="output" gap={2} aria-live="polite">
        <Text as="p">Worksheet · {"error" in item ? "Complete the calculator above." : item.label + " · " + usd(Math.round(Math.abs(item.signed) * 100))}</Text>
        {results ? <>
          <Text as="p">{results.active} active site-months · {usd(results.benefit)} in assumed benefit. The downside reduces that benefit by 20%.</Text>
          {results.bids.map(bid => <Text as="p" key={bid.name}>{bidLine(bid)}</Text>)}
          <Text as="p" size="lg">{results.choice}</Text>
        </> : <Text as="p">Correct the marked fields to compare quotes.</Text>}
      </Stack>
      <Heading level={3}>When do approvals need to start?</Heading>
      <Text as="p">{context.reviewer} and {context.sponsor} review the case. Allow 15 workdays for the pilot decision plus access, purchasing, legal and signature. Exclude weekends and any closures you enter.</Text>
      <ScheduleFields input={timing} set={schedule}/>
      <output aria-live="polite">{plan ?? "Check dates and workdays before downloading."}</output>
      <Text as="p">The proposal includes your worksheet, estimates, test and approval dates. It stays in your browser until you share it. The links below open separate examples.</Text>
      <Stack gap={3} hAlign="start">
        <Button className="btn" label="Download CFO proposal (TXT)" isDisabled={!ready} onClick={save}/>
        <Button className="btn ghost" label="Reset quotes and dates" onClick={() => {set(proposalSample); schedule(defaults);}}/>
        <Link className="inline" hasUnderline href="/tools/ai-agent-roi#quotes">Compare two quotes with staff and error costs</Link>
        <Link className="inline" hasUnderline href={context.pilot + "#decision-date"}>Open the full {context.title.toLowerCase()} purchase plan</Link>
      </Stack>
    </Stack>
  </section>;
}

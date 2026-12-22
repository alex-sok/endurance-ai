"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { downloadText } from "../experience/download-text";
import { commissionSplit, splitExamples, splitFields, splitLabels } from "./commission-split";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const cash = (value: number) => usd.format(value / 100);
const limit = "For review only. Verify the original agreements, prior statements and approved corrections with payroll before changing any payment.";

export function CommissionCalculator({ booking }: { booking: string }) {
  const [inputs, set] = useState(splitExamples["Cost correction"]);
  const result = commissionSplit(inputs);
  const lines = result.brokers && [
    "Eligible margin " + cash(result.margin),
    ...result.brokers.map(({ name, share, paid, earned, difference }) =>
      "Broker " + name + " · " + share / 100 + "% of margin = " + cash(earned) + ". Already paid " + cash(paid) + ". " +
        (difference < 0 ? "Prior pay exceeds the new share by " + cash(-difference) + ". Review the change." :
          difference > 0 ? cash(difference) + " remains for review." : "Amounts match. Check for a repeat before paying again.")),
    "Brokerage margin after commissions " + cash(result.retained) + " before overhead.",
  ];
  function save() {
    if (!lines) return;
    downloadText("freight-commission-review.txt", [
      "Freight broker commission calculator · Endurance AI Labs",
      "https://endurancelabs.ai/workflows/commission-reconciliation#commission-calculator",
      "Load ______   Agreement and effective date ______   Payroll reviewer ______",
      ...splitFields.map(key => splitLabels[key] + " · " + inputs[key].trim()),
      "", ...lines, "", limit,
    ].join("\n"));
  }

  return <section id="commission-calculator" className="wrap chapter ledger" aria-labelledby="split-title">
    <Stack gap={3} hAlign="start">
      <Heading level={2} id="split-title">Freight broker commission calculator</Heading>
      <Text as="p" size="lg">Subtract carrier cost and other agreed deductions from eligible revenue. Multiply that margin by each broker’s percentage, then subtract what that broker already received for this load and agreement.</Text>
      <Heading level={3}>What happens after a carrier rebill?</Heading>
      <Text as="p">On load 804, a broker earned 20% of $920, or $184. An approved $130 cost increase reduces the margin to $790. The revised share is $158. Payroll needs to review the $26 difference.</Text>
      <Link hasUnderline href="/workflows/carrier-invoice-audit">Check the carrier’s charge first</Link>
      <Link hasUnderline href="/guides/freight-commission-audit#excel">Audit multiple commissions in Excel</Link>
      <Link hasUnderline href="/margins">See how Margins checks a full pay run</Link>
      <Link hasUnderline href={booking}>Review a pay run with Endurance</Link>
    </Stack>
    <Stack gap={3}>
      <Text as="p">Try a sample or enter amounts for one load. Use 20 for 20%. Enter zero for an unused broker. Each percentage applies to the full margin. Selecting an example replaces all inputs.</Text>
      <Stack direction="horizontal" wrap="wrap" gap={2}>
        {Object.entries(splitExamples).map(([label, example]) =>
          <Button key={label} size="sm" className="btn ghost" label={label} onClick={() => set(example)}/>)}
      </Stack>
      {splitFields.map(key => <TextInput key={key} label={splitLabels[key]} inputMode="decimal" autoComplete="off"
        value={inputs[key]} onChange={value => set({ ...inputs, [key]: value })}/>)}
      <Stack gap={2} aria-live="polite" aria-atomic="true">
        {lines ? lines.map(line => <Text as="p" key={line}>{line}</Text>) : <Text as="p">{result.error}</Text>}
      </Stack>
      <Text as="p" type="supporting">This example rounds each share to cents. Tiered plans, draws and minimums require a separate calculation. {limit}</Text>
      <Stack hAlign="start">
        <Button className="btn" label="Save review (TXT)" isDisabled={!lines} onClick={save}/>
      </Stack>
    </Stack>
  </section>;
}

"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { downloadText } from "../experience/download-text";
import { deliveredExample, ledgerExample, unbilledReport } from "./unbilled";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const cash = (cents: number) => usd.format(cents / 100);
const scope = "The review total includes only supported charges with no register entry and permitted billing terms. Verify the complete register and customer agreement before drafting an invoice.";

export function UnbilledReport({ booking }: { booking: string }) {
  const [delivered, setDelivered] = useState(deliveredExample);
  const [ledger, setLedger] = useState(ledgerExample);
  const report = unbilledReport(delivered, ledger);
  const summary = report.lines && report.loads + (report.loads === 1 ? " load checked · " : " loads checked · ") + report.reviewCount +
    (report.reviewCount === 1 ? " charge" : " charges") + " for review · " + cash(report.reviewAmount);
  function save() {
    if (!report.lines || !summary) return;
    downloadText("unbilled-loads-report.txt", [
      "Delivered but unbilled loads · Endurance AI Labs",
      "https://endurancelabs.ai/guides/unbilled-loads#unbilled-report",
      "Cutoff ______   Source exports ______   Reviewer ______", summary, scope,
      "", "Provider / Account / Load / Charge · Expected · Net posted · Decision",
      ...report.lines.map(row => [row.id, cash(row.amount), cash(row.net), row.status].join(" · ")),
      "", "Delivery lines", delivered, "", "Register lines", ledger,
    ].join("\n"));
  }
  function example(supplement: boolean) {
    setDelivered(supplement ? deliveredExample.replace("200,N,SPLIT", "200,Y,SPLIT") : deliveredExample);
    setLedger(supplement ? ledgerExample + "\nEAST,AC01,608,BASE,INV08,POSTED,2400" : ledgerExample);
  }

  return <section id="unbilled-report" className="wrap chapter ledger" aria-labelledby="report-title">
    <Stack gap={3} hAlign="start">
      <Heading level={2} id="report-title">Unbilled loads report</Heading>
      <Text as="p" size="lg">Four delivered loads have blank bill dates. One already has an invoice. Two need paperwork before anything can go out. Only the $2,400 base charge on 608 goes to billing review.</Text>
      <Heading level={3}>What if the load already has an invoice?</Heading>
      <Text as="p">Try the missed fee example. The base is on invoice INV08. A matching unloading receipt has arrived and the agreement allows separate billing. Only the $200 fee goes to review. A search for blank bill dates would miss it.</Text>
      <Text as="p">Use the same cutoff and complete charge history for both lists. Give each provider and customer account its own ID. Use a separate code for each stop’s charges. Only include authorized amounts after waivers.</Text>
      <Link hasUnderline href="/tools/accessorial-revenue">Calculate unbilled accessorial charges</Link>
      <Link hasUnderline href="/workflows/proof-of-delivery#pod-request">Request a missing signature page</Link>
      <Link hasUnderline href="/pilots/freight-brokerage">Audit freight revenue leakage before invoicing</Link>
      <Link hasUnderline href={booking}>Review a freight bill with Endurance</Link>
    </Stack>
    <Stack gap={3}>
      <Text as="p">Use fictional IDs. Paste rows without headers, separated by commas or tabs. Use uppercase letters, digits, underscores or hyphens. Enter positive dollar amounts without currency symbols or thousands separators. Choosing a sample resets both lists.</Text>
      <Stack direction="horizontal" wrap="wrap" gap={2}>
        <Button className="btn ghost" size="sm" label="Four blank bill dates" onClick={() => example(false)}/>
        <Button className="btn ghost" size="sm" label="Missed fee" onClick={() => example(true)}/>
      </Stack>
      <TextArea rows={6} hasSpellCheck={false} label="Delivered · Provider, account, load, charge, amount, proof, terms" value={delivered} onChange={setDelivered}/>
      <Text as="p" type="supporting">Y means proof is complete. N holds the charge. FULL requires one invoice for the whole load. SPLIT permits separate charges. Up to 100 rows.</Text>
      <TextArea rows={3} hasSpellCheck={false} label="Register · Provider, account, load, charge, reference, status, amount" value={ledger} onChange={setLedger}/>
      <Text as="p" type="supporting">Use POSTED for invoices, CREDIT for credits and DRAFT for pending bills. Give each transaction its own reference. Enter NONE for a verified empty register. Up to 250 rows.</Text>
      <output aria-live="polite">{report.error || summary}</output>
      {report.lines && <Stack gap={2}>
        {report.lines.map(row => <Stack key={row.id} gap={1}>
          <Text as="p" weight="semibold">{row.id}</Text>
          <Text as="p">{row.status} · Expected {cash(row.amount)} · Net posted {cash(row.net)}</Text>
        </Stack>)}
        <Text as="p" type="supporting">{scope} Credits reduce net postings. A credit or draft requires separate review.</Text>
      </Stack>}
      <Stack hAlign="start">
        <Button className="btn" label="Save billing review (TXT)" isDisabled={!report.lines} onClick={save}/>
      </Stack>
    </Stack>
  </section>;
}

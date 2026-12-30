"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { auditFiles, findings, total } from "./leakage";

const examples = [
  ["608", "Unloading"], ["621", "Detention"], ["622", "Layover"],
  ["623", "Cancellation"], ["625", "Credit"], ["629", "Partial bill"],
] as const;

export function AuditExample() {
  const [load, select] = useState<string>("608");
  const row = findings.find(record => record.load === load)!;
  return <section className="wrap chapter ledger" id="charge-review" aria-labelledby="charge-heading">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Sample controller report · Fictional records</Text>
      <Heading level={2} id="charge-heading">Which charges did the invoice miss?</Heading>
      <Text as="p" size="lg">Load 608 already has an invoice for $2,400. The unloading receipt arrived later. Check the $200 fee against the shipper’s terms and prior bills before drafting a supplement.</Text>
      <Text as="p">For each load, match the provider, customer, stop and charge code. Set aside waivers and open drafts. A credit or partial bill goes back to billing for reconciliation. Count a fee as collected only after matching a payment.</Text>
      <Heading level={3}>What should the pilot produce?</Heading>
      <Text as="p">Use the sample report to agree on a deliverable before granting access. Ask for a list of exceptions with an amount, supporting record, owner and next action. Have billing verify the list before anyone issues an invoice.</Text>
      <Link hasUnderline href="/guides/unbilled-loads#unbilled-report">Compare delivered loads with an invoice register</Link>
      <Link hasUnderline href="/tools/accessorial-revenue">Calculate unbilled accessorial charges</Link>
      <Link hasUnderline href="/workflows/detention-recovery">Check detention hours against free time</Link>
      <Link hasUnderline href="/workflows/commission-reconciliation#late-carrier-invoice">Check whether a late carrier bill changes a paid commission</Link>
    </Stack>
    <Stack gap={3} hAlign="start">
      <Heading level={3}>Follow one charge</Heading>
      <Stack direction="horizontal" wrap="wrap" gap={2}>
        {examples.map(([id, label]) => <Button key={id} label={label} size="sm" aria-pressed={load === id}
          className={load === id ? "btn" : "btn ghost"} onClick={() => select(id)}/>)}
      </Stack>
      <Stack gap={2} aria-live="polite" aria-atomic="true">
        <Heading level={3}>Load {row.load} · {row.status}</Heading>
        <Text as="p">Agreed ${row.agreed} · Waived ${row.waived} · Evidence {row.proof ? "complete" : "missing"}</Text>
        <Text as="p">Posted ${row.posted} · Credited ${row.credit} · Pending draft ${row.draft}</Text>
        <Text as="p">{row.reason}</Text>
        <Text as="p" weight="semibold">For new billing review at cutoff · ${row.amount}</Text>
        <Text as="p">Subsequent approval ${row.approved} · New invoice ${row.invoiced} · Payment received ${row.collected}</Text>
      </Stack>
      <Heading level={3}>Across the 12 sample charges</Heading>
      <Text as="p">The billing lead sent ${total("amount")} for review. The controller approved ${total("approved")}. Billing invoiced ${total("invoiced")} and matched ${total("collected")} to receipts. These are successive stages of the same charges.</Text>
      <Link hasUnderline download href={auditFiles + "controller-report.csv"}>Download all 12 decisions (CSV)</Link>
      <Link hasUnderline href="/research/freight-operations#billing-study">Reproduce the billing test</Link>
      <Link hasUnderline href={auditFiles + "load-review.xlsx"} download>Reconcile all 12 fees in Excel (XLSX)</Link>
    </Stack>
  </section>;
}

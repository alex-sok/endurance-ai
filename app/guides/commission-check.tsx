"use client";

import { trialFiles } from "../freight-review/payroll-trial";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { bookDraft, bookHistory, reviewRuns, sampleHistory, sampleDraft } from "./commission-review";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usd = (amount: number) => dollars.format(amount / 100);

export function CommissionCheck({ booking }: { booking: string }) {
  const [history, setHistory] = useState(sampleHistory);
  const [draft, setDraft] = useState(sampleDraft);
  const [books, setBooks] = useState(false);
  const [roster, setRoster] = useState<string | undefined>();
  function sharedCode() {
    const trial = trialFiles();
    setBooks(true);
    setDraft(trial.draft);
    setHistory(trial.history);
    setRoster(trial.roster);
  }
  function example(multiple: boolean) {
    setBooks(multiple);
    setRoster(undefined);
    setHistory(multiple ? bookHistory : sampleHistory);
    setDraft(multiple ? bookDraft : sampleDraft);
  }
  const { error, results } = reviewRuns(history, draft, books, roster);
  const prefix = books ? "book, " : "";
  return <section id="prior-runs" className="wrap chapter ledger">
    <Stack gap={4} hAlign="start">
      <Heading level={2}>Did we already pay this broker?</Heading>
      <Text as="p" size="lg">Match each load, broker and deal across closed weeks. Add the payments and corrections already made. Compare that sum with the full commission due on the revised load.</Text>
      <Text as="p">Payroll should review $50 for fictional load 703. The broker already received $560 in week one and $40 in week two. Subtract that $600 from the revised $650 commission. Load 702 repeats a payment, while 704 pays two brokers.</Text>
      <Link hasUnderline href="/margins/proof#counting">See how one brokerage checked 20 weeks</Link>
      <Link hasUnderline href={booking}>Walk through a closed pay run with us</Link>
    </Stack>
    <Stack gap={4}>
      <Stack direction="horizontal" hAlign="between" vAlign="center" gap={2} wrap="wrap">
        <Heading level={3}>{history === sampleHistory && draft === sampleDraft ? "Two sample weeks" : "Your comparison"}</Heading>
        <Button className="inline" label="Reset example" size="sm" onClick={() => example(false)}/>
      </Stack>
      <Text as="p">Two 3PLs can both call a load 807. Give each payer and client ledger a stable book ID. A 4PL reviewer should check each provider’s totals separately and send exceptions back to the payroll owner.</Text>
      <Stack gap={2} hAlign="start">
        <Button className="btn ghost" label={books ? "Restore the two books" : "Load two provider books"} onClick={() => example(true)}/>
        <Button className="btn ghost" label="Test a shared agent code" onClick={sharedCode}/>
        <Text as="p" type="supporting">Each example replaces the inputs. Book IDs group sample rows. They provide no access controls.</Text>
        <Link hasUnderline href="/research/freight-operations#payroll-study">Check the eight payroll decisions</Link>
      </Stack>
      {books && history === bookHistory && draft === bookDraft && <Text as="p">In the example, EAST already paid $480. WEST paid $400 and reversed $20. Review a $20 difference for B1 and a separate $200 share for B2. Use a complete history per book.</Text>}
      <Text as="p" color="secondary">Use fictional IDs. Edit up to 250 rows per list in this tab. Separate fields with commas or tabs. Omit headers, currency signs and thousands separators.</Text>
      <TextArea label={"Closed runs · " + prefix + "week, load, broker, deal, net paid ($)"} value={history} onChange={setHistory} rows={3} hasSpellCheck={false}/>
      <TextArea label={"Draft · " + prefix + "load, broker, deal, margin ($), share (%), adjustment ($)"} value={draft} onChange={setDraft} rows={5} hasSpellCheck={false}/>
      <Text as="p" type="supporting">Enter 15 for 15%. Use the full eligible margin on each split line and include every earner on the load. Enter one net payment per week, load, broker and deal.</Text>
      {roster !== undefined ? <>
        <TextArea label="Active assignments · book, broker code, person ID" value={roster} onChange={setRoster} rows={4} hasSpellCheck={false}/>
        <Text as="p" type="supporting">Use the roster in force for this period. A missing code or one assigned to multiple people holds the line. Check changes of ownership across periods separately.</Text>
      </> : <Text as="p" type="supporting">No roster supplied. Check the person behind each broker code before using these differences.</Text>}
      <output aria-live="polite">{error || (results?.length + " draft lines checked")}</output>
      {results?.map((row, index) => <Stack as="article" gap={1} key={index}>
        <Text weight="semibold">{row.book && row.book + " · "}{row.load} · {row.broker} · {row.label}</Text>
        {row.difference !== null && <Text as="p" color="secondary">Calculated {usd(row.amount)} · Matched {usd(row.prior)}{row.weeks.length > 0 && " (" + row.weeks.length + (row.weeks.length === 1 ? " week)" : " weeks)")}</Text>}
        <Text>{row.difference === null ? "Resolve the exception before comparing amounts." : "Difference " + usd(row.difference)}</Text>
      </Stack>)}
      <Text as="p" type="supporting" color="secondary">Checks are limited to the rows entered. Confirm deal terms, missing weeks, corrections and split approvals with payroll. This exercise cannot authorize a payment.</Text>
      <Link hasUnderline href="/workflows/commission-reconciliation#freight-test">Check which records should stop a pay run</Link>
    </Stack>
  </section>;
}

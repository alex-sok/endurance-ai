import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { auditFiles, falseFlags, findings, matched, missed, total } from "./leakage";
import { payrollTrial } from "./payroll-trial";

const without = payrollTrial(false);
const withRoster = payrollTrial(true);
const count = (rows: typeof without) => rows.filter(row => row.same).length;

export function FinanceStudy() {
  return <>
    <section id="billing-study" className="wrap chapter ledger">
      <Stack gap={3} hAlign="start">
        <Text className="eyebrow" as="p">Endurance test · Fictional billing records · December 21, 2026</Text>
        <Heading level={2}>What does a blank bill date miss?</Heading>
        <Text as="p" size="lg">In {findings.length} constructed freight charges, filtering for blank bill dates missed {missed.length} supported fees worth ${missed.reduce((sum, row) => sum + row.expected, 0)}. It also flagged {falseFlags.length} charges that should stay out of new billing review.</Text>
        <Link hasUnderline href={auditFiles + "billing-inputs.csv"} download>Download billing inputs (CSV)</Link>
        <Link hasUnderline href={auditFiles + "controller-report.csv"} download>Compare the reviewer key and results (CSV)</Link>
        <Link hasUnderline href="/pilots/freight-brokerage#charge-review">Inspect the freight revenue leakage audit</Link>
      </Stack>
      <Stack gap={3} className="ledger-text">
        <Heading level={3}>How to reproduce the result</Heading>
        <Text as="p">The fictional November 1–30, 2026 register covers one customer and one extra charge per load in USD. It excludes linehaul and permits separate invoices. First flag every row with N in the bill date column. Compare those IDs to the positive amounts in the reviewer key. Loads 608 and 630 already had a bill date.</Text>
        <Text as="p">Next, remove waivers. Require complete proof and no posted line, draft or credit for the same fee. Send existing discrepancies to reconciliation. The website’s charge check matched the expected review dollars on {matched} of {findings.length} rows. We supplied the evidence status. The test did not read receipts or validate a TMS connection.</Text>
        <Text as="p">At November close the register showed ${total("agreed")} in agreed fees, ${total("waived")} waived, ${total("posted") - total("credit")} posted after credits and ${total("draft")} in drafts. Missing proof, credits and partial bills need separate review. Subtracting the totals alone overstates new billing.</Text>
        <Heading level={3}>What reached the bank?</Heading>
        <Text as="p">By December 15 in the example, ${total("amount")} went to review, ${total("approved")} received approval, ${total("invoiced")} reached a new invoice and ${total("collected")} was collected. The stages overlap. We did not time the review. These records cannot establish the frequency of missing fees or customer recoveries.</Text>
      </Stack>
    </section>
    <section id="payroll-study" className="wrap chapter ledger">
      <Stack gap={3} hAlign="start">
        <Text className="eyebrow" as="p">Endurance test · Two fictional books · December 21, 2026</Text>
        <Heading level={2}>Can a commission check catch a shared agent code?</Heading>
        <Text as="p" size="lg">Without an assignment list, the website checker matched {count(without)} of {without.length} expected differences or holds. With a roster, it matched {count(withRoster)} of {withRoster.length}. The extra hold prevented a $300 assignment in the example.</Text>
        <Link hasUnderline href={auditFiles + "payroll-inputs.csv"} download>Download fictional payroll lines (CSV)</Link>
        <Link hasUnderline href={auditFiles + "payroll-key.csv"} download>Check both sets of results (CSV)</Link>
        <Link hasUnderline href="/guides/freight-commission-audit#prior-runs">Try the shared agent code in the checker</Link>
        <Link hasUnderline href="/margins/proof#counting">Read the separate one-brokerage study</Link>
      </Stack>
      <Stack gap={3} className="ledger-text">
        <Heading level={3}>How to compare the two runs</Heading>
        <Text as="p">Group by book, load, agent and agreement. Count the underlying revenue and carrier cost once per load, even on a split. Multiply the revised margin by the rate on the work date. Subtract signed payments in weeks one and two, including reversals. A blank payment means no entry in this sample. Hold the line when a code maps to multiple people.</Text>
        <Text as="p">In the calculator, choose “Test a shared agent code.” In SOUTH, agent G maps to two people. The checker holds load 906. Remove just the second G assignment in the example and the $300 difference appears. In practice, payroll must verify who earned it.</Text>
        <Text as="p">Endurance wrote the scenarios and the answer key. We supplied effective rates and assignments. These two small tests evaluate the public calculators. Performance of Margins, brainOS and other vendors requires separate testing on approved records.</Text>
      </Stack>
    </section>
  </>;
}

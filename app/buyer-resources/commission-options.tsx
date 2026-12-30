import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { references } from "../evidence/references";
import { commercialMeeting } from "../book/commercial-meetings";

const choices = [
  ["Margins", "/margins/proof#counting",
    "One brokerage checked prior weeks and stopped 20 duplicate loads among 24,299 priced loads. Payment stayed with the brokerage.",
    "Reopen the week after an agreement changes. Trace a correction without rewriting the statement that was paid."],
  ["Core Commissions", references.coreFreight.url, references.coreFreight.note,
    "Split a shipment between sales and operations. Reverse a charge after a tier change and show which rate each share uses."],
  ["Revenova PayIQ", references.revenovaPay.url, references.revenovaPay.note,
    "Use a shared load in Revenova TMS. Show which users can approve a change after close and export both statements."],
  ["Strong Tower CheckPoint", references.checkpointSplits.url, references.checkpointSplits.note,
    "Resend the same invoice, then send a revision. Show which message changed the margin and where a reviewer sees it."],
  ["Native TMS report", references.taiCommission.url,
    "Tai’s report is one example. It includes paid dates, rates and amounts. Available history and exports depend on the system and edition.",
    "Use your installed version. Reconcile two weeks and a reversal without losing the original payee or counting a payment twice."],
  ["Excel", "/guides/freight-commission-audit#excel",
    "The sample workbook groups prior payments by load, broker and agreement. It relies on the operator for correct source files.",
    "Have a second reviewer reproduce the result using only the approved export, formulas and saved rule versions."],
] as const;

export function CommissionOptions({ className }: { className: string }) {
  return <>
    <section className={className} id="software" aria-labelledby="software-heading">
      <Stack gap={3} hAlign="start">
        <Heading level={2} id="software-heading">Which freight broker commission software fits your pay plan?</Heading>
        <Text as="p">Start with one closed week. Can a second reviewer reproduce each split, use the original agreement after a rebill and show what was already paid? If so, your TMS report may be enough. If you need a separate spreadsheet, measure the time spent resolving errors before buying another system.</Text>
        <Text as="p">For a fair quote, count TMS users, invoiced loads and weekly payees separately. Margins uses the last count. Ask each vendor to show the same correction across two weeks.</Text>
        <Link hasUnderline href="/margins/pricing#weekly-payees">Compare Margins costs for 50 to 100 payees</Link>
        <Link hasUnderline href={commercialMeeting("/compare/margins-vs-tms").href}>Review a closed week with Endurance</Link>
        <Text as="p" type="supporting">Endurance sells Margins. The linked sources describe each option as of December 21, 2026. The questions are proposed tests. We have no head-to-head performance results.</Text>
      </Stack>
      <table aria-labelledby="software-heading">
        <thead><tr><th scope="col">Option and source</th><th scope="col">Documented use</th><th scope="col">Ask the reviewer to show</th></tr></thead>
        <tbody>{choices.map(([name, href, evidence, test]) => <tr key={name}>
          <th scope="row"><Link hasUnderline href={href}>{name}</Link></th>
          <td><Text aria-hidden="true">Documented use</Text>{evidence}</td>
          <td><Text aria-hidden="true">Demo request</Text>{test}</td>
        </tr>)}</tbody>
      </table>
    </section>
    <section id="closed-week" className="wrap chapter ledger">
      <Stack gap={3} hAlign="start">
        <Heading level={2}>Run a blind payroll comparison</Heading>
        <Text as="p">Give each reviewer the same fictional data. Keep the expected decisions separate until the reviewer has returned a statement and an exception log. Run in read-only mode.</Text>
        <Link hasUnderline href="/resources/freight-audit/payroll-inputs.csv" download>Get the two-week file (CSV)</Link>
        <Link hasUnderline href="/resources/freight-audit/payroll-key.csv" download>Get the reviewer key (CSV)</Link>
        <Link hasUnderline href="/resources/freight-audit/vendor-scorecard.csv" download>Score all six options (CSV)</Link>
        <Link hasUnderline href="/research/freight-operations#payroll-study">See where the checker missed a shared code</Link>
        <Link hasUnderline href="/margins/pricing#controller-plan">Prepare a controller review</Link>
      </Stack>
      <Stack gap={3} className="ledger-text">
        <Heading level={3}>Which load should stop the run?</Heading>
        <Text as="p">A shared agent code points to two people. Stop that line until payroll verifies the earner. Keep the valid second share on the other load. A load ID alone cannot tell these cases apart.</Text>
        <Heading level={3}>What if the rate changes after payment?</Heading>
        <Text as="p">On load 902 the carrier cost fell from $2,600 to $2,500 on $5,000 of revenue. At the original 20%, pay rises from $480 to $500. Review the $20 difference. The new 25% rule applies only to later work.</Text>
        <Text as="p">Record unexplained differences, missed repeats, valid shares held, minutes including corrections and first-year cost. Mark untested features unknown. Ask for a saved audit trail before accepting a result.</Text>
      </Stack>
    </section>
  </>;
}

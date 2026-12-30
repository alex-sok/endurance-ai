import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function CommissionCases() {
  return <section id="pay-run-test" className="wrap chapter ledger">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>A duplicate, a correction or a legitimate split?</Heading>
      <Text as="p" size="lg">One brokerage used Margins to check 24,299 priced loads over 20 closed weekly runs. The team stopped 20 duplicate loads before payment, with about $5,491 in potential duplicate payments. The 38,015 audit lines count each earner on a load separately.</Text>
      <Link className="inline" hasUnderline href="/margins/proof#counting">See how the brokerage counted duplicates</Link>
      <Link hasUnderline href="/research/freight-operations#payroll">Check the measured payroll figures</Link>
      <Link hasUnderline href="/guides/freight-commission-audit#excel">Get the Endurance Excel audit workbook</Link>
      <Link className="btn" href="/guides/freight-commission-audit#prior-runs">Run the two-week check</Link>
    </Stack>
    <Stack gap={3} className="ledger-text">
      <Text as="p" color="secondary">These three fictional loads come from the two-week commission check. Ask each vendor to show the payee, deal and prior payments behind each decision.</Text>
      <Heading level={3}>702 · Hold the repeat</Heading>
      <Text as="p">In fictional load 702, broker BR02 already received $480. This week’s line repeats the same deal at 20% of $2,400. The difference is $0. This example is separate from the brokerage study.</Text>
      <Heading level={3}>703 · Review the $50 difference</Heading>
      <Text as="p">BR03 received $560 in week one and $40 in week two. The revised entitlement is $650. Include both earlier payments before sending the $50 adjustment to payroll for approval.</Text>
      <Heading level={3}>704 · Keep both brokers</Heading>
      <Text as="p">Two agreements apply to the same $2,000 margin. BR01 earns 15% ($300) and BR02 earns 20% ($400). Check each share against its own agreement. Rejecting the second line by load number alone would drop a valid commission.</Text>
    </Stack>
  </section>;
}

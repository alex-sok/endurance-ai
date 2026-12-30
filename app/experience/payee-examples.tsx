import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { BANDS, PRICE } from "@/components/margins/pricing-content";
import { commercialMeeting } from "@/app/book/commercial-meetings";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const examples = [50, 60, 70, 71, 100].map(payees => {
  const band = BANDS.find(({ range }) => {
    const [min, max] = range.split(" to ").map(Number);
    return min <= payees && payees <= max;
  });
  if (!band) throw new Error("Payee example needs a published rate");
  const cost = Number(band.annual.replace(/[$,]/g, ""));
  return { payees, annual: band.annual, perWeek: dollars.format(cost / (52 * payees)) };
});

export function PayeeExamples() {
  return <section className="story-wrap story-section story-intro" id="weekly-payees" aria-labelledby="payee-title">
    <Stack gap={4} hAlign="start">
      <Heading level={2} id="payee-title">What does commission software cost for 50 to 100 agents?</Heading>
      <Text as="p">Count the people who received commissions in your closed weekly pay runs. A brokerage with 100 agents on its roster and 60 weekly payees pays {BANDS[1].monthly} a month, or {BANDS[1].annual} a year. Count TMS users and invoiced loads separately when comparing quotes.</Text>
      <Text as="p">At signing, 70 weekly payees still cost {BANDS[1].monthly} a month. At 71, the price is {BANDS[2].monthly} a month, or {BANDS[2].annual} a year. If your count varies around 70, confirm the count in your written quote. The band you sign for holds for twelve months.</Text>
      <Link hasUnderline className="inline" href={commercialMeeting("/margins/pricing").href}>Review pricing for a closed pay run</Link>
    </Stack>
    <Stack gap={4}>
      <Heading level={3}>Subscription cost by weekly payee count</Heading>
      <Table idKey="payees" data={examples} density="compact" aria-label="Illustrative annual and weekly subscription costs"
        columns={[{ key: "payees", header: "Payees" }, { key: "annual", header: "Annual" }, { key: "perWeek", header: "Per person per week" }]} />
      <Text as="p" className="source-line">For comparison, divide the annual subscription by 52 weekly runs and the number of people paid each week. These examples assume a steady count. Margins bills by band.</Text>
      <Text as="p">Implementation costs {PRICE.implementation} before credits. The implementation credit and the mispayment credit have separate conditions. Check the <Link className="inline" hasUnderline href="#credit-terms">credit terms</Link> and use your written quote to confirm eligibility, timing and whether the credits can be combined.</Text>
      <Text as="p">For fewer than 25 or more than 275 payees, request a written price. <Link className="inline" hasUnderline href="/workflows/commission-reconciliation#commission-budget">Calculate payroll hours needed to cover the fee</Link>.</Text>
    </Stack>
  </section>;
}

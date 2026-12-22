import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { downloadText } from "@/app/experience/download-text";
import type { example } from "./estimate";
import { assumptions, keys, dollars, difference, type Estimate, type Rollout } from "./rollout";
import { bidKeys, bidLabels, bidMemo, compareBids, feeLabel, secondBid, validBid, type Bid } from "./quotes";

export function QuoteReview({ inputs, result, values, sample, other, change }: {
  inputs: typeof example; result: Estimate; values: Rollout; sample: boolean; other: Bid; change: (next: Bid) => void;
}) {
  const comparison = compareBids(inputs, result, values, other);
  const fictional = sample && keys.every(k => values[k] === assumptions[k]) && bidKeys.every(k => other[k] === secondBid[k]);
  function save() {
    const memo = bidMemo(inputs, result, values, other, fictional);
    if (memo) downloadText("first-year-quote-comparison.txt", memo);
  }
  return <section id="quotes" className="wrap chapter ledger" aria-labelledby="quotes-heading">
    <Stack gap={4} hAlign="start">
      <Text as="p" className="eyebrow">{fictional ? "Fictional bids" : "Planning estimates"} · USD</Text>
      <Heading level={2} id="quotes-heading">What monthly fee would break even?</Heading>
      <Text as="p" size="lg">Subtract setup, staff, missed errors and the cost of waiting from today’s first-year budget. Divide the balance by the total months each site will use the new system. Round down to the cent.</Text>
      <Text as="p">Quote A uses your AI pilot and rollout settings above. Enter a competing quote B for the same work and start dates. Include review and corrections in staff cost. Combine subscription, support and expected usage in each monthly fee.</Text>
      <Text as="p">This model assumes monthly charges start when each site begins. Check minimums, exit costs and approved credits in the written offers. Leave optional work out of the commitment.</Text>
      <Link className="inline" hasUnderline href="#main">Edit quote A and current costs</Link>
      <Link className="inline" hasUnderline href="#rollout">Edit locations, timing and losses</Link>
    </Stack>
    <Stack gap={4}>
      <Heading level={3}>Quote B</Heading>
      {bidKeys.map(k => <TextInput key={k} label={bidLabels[k]} value={other[k]}
        inputMode={k === "pilotMisses" ? "numeric" : "decimal"}
        status={validBid(k, other[k]) ? undefined : { type: "error", message: k === "pilotMisses"
          ? "Enter a whole number from 0 to 10,000." : "Use 0 to 1000000000 with up to two decimals. Omit commas and currency signs." }}
        onChange={v => change({ ...other, [k]: v })}/>)}
      <section aria-live="polite" aria-label="Quote comparison">
        {comparison ? <Stack gap={3}>
          <Heading level={3}>First-year decision</Heading>
          <Text as="p">{comparison.conclusion}</Text>
          <Text as="p">Current cost {dollars(comparison.a.model.current)} across {values.sites} {values.sites === "1" ? "location" : "locations"}. The bids cover {comparison.a.model.active} months of use across those locations.</Text>
          {[comparison.a, comparison.b].map(({ bid, model, limit, downsideLimit }, i) => <Stack key={i} gap={1}>
            <Heading level={4}>Quote {i ? "B" : "A"} · {dollars(model.base.cost)} in year one</Heading>
            <Text as="p">{difference(model.base.net)} against the current process. Monthly fee per active site ${bid.fees}. Break-even limit · {feeLabel(limit)}.</Text>
            <Text as="p">Downside cost · {dollars(model.downside.cost)}. Downside fee limit · {feeLabel(downsideLimit)}.</Text>
          </Stack>)}
          <Text as="p">The downside adds 25% to staff costs and one extra missed error per active site per month. The monthly limits leave no savings cushion.</Text>
        </Stack> : <Text as="p">Check both bids and the rollout fields. Use the same positive number of verified tasks in both methods above.</Text>}
      </section>
      <Button className="btn" isDisabled={!comparison} label="Download CFO comparison (TXT)" onClick={save}/>
      <Link className="inline" hasUnderline href="/enterprise#decision-date">Plan a purchasing deadline</Link>
      <Link className="inline" hasUnderline href="/book?assessment=roi">Review the two quotes with us</Link>
    </Stack>
  </section>;
}

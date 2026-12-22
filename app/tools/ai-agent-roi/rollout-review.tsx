import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { example } from "./estimate";
import {
  assumptions, fields, keys, executiveBrief, forecast, dollars, difference, returnLabel,
  valid, type Estimate, type Rollout,
} from "./rollout";

export function RolloutReview({ inputs, result, mode, sample, values, change }: {
  inputs: typeof example; result: Estimate; mode: string; sample: boolean;
  values: Rollout; change: (values: Rollout) => void;
}) {
  const total = forecast(inputs, result, values);
  const demonstration = sample && keys.every(key => values[key] === assumptions[key]);
  function download() {
    const body = executiveBrief(inputs, result, values, mode, demonstration);
    if (!body) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    link.download = "first-year-business-case.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <section className="wrap chapter ledger" id="rollout" aria-labelledby="rollout-title">
    <Stack gap={4}>
      <Text as="p" className="eyebrow">Finance review · {demonstration ? "Fictional example" : "Your estimates"}</Text>
      <Heading level={2} id="rollout-title">What if the AI misses an error?</Heading>
      <Text as="p">Add losses that survive review, such as a second payment you cannot recover. Leave out costs already counted in staff time, rework or fees.</Text>
      <Text as="p">Use the calculator above for one location. Start there in month one. The other locations keep their current process until the delay ends, then switch together. Each has the same volume and costs.</Text>
      {keys.map(key => <TextInput key={key} label={fields[key]} value={values[key]}
        inputMode={key === "loss" || key === "shared" ? "decimal" : "numeric"}
        status={valid(key,values[key]) ? undefined : {type:"error", message:
          key === "sites" ? "Use 1 to 100 locations." : key === "wait" ? "Use 0 to 11 whole months." :
          key === "loss" ? "Use $0 to $1 million with up to two decimal places." :
          key === "shared" ? "Use $0 to $1 billion with up to two decimal places." : "Use 0 to 10,000 whole errors."}}
        onChange={value => change({...values, [key]:value})}/>)}
    </Stack>
    <Stack gap={5} className="ledger-text">
      <Heading level={3}>First-year cost across all locations</Heading>
      <section aria-live="polite" aria-atomic="true">
        {total ? <Stack gap={4}>
          <Text as="p">Current process · {dollars(total.current)}, including {dollars(total.currentLoss)} in losses.</Text>
          {([["Planned rollout",total.base], ["Downside",total.downside]] as const).map(([title,row]) =>
            <Stack key={title} gap={1}>
              <Heading level={3}>{title} · {dollars(row.cost)}</Heading>
              <Text as="p">{difference(row.net)} vs. today. Estimated loss from missed errors is {dollars(row.loss)}.</Text>
              <Text as="p">First-year ROI · {returnLabel(row.roi)}</Text>
            </Stack>)}
          <Text as="p">The plan covers {total.active} months of AI use summed across sites. It includes {dollars(total.setup)} for setup. During the wait, {total.waiting} months across sites still carry the original operating costs.</Text>
        </Stack> : <Text as="p">{!result || result.net === null
          ? "Enter valid per-site costs and the same positive number of verified tasks for both methods above."
          : "Correct the highlighted rollout assumptions to calculate the business case."}</Text>}
      </section>
      <Text as="p">The downside adds 25% to AI staff costs and one extra missed error per active location per month. Shared setup applies once. Count only current setup spending you can avoid.</Text>
      <Text as="p">ROI divides the cost difference by additional setup and software fees. If those costs do not increase, compare total costs. Staff time only becomes cash savings when spending falls.</Text>
      <Button className="btn" label="Download CFO business case (TXT)" isDisabled={!total} onClick={download}/>
      <Link hasUnderline href="/enterprise#purchasing">Choose the approval steps for your industry</Link>
      <Link hasUnderline href="/book?assessment=roi">Review the pilot budget together</Link>
    </Stack>
  </section>;
}

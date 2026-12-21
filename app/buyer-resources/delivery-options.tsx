import { references } from "@/app/evidence/references";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

const options = [
  {
    name: "Shipwell",
    source: references.shipwellPod.url,
    label: references.shipwellPod.label,
    fact: references.shipwellPod.note,
    test: "Can your team produce a list of missing signatures before invoice processing starts?",
  },
  {
    name: "ReadyTMS",
    source: references.readyPod.url,
    label: references.readyPod.label,
    fact: references.readyPod.note,
    test: "Show an unmatched upload in the POD inbox. Who resolves it, and how do they attach it to the right load?",
  },
  {
    name: "LoadStop",
    source: references.loadstopPod.url,
    label: references.loadstopPod.label,
    fact: references.loadstopPod.note,
    test: "What stops the invoice if the signature page is missing or a customer requires a separate receipt?",
  },
  {
    name: "brainOS by Endurance AI Labs",
    source: "/brain-os/use-cases#roles",
    label: "Freight dispatch case study",
    fact: "At one brokerage, a morning list identified deliveries missing a POD after three days and named the carrier to contact.",
    test: "Can the workflow also detect a missing signature on a partial file? Verify that separately with load 611.",
  },
];

export const deliverySources = options.map(option => option.source);

export function DeliveryOptions() {
  return <section className="wrap chapter ledger" id="pod-software">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>Which tools find missing proof of delivery before billing?</Heading>
      <Text as="p" color="secondary">Compare when each tool flags a problem. A file can arrive without the signed page. Ask the vendor to show both cases with the same four loads.</Text>
      <Link hasUnderline href="#pilot-check">Use the four-load test</Link>
    </Stack>
    <Stack gap={6} className="ledger-text">
      {options.map(option => <Stack as="article" gap={2} key={option.source} hAlign="start">
        <Heading level={3}>{option.name}</Heading>
        <Text as="p" size="lg">{option.fact}</Text>
        <Text as="p" color="secondary">{option.test}</Text>
        <Link hasUnderline href={option.source}>{option.label}</Link>
      </Stack>)}
      <Text as="p" type="supporting" color="secondary">Endurance publishes this comparison and makes brainOS. We reviewed these sources on December 19, 2026. The questions are checks for your demo. We have no side-by-side test results for these products.</Text>
    </Stack>
  </section>;
}

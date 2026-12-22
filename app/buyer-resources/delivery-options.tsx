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
    test: "Choose this check if you need a count by stop in Shipwell. Confirm the Analytics fee and activation time with your account team. Test one unsigned file that still satisfies the document count.",
  },
  {
    name: "ReadyTMS",
    source: references.readyPod.url,
    label: references.readyPod.label,
    fact: references.readyPod.note,
    test: "ReadyTMS lists a flat $149 per month. Its billing audit can flag missing pages and return an unknown signature status. Ask who reviews those exceptions and what it takes to move the driver and billing teams into the same system.",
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
    test: "Consider brainOS if dispatch needs a carrier follow-up drafted for approval. Price TMS access, mailbox setup and exception review in the written quote. In a controlled test, the document check rejected a supplied unsigned status and sent an unknown status to review. A separate typed image test checked for text in a signature field. A handwritten signature still needs verification.",
  },
];

export const deliverySources = options.map(option => option.source);

export function DeliveryOptions() {
  return <section className="wrap chapter ledger" id="pod-software">
    <Stack gap={3} hAlign="start">
      <Heading level={2}>Which tools find missing proof of delivery before billing?</Heading>
      <Text as="p" color="secondary">Compare when each tool flags a problem. A file can arrive without the signed page. Ask the vendor to show both cases with the same four loads.</Text>
      <Link hasUnderline href="/research/freight-operations#component-checks">See the nine document cases</Link>
      <Link hasUnderline href="/research/freight-operations#document-tests">Check blank and missing signature fields in typed images</Link>
      <Link hasUnderline href="#pilot-check">Use the four-load test</Link>
      <Link hasUnderline href="#replay">See the decision when the signature arrives</Link>
      <Link hasUnderline href="/pricing#quote">Check the scope of a brainOS quote</Link>
    </Stack>
    <Stack gap={6} className="ledger-text">
      {options.map(option => <Stack as="article" gap={2} key={option.source} hAlign="start">
        <Heading level={3}>{option.name}</Heading>
        <Text as="p" size="lg">{option.fact}</Text>
        <Text as="p" color="secondary">{option.test}</Text>
        <Link hasUnderline href={option.source}>{option.label}</Link>
      </Stack>)}
      <Text as="p" type="supporting" color="secondary">Endurance publishes this comparison and makes brainOS. We reviewed these sources on December 21, 2026. The questions are checks for your demo. We have no side-by-side test results for these products.</Text>
    </Stack>
  </section>;
}

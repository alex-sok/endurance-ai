import { Stack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { exampleLinks } from "./example-links";
import type { HeroScene } from "./hero-scenes";

const answers: Record<HeroScene["id"], [string, string, string, string]> = {
  construction: [
    "How much of a signed change can go on this draw?",
    "Start with the approved amount and subtract prior billing. CO-34 adds $54,000. After a $20,000 draw, up to $34,000 remains. Confirm the work is eligible at the cutoff before adding it to the draft.",
    "/use-cases/construction#change-order-check", "Test a late approval",
  ],
  "real-estate": [
    "Which documents are still missing before closing?",
    "Match each file to one item on the request list. At Cedar Row the concessions ledger closes one of three requests. The buyer still needs the tax assessment and capital expenditure history.",
    "/walkthroughs/property-screening", "Screen a property",
  ],
  manufacturing: [
    "Does the supplier invoice match the deliveries?",
    "Add distinct receipts for the same order line. Two deliveries of 300 and 180 leave 20 of 500 castings unaccounted for. Verify the third receipt for 20 once, then check price and quality separately.",
    "/tools/supplier-invoice#receipt-check", "Test a duplicate receipt",
  ],
  dealerships: [
    "Did the manufacturer pay the full claim?",
    "Match the payment statement to the claim and repair order. The $610 payment on a $690 warranty claim leaves $80 open. Check the adjustment reason before requesting the difference.",
    "/tools/warranty-recovery", "Check a claim balance",
  ],
  port: [
    "Can the broker bill the unloading fee?",
    "A delivery signature supports the $2,400 freight bill for load 608. Hold the $200 unloading fee until its receipt matches the load. Check the agreement and prior invoices before billing $2,600.",
    "/research/freight-operations#document-tests", "Inspect the document tests",
  ],
};

export function IndustryAnswers() {
  return <section className="pm-section pm-enterprise" id="industry-answers" aria-labelledby="answers-title">
    <Stack className="pm-width" gap={0}>
      <Heading level={2} id="answers-title">What changes the decision?</Heading>
      <Text as="p" className="pm-intro">Five examples with fictional records. See which document changes the answer and what still needs a human check.</Text>
      <Stack className="pm-specs" gap={0}>
        <Stack className="pm-spec-nav" gap={0} hAlign="start">
          {exampleLinks.map(({ id, name }) => <Link key={id} className="inline" href={"#decision-" + id}>{name}</Link>)}
        </Stack>
        <Stack gap={6}>
          {exampleLinks.map(({ id, name, guide, focus }) => {
            const [question, answer, proof, label] = answers[id];
            return <article key={id} id={"decision-" + id} aria-labelledby={"answer-" + id}>
              <Stack gap={2} hAlign="start">
                <Text as="p" className="eyebrow">{name}</Text>
                <Heading level={3} id={"answer-" + id}>{question}</Heading>
                <Text as="p">{answer}</Text>
                {id === "port" && <Text as="p">
                  Before approving the fee, <Link hasUnderline className="inline" href="/workflows/carrier-invoice-audit">check the carrier invoice</Link>.
                  If the cost changes, <Link hasUnderline className="inline" href="/workflows/commission-reconciliation#commission-calculator">recalculate the broker’s commission</Link>.
                </Text>}
                <Stack direction="horizontal" wrap="wrap" gap={4}>
                  <Link hasUnderline className="inline" href={guide}>{id === "port" ? "Find unbilled loads" : name + " guide"}</Link>
                  <Link hasUnderline className="inline" href={proof}>{label}</Link>
                  <Link hasUnderline className="inline" href={focus.href}>Review this example</Link>
                </Stack>
              </Stack>
            </article>;
          })}
        </Stack>
      </Stack>
    </Stack>
  </section>;
}

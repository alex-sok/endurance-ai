import { Stack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { exampleLinks } from "./example-links";
import type { HeroScene } from "./hero-scenes";

const answers: Record<HeroScene["id"], [string, string, string, string]> = {
  construction: [
    "Can the full $34,000 go on this draw?",
    "The last draw covered $20,000 of the $54,000 change order. The project manager checks which work qualified by the cutoff.",
    "/use-cases/construction#change-order-check", "Test a late approval",
  ],
  "real-estate": [
    "What should we ask the seller for?",
    "The deal team checks the property and month on Cedar Row’s ledger. That leaves the tax assessment and capital expenditure history.",
    "/walkthroughs/property-screening", "Screen a property",
  ],
  manufacturing: [
    "Does the last receipt settle the invoice?",
    "Receipt R10 accounts for the last 20 of 500 castings. Receiving still checks quality. Accounts payable checks the price.",
    "/tools/supplier-invoice#receipt-check", "Test a duplicate receipt",
  ],
  dealerships: [
    "Does the manufacturer still owe $80?",
    "The manufacturer paid $610 on a $690 claim. The warranty desk checks the adjustment reason before asking for the difference.",
    "/tools/warranty-recovery", "Check a claim balance",
  ],
  port: [
    "Can the broker pass on the $200 fee?",
    "The receipt brings the draft for load 608 to $2,600. Billing checks whether the agreement covers unloading and whether it’s already been charged.",
    "/research/freight-operations#document-tests", "Inspect the document tests",
  ],
};

export function IndustryAnswers() {
  return <section className="pm-section pm-enterprise" id="industry-answers" aria-labelledby="answers-title">
    <Stack className="pm-width" gap={0}>
      <Heading level={2} id="answers-title">What changes the decision?</Heading>
      <Text as="p" className="pm-intro">These five examples use fictional records. What would you still need to check?</Text>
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
                  <Link hasUnderline className="inline" href="/workflows/carrier-invoice-audit">Check the carrier invoice</Link> for changes that affect the <Link hasUnderline className="inline" href="/workflows/commission-reconciliation#commission-calculator">broker’s commission</Link>.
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

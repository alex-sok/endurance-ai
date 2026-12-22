import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";

const notes = {
  ledger: ["Can an exact invoice reading still produce a false alarm?",
    "Yes. A $200 deposit came before a $1,950 total. The reader captured both numbers, but the amount check used the deposit. The $1,950 agreed cost actually matched. Require a reviewer to trace the total before disputing a charge."],
  duplicate: ["Can a repeat invoice slip through with different punctuation?",
    "Yes. HF-31077 triggered a duplicate warning. HF31077 for the same load and amount did not. Compare a normalized identifier, then verify the vendor, original number, amount and load before deciding whether to hold payment."],
  carrier: ["Which carrier invoice warnings need a second look?",
    "Four of six invoice decisions matched the test key. Removing a hyphen hid a repeat bill. A deposit before the total triggered an unnecessary mismatch. Review both the invoice history and the full agreed cost before clearing an exception."],
  dispatch: ["Will an order check catch a one-cent rate change?",
    "In five fictional order comparisons, all five matched the test key. A change from $1,950 to $1,950.01 was flagged, as were a new pickup time, a changed reference and a combined time and rate change. The unchanged order matched. Verify the saved TMS record separately."],
};

export function Finding({ topic }: { topic: keyof typeof notes }) {
  const [question, answer] = notes[topic];
  return <section id="document-finding" className="wrap chapter ledger" aria-labelledby="finding-title">
    <Stack gap={3}>
      <Text as="p" className="eyebrow">Endurance AI Labs · December 21, 2026</Text>
      <Heading level={2} id="finding-title">{question}</Heading>
    </Stack>
    <Stack gap={3} hAlign="start" className="ledger-text">
      <Text as="p">{answer}</Text>
      <Text as="p">Apple Vision transcribed 16 clean, typed images exactly. Isolated freight checks matched 14 expected decisions. Both misses involved invoices. These offline examples cannot establish live accuracy for your system.</Text>
      <Link className="inline" hasUnderline href="/research/freight-operations#blind-review">Score your own decisions first</Link>
      <Link className="inline" hasUnderline href="/research/freight-operations#document-tests">Read the method and limitations</Link>
      <Link className="inline" hasUnderline download href="/resources/document-decisions.csv">Download the original results (CSV)</Link>
    </Stack>
  </section>;
}

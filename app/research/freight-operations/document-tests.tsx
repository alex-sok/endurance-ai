import { Heading } from "@astryxdesign/core/Heading";
import { Stack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { ReviewClock } from "./review-clock";

export function DocumentTests() {
  return <section id="document-tests" className="wrap chapter ledger" aria-labelledby="documents-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">December 21, 2026 · Image test</Text>
      <Heading level={2} id="documents-title">Can a correctly read invoice still lead to a wrong decision?</Heading>
      <Text as="p" size="lg">Yes. In an offline test by Endurance AI Labs, the reader transcribed all 16 fictional images exactly. Our checks returned the expected decision on 14. Both misses involved invoices.</Text>
      <Text as="p">We made clean images with typed text and read them using Apple Vision on one Mac. A test script passed the readings into isolated Endurance checks. A second run on the same files repeated the decisions. These are 16 distinct examples.</Text>
      <Text as="p">This exercise measures a test setup. It cannot establish accuracy on real scans, human review time or performance in a deployed integration. No customer data, messages, payments or live orders were involved.</Text>
      <Link className="inline" hasUnderline download href="/resources/document-review.zip">Try 16 images and a blank worksheet (ZIP)</Link>
      <Link className="inline" hasUnderline download href="/resources/document-decisions.csv">Check the readings and decisions (CSV)</Link>
    </Stack>
    <Stack className="ledger-text" gap={3}>
      <Heading level={3}>Which duplicates slipped through?</Heading>
      <Text as="p">Four of six invoice decisions matched the test key. A repeat with the same number triggered a warning. Removing a hyphen from that number produced no warning. On a different invoice, the text reader used a $200 deposit as the amount instead of the $1,950 total. The agreed cost was $1,950, so the warning was unnecessary.</Text>
      <Text as="p">Before approval, compare the original identifiers and the labeled total against the earlier bill. A missing warning alone cannot establish that an invoice is safe to pay.</Text>
      <Heading level={3}>What if the signature field is blank?</Heading>
      <Text as="p">All five delivery decisions matched. A blank signature line failed. An absent field or missing load reference went to review. The test rejected a different load and accepted the matching load with a typed name. The script checked for text after a label. Handwriting and signature authenticity remain untested.</Text>
      <Heading level={3}>Did the order change?</Heading>
      <Text as="p">All five order comparisons matched. One record matched R24, a 10:30 pickup and $1,950. The others changed the time, reference, rate by one cent, or both time and rate. We held other fields fixed.</Text>
      <Heading level={3}>How long does review take?</Heading>
      <Text as="p">The median image reading took 64.4 milliseconds in the first run. This excludes decision logic and human review. Measure your own review time on the same cases before estimating cost.</Text>
      <ReviewClock/>
      <Link hasUnderline className="inline" href="/tools/ai-agent-roi#review-rate">Include reviewer time in the cost per task</Link>
    </Stack>
  </section>;
}

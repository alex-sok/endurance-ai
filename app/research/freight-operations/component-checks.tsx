import { Stack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";

const checks = [
  ["Does an unsigned page pass?", "Of nine delivery cases, two matched signed records passed. Four failed for a missing file, absent signature, unreadable page or wrong load. Three needed review because the reading, reference or signature status was unknown. We supplied the document fields in these nine cases. The separate image test above starts with typed pages."],
  ["What stops a second funding request?", "The funding check held three possible duplicates and one request with an unknown receipt time. Three others had no duplicate hold. A clear check still requires the normal approval process. No money moved."],
  ["What happens when the same load returns?", "Of six commission comparisons, two had unchanged amounts, two had changed amounts and two lacked a week to compare. A customer label change alone left the amounts unchanged. A one-cent carrier cost change went to review."],
  ["Can the check catch a different pickup time?", "In the McLeod connector’s selected-company comparison, one supplied order matched. Six had differences, including an 8 a.m. pickup in place of 10:30 a.m. We supplied the saved fields ourselves. This test cannot establish whether a live order was saved or whether a user could change it."],
];

export function ComponentChecks() {
  return <section className="wrap chapter ledger" id="component-checks" aria-labelledby="component-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">December 21, 2026 · Controlled tests</Text>
      <Heading level={2} id="component-title">Which freight exceptions did the software catch?</Heading>
      <Text as="p" size="lg">Endurance AI Labs ran four product checks offline on 29 fictional cases. All 29 decisions matched the expected outcomes for these cases.</Text>
      <Text as="p">We selected the cases to exercise specific decisions. The results cannot estimate accuracy on new shipments, review time or money saved. We used no customer records, live connections or payments.</Text>
      <Link hasUnderline download href="/resources/freight-components.csv">Check all 29 expected and observed results (CSV)</Link>
      <Link hasUnderline href="/resources/freight-method.txt">Read the inputs and test method (TXT)</Link>
      <Link hasUnderline href="/pilots/freight-brokerage#quote">Define a separate test for your brokerage</Link>
    </Stack>
    <Stack gap={6} className="ledger-text">
      {checks.map(([question,answer]) => <Stack gap={2} key={question}>
        <Heading level={3}>{question}</Heading>
        <Text as="p">{answer}</Text>
      </Stack>)}
    </Stack>
  </section>;
}

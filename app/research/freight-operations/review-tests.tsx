import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { checkCopy, checkPaths, type Check } from "@/app/guides/freight-checks";

export function ReviewTests() {
  return <section className="wrap chapter ledger" id="tests" aria-labelledby="test-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">December 21, 2026 · Fictional records</Text>
      <Heading level={2} id="test-title">How do the freight checks handle exceptions?</Heading>
      <Text as="p" size="lg">We ran four tests using the public tools on this site. Each guide lets you change one input and see which decision changes. The billing and signature tests use the same four loads.</Text>
      <Text as="p">These exercises test decision rules on supplied fields. They measure neither product accuracy on customer data nor a live connection to McLeod. The brokerage observations above are separate.</Text>
      <Link hasUnderline href="/resources/freight-tests/results.csv" download>Download original and changed results (CSV)</Link>
      <Link hasUnderline href="/resources/research-review.zip" download>Download the research and 12 industry exercises (ZIP)</Link>
      <Link hasUnderline href="/resources/freight-tests/method.txt" download>Download the test procedure (TXT)</Link>
    </Stack>
    <Stack gap={6} className="ledger-text">
      {(Object.keys(checkPaths) as Check[]).map(key =>
        <Stack gap={2} key={key} hAlign="start">
          <Heading level={3}>{checkCopy[key].title}</Heading>
          <Text as="p">{checkCopy[key].result}</Text>
          <Link hasUnderline href={checkPaths[key] + "#replay"}>{checkCopy[key].change}</Link>
        </Stack>)}
    </Stack>
  </section>;
}

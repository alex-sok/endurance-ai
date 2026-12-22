import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ChangeRecord } from "./change-record";
import { decisions } from "./decision-examples";

export function DecisionCheck({ name }: { name: keyof typeof decisions }) {
  const item = decisions[name];
  return <section className="wrap chapter ledger" id={item.id} aria-labelledby={item.id + "-title"}>
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Workflow test</Text>
      <Heading level={2} id={item.id + "-title"}>{item.question}</Heading>
      <Text as="p" size="lg">{item.answer}</Text>
      <Link className="inline" hasUnderline href={item.next[1]}>{item.next[0]}</Link>
      <Link className="inline" hasUnderline download href="/resources/workflow-scorecard.txt">Download the test records and scorecard (TXT)</Link>
    </Stack>
    <Stack gap={4} className="ledger-text">
      <Heading level={3}>Fictional example</Heading>
      <Text as="p">{item.record}</Text>
      <Text as="p">{item.baseline}</Text>
      <ChangeRecord action={item.action} change={item.change}/>
      <Text as="p">{item.source}</Text>
      {item.sources.map(([label, href]) => <Link key={href} className="inline" hasUnderline href={href}>{label}</Link>)}
    </Stack>
  </section>;
}

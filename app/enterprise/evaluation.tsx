import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { evaluationMeeting, evaluations, type Evaluation } from "./evaluations";

export function EvaluationCase({ name }: { name: Evaluation }) {
  const item = evaluations[name];
  const focus = evaluationMeeting(name);
  const intro = <Stack gap={3} hAlign="start">
    <Text as="p" className="eyebrow">{item.label}</Text>
    <Heading level={2} id={name + "-title"}>{item.question}</Heading>
    <Text as="p" size="lg">{item.answer}</Text>
    <Link className="inline" hasUnderline download href={"/resources/scopes/" + name + ".txt"}>Download the test and first-year scope (TXT)</Link>
    <Link className="btn ghost" href={focus.href}>{focus.plan.title}</Link>
  </Stack>;
  const exercise = <Stack gap={3} className="ledger-text">
    <Heading level={3}>Fictional records</Heading>
    {item.records.map(line => <Text as="p" key={line}>{line}</Text>)}
    <Heading level={3}>What should the reviewer decide?</Heading>
    <Text as="p">{item.decision}</Text>
    <Text as="p">{item.test}</Text>
    <Heading level={3}>What belongs in the first quote?</Heading>
    <Text as="p">{item.scope}</Text>
    <Text as="p">{item.stop}</Text>
    <Link className="inline" hasUnderline href="/tools/ai-agent-roi#rollout">Compare the first-year costs</Link>
  </Stack>;
  return <section id={name} aria-labelledby={name + "-title"} className={name === "wholesale-match" ? undefined : "wrap chapter ledger"}>
    {name === "wholesale-match" ? <Stack gap={5}>{intro}{exercise}</Stack> : <>{intro}{exercise}</>}
  </section>;
}

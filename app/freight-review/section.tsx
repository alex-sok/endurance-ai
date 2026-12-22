import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { references } from "../evidence/references";
import { briefs, hub, research, studyFiles, testLink, topics } from "./briefs";
import { CommissionBudget } from "./commission-budget";
import { Exercise } from "./exercise";
import { compare } from "./grading";
import { trials, type Topic } from "./trials";

const roles = references.logisticsRoles;

export function FreightTest({ topic, booking }: { topic: Topic; booking: string }) {
  const brief = briefs[topic];
  const vendor = references[brief.vendor];
  const rows = trials[topic];
  const { matched, missed, extra } = compare(rows);
  return <>
    <section id="freight-test" className="wrap chapter ledger" aria-labelledby="freight-question">
      <Stack gap={4} hAlign="start">
        <Text as="p" className="eyebrow">{brief.name} · 3PL and 4PL</Text>
        <Heading level={2} id="freight-question">{brief.question}</Heading>
        <Text as="p" size="lg">{brief.answer}</Text>
        <Link className="inline" hasUnderline href={brief.tool[0]}>{brief.tool[1]}</Link>
        {topic === "commissions" && <Link className="inline" hasUnderline href="#commission-budget">Estimate first-year payroll costs</Link>}
        <Link className="inline" hasUnderline href="#provider-review">Compare responsibilities and plan a pilot</Link>
        <Link className="inline" hasUnderline href={studyFiles + topic + ".csv"} download>Download eight cases without answers (CSV)</Link>
      </Stack>
      <Stack gap={4} className="ledger-text">
        <Exercise name={brief.name} prompt={brief.prompt} action={brief.action} alternative={brief.alternative}
          rule={brief.rule} link={testLink(topic)} pilot={brief.pilot} rows={rows}/>
        <Stack gap={2} hAlign="start">
          <Heading level={3}>How far does a single rule get?</Heading>
          <Text as="p">{brief.shortcut} In eight selected fictional cases, this rule matched the key {matched} times. Missed actions · {missed}. Extra actions · {extra}.</Text>
          <Text as="p" color="secondary">Endurance chose these exceptions to expose failure modes. The rule represents a shortcut. No vendor was scored.</Text>
          <Link className="inline" hasUnderline href={research}>See the method and answer key</Link>
        </Stack>
      </Stack>
    </section>
    <section id="provider-review" className="wrap chapter ledger" aria-labelledby="provider-heading">
      <Stack gap={3} hAlign="start">
        <Text as="p" className="eyebrow">Pilot design</Text>
        <Heading level={2} id="provider-heading">Who owns the decision?</Heading>
        <Text as="p">{roles.note} Check your agreement for authority to act. The examples here assume a 4PL with oversight access only.</Text>
        <Link className="inline" hasUnderline href={roles.url}>{roles.label}</Link>
        <Heading level={3}>Evidence from Endurance</Heading>
        <Text as="p">{brief.field}</Text>
        <Link className="inline" hasUnderline href={brief.evidence[0]}>{brief.evidence[1]}</Link>
        <Link className="inline" hasUnderline href={hub}>Explore all five logistics workflows</Link>
      </Stack>
      <Stack gap={5} className="ledger-text">
        {([["Freight broker", brief.broker], ["3PL operator", brief.provider], ["4PL coordinator", brief.oversight]] as const).map(([role, text]) =>
          <Stack gap={1} key={role}>
            <Heading level={3}>{role}</Heading>
            <Text as="p">{text}</Text>
          </Stack>)}
        <Stack gap={2} hAlign="start">
          <Heading level={3}>What to compare in a demo</Heading>
          <Text as="p">{vendor.note}</Text>
          <Link className="inline" hasUnderline href={vendor.url}>{vendor.label}</Link>
          <Text as="p">{brief.compare}</Text>
        </Stack>
        <Stack gap={2} hAlign="start">
          <Heading level={3}>A read-only pilot</Heading>
          <Text as="p">{brief.pilot}</Text>
          <Link className="btn" href={booking}>{brief.booking}</Link>
        </Stack>
      </Stack>
    </section>
    {topic === "commissions" && <CommissionBudget booking={booking}/>}
  </>;
}

export function FreightOverview() {
  return <section id="provider-workflows" className="wrap chapter ledger" aria-labelledby="provider-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Freight and logistics</Text>
      <Heading level={2} id="provider-title">What should a broker, 3PL or 4PL check first?</Heading>
      <Text as="p" size="lg">Start where one shipment changes hands. A freight broker can check the deal and payout. A 3PL can trace the work its team performed. A 4PL coordinating several providers can spot a missing handoff or an amount reported twice.</Text>
      <Text as="p">Give each provider and customer a distinct ledger. Match their references to one shipment leg and agree who can approve the next step. These are proposed reviews. The documented deployments cover a brokerage.</Text>
      <Link className="inline" hasUnderline href={roles.url}>{roles.label}</Link>
      <Link className="btn" href="#shipment-941">Trace one shipment across all five checks</Link>
      <Link className="inline" hasUnderline href={research}>See how five shortcuts performed on 40 cases</Link>
    </Stack>
    <Stack className="ledger-text" gap={5}>
      {topics.map(key => <Stack gap={1} key={key} hAlign="start">
        <Heading level={3}>{briefs[key].name}</Heading>
        <Link hasUnderline className="inline" href={testLink(key)}>{briefs[key].question}</Link>
      </Stack>)}
    </Stack>
  </section>;
}

export function ProviderStudy() {
  return <section id="provider-study" className="wrap chapter ledger" aria-labelledby="provider-method">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">December 21, 2026 · Controlled exercise</Text>
      <Heading level={2} id="provider-method">Where do simple freight checks fail?</Heading>
      <Text as="p" size="lg">We wrote eight fictional decisions per workflow, including routine cases and difficult handoffs. A repeated load number, for example, found every exact repeat in the commission exercise. It also flagged four other lines.</Text>
      <Text as="p">A missed action means the rule skipped a step called for in our key. An extra action means it proposed a step the key withheld. Both measures depend on the specific question. A decision to flag an invoice is different from a decision to verify an order.</Text>
      <Text as="p">We deliberately included exceptions. The counts describe these records only. They cannot estimate production accuracy, savings or the performance of Margins, brainOS or another vendor. No customer data or live systems were used.</Text>
      <Link className="inline" hasUnderline href={studyFiles + "method.txt"} download>Download the scoring method (TXT)</Link>
      <Link className="inline" hasUnderline href={studyFiles + "answers.csv"} download>Download all 40 decisions and reasons (CSV)</Link>
      <Link className="inline" hasUnderline href={hub}>Compare broker, 3PL and 4PL responsibilities</Link>
    </Stack>
    <Stack gap={5} className="ledger-text">
      {topics.map(key => {
        const brief = briefs[key];
        const { matched, missed, extra } = compare(trials[key]);
        return <Stack gap={2} key={key} hAlign="start">
          <Heading level={3}>{brief.name}</Heading>
          <Text as="p">{brief.shortcut}</Text>
          <Text as="p" weight="semibold">{matched} of 8 matched · {missed} missed · {extra} extra</Text>
          <Link className="inline" hasUnderline href={testLink(key)}>{brief.prompt}</Link>
          <Link className="inline" hasUnderline href={studyFiles + key + ".csv"} download>Download {brief.name.toLowerCase()} cases (CSV)</Link>
        </Stack>;
      })}
    </Stack>
  </section>;
}

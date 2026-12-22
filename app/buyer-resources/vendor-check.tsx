import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { references } from "@/app/evidence/references";
import type { Detail } from "@/lib/buyer-pages";

const comparisons = {
  "/compare/margins-vs-tms": {
    anchor: "checkpoint",
    title: "Should we evaluate Strong Tower CheckPoint or Margins?",
    evidence: references.checkpointSplits,
    fit: "Shortlist CheckPoint if you need to calculate margin from shipment and invoice messages. Ask which messages your TMS can supply, how long mapping takes and what the vendor charges for setup, settlement exports and support. Its cited guide gives no price for this scope.",
    alternative: "Consider Margins when payroll needs to trace a repeat across closed weeks. Compare a historical run alongside the current payroll process. Separate the subscription and setup fee. Confirm both credit terms in the written quote.",
    test: "Give each vendor 702 twice, then change the margin by $100. At a 20% share, the first repeat should yield no extra pay and the revision should send $20 for review. Require both statements before choosing. The CheckPoint guide leaves that cross-week outcome open.",
    links: [
      ["/guides/freight-commission-audit#replay", "Replay the $20 adjustment"],
      ["/margins/pricing", "Check Margins prices and credits"],
    ],
  },
  "/compare/brain-os-vs-in-house": {
    anchor: "review-costs",
    title: "Which calculator covers the cost of human review?",
    evidence: references.netrayStaffing,
    fit: "Use Netray to estimate staffing before you commit to a review queue. For each shift, ask how many productive hours are available after training and other duties.",
    alternative: "Use the Endurance calculator to compare first-year cost per verified task and payback. Include engineering time for an internal build or setup and recurring fees for a partner. Both calculators are free to use. Ask for a separate quote for implementation.",
    test: "Model the same volume and exception rate in both. Count review minutes and corrections once. If some tasks remain open, reconcile the completed volume before comparing unit costs. Neither estimate measures accuracy on your orders.",
    links: [
      ["/tools/ai-agent-roi#staffing", "Reconcile the two estimates"],
      ["/enterprise#cost", "Calculate rollout cost by location"],
    ],
  },
} as const;

function comparisonFor(path: Detail) {
  if (path === "/compare/margins-vs-tms" || path === "/compare/brain-os-vs-in-house") return comparisons[path];
}

export function vendorSource(path: Detail) {
  const row = comparisonFor(path);
  if (path === "/compare/margins-vs-tms") {
    return [references.checkpointSplits, references.coreFreight, references.revenovaPay, references.taiCommission].map(source => source.url);
  }
  return row ? [row.evidence.url] : [];
}

export function VendorCheck({ path }: { path: Detail }) {
  const row = comparisonFor(path);
  if (!row) return null;
  return <section className="wrap chapter ledger" id={row.anchor} aria-labelledby="vendor-question">
    <Stack gap={3} hAlign="start">
      <Heading level={2} id="vendor-question">{row.title}</Heading>
      <Text as="p" color="secondary">Endurance publishes this comparison. We checked the vendor’s description on December 21, 2026. We have no independent performance comparison.</Text>
      <Link hasUnderline href={row.evidence.url}>{row.evidence.label}</Link>
    </Stack>
    <Stack gap={3} className="ledger-text" hAlign="start">
      <Text as="p">{row.evidence.note} {row.fit}</Text>
      <Text as="p">{row.alternative}</Text>
      <Heading level={3}>What should we check in a demo?</Heading>
      <Text as="p">{row.test}</Text>
      {row.links.map(([href, text]) => <Link hasUnderline key={href} href={href}>{text}</Link>)}
    </Stack>
  </section>;
}

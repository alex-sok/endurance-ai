import { publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { financeGuides, financePath } from "@/lib/finance-guides";
import { toolNames, toolPath } from "@/lib/operations-tools";
import { buyerPaths } from "@/lib/buyer-pages";
import { walkthroughNames, walkthroughPath } from "@/lib/walkthroughs";
import { industries } from "@/lib/industry-reading";
import { pilotPath } from "@/lib/pilots";
import { sectors, sections, hubPath, topicPath } from "@/lib/industry-pages";

// An optional reading list for clients that request Markdown. Only use the
// public page inventory, the same descriptions and the same canonical hosts.
export const dynamic = "force-static";

const readingList = {
  "Company and products": ["/", "/about", "/products", "/values", "/financial-ops", "/margins", "/crm", "/looking-glass"],
  "Finance review guides": financeGuides.map(financePath),
  "Use cases and workflows": ["/use-cases", "/workflows", "/use-cases/freight-brokerage", "/brain-os/technical"],
  "Freight guides": ["/guides", "/guides/mcleod-order-entry", "/guides/unbilled-loads", "/guides/freight-commission-audit"],
  "Learn field guide": ["/learn", "/learn/what-is-ai", "/learn/what-happens-to-my-data", "/learn/build-vs-buy", "/learn/what-ai-can-and-cannot-do", "/learn/what-plugs-into-your-tms"],
  "Freight workflows": buyerPaths.filter(path => path.startsWith("/workflows/")),
  "Freight integrations": buyerPaths.filter(path => path.startsWith("/integrations")),
  "Buyer comparisons": buyerPaths.filter(path => path.startsWith("/compare")),
  ...Object.fromEntries(sectors.map(sector => [sector.name + " examples and evaluation guides", [
    hubPath(sector), ...sections.flatMap(section => sector.topics.map(topic => topicPath(sector, section, topic))),
  ]])),
  "Calculators and worksheets": ["/tools", "/tools/ai-agent-roi", ...toolNames.map(toolPath)],
  "Implementation and access": ["/enterprise", "/trust", "/compatibility"],
  "Fictional pilot exercises": ["/pilots", ...industries.map(pilotPath)],
  "Research and case studies": ["/research/workflow-costs", "/research/freight-operations", "/case-studies", "/case-studies/freight-load-planning", "/brain-os/use-cases", "/margins/proof"],
  "Pricing": ["/pricing", "/margins/pricing"],
  "Explore brainOS and book a walkthrough": ["/brain-os", "/demos", "/book"],
  "Illustrated demo walkthroughs": walkthroughNames.map(walkthroughPath),
} satisfies Record<string, Array<keyof typeof publicPages>>;

export function GET() {
  const lines = [
    "# " + SITE_NAME, "",
    "> Endurance AI Labs builds brainOS, an AI operating system for industrial groups. Its AI agents use company records to check invoices and prepare orders in existing systems. Margins handles freight broker commissions. Endurance CRM helps sales teams follow up on deals. Looking Glass is an outer-loop IDE for teams working with coding agents across repositories.", "",
    "At one brokerage, dispatchers reviewed drafts in Microsoft Teams. A separate confirmation call saved orders in McLeod. The connector could not verify human approval. The pause control excluded email.",
    "Freight planners at one brokerage paste packing lists into brainOS for open-deck trailer drafts. The planner checks every piece. A morning report identifies loads delivered more than three days ago with no proof of delivery. Carrier emails require approval in this workflow.",
    "Margins calculates freight broker commissions, checks for duplicate payments across weekly pay runs and handles shared loads. Changed amounts go to payroll for review.",
    "Endurance quotes brainOS based on usage and integrations. Workflow apps and onboarding are separate. Cost per verified task is a buyer calculation.",
    "The free AI agent ROI calculator compares current and pilot costs, including human review and rework. Its fictional invoice example shows first-year ROI, setup payback and three-year cost.", "",
    "The demos use sample records. Each case study describes one deployment within the period it names.",
    "Industry integration plans describe proposed read-only tests. Confirm access, availability and pricing in a written scope.",
  ];
  for (const [section, paths] of Object.entries(readingList)) {
    lines.push("", "## " + section, "");
    for (const path of paths) {
      const page = publicPages[path];
      lines.push(`- [${page.title}](${SITE_URL + path}) — ${page.description}`);
    }
  }
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

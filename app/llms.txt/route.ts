import { publicPages, SITE_NAME, SITE_URL } from "@/lib/seo";
import { buyerPaths } from "@/lib/buyer-pages";

// An optional reading list for clients that request Markdown. Only use the
// public page inventory, the same descriptions and the same canonical hosts.
export const dynamic = "force-static";

const sections = {
  "Company and products": ["/", "/about", "/brain", "/financial-ops", "/margins"],
  "Use cases and integrations": ["/use-cases", "/use-cases/freight-brokerage", "/brain-os/technical"],
  "Freight guides": ["/guides", "/guides/mcleod-order-entry", "/guides/unbilled-loads", "/guides/freight-commission-audit"],
  "Freight workflows": buyerPaths.filter(path => path.startsWith("/workflows")),
  "Freight integrations": buyerPaths.filter(path => path.startsWith("/integrations")),
  "Buyer comparisons": buyerPaths.filter(path => path.startsWith("/compare")),
  "Case studies": ["/case-studies", "/brain-os/use-cases", "/margins/proof"],
  "Pricing": ["/pricing", "/brain/pricing", "/margins/pricing"],
  "Explore Brain OS and book a walkthrough": ["/brain-os", "/demos", "/book"],
} satisfies Record<string, Array<keyof typeof publicPages>>;

export function GET() {
  const lines = [
    "# " + SITE_NAME, "",
    "> Endurance AI Labs builds Brain OS for operations teams. Brain provides answers with sources. Margins handles freight broker commissions.", "",
    "The demos use sample records. Each case study describes one deployment within the period it names.",
  ];
  for (const [section, paths] of Object.entries(sections)) {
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

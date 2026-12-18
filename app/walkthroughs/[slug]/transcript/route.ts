import { walkthroughNames, walkthroughs } from "@/lib/walkthroughs";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return walkthroughNames.map(slug => ({slug}));
}

export async function GET(_request: Request, { params }: {params: Promise<{ slug: string }>}) {
  const { slug } = await params;
  const key = walkthroughNames.find(name => name === slug);
  if (!key) return new Response(null, { status: 404 });
  const guide = walkthroughs[key];
  const text = [
    guide.title, "Endurance AI Labs · Brain OS · " + guide.name, "All records in this demo are fictional.",
    guide.lead, ...guide.steps.flatMap(([title, body, caption], i) => [
      (i + 1) + ". " + title, body, "On screen — " + caption,
    ]), "What happens next?", guide.decision,
  ].join("\n\n");
  return new Response(text + "\n", { headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Disposition": `attachment; filename="brain-os-${key}.txt"`,
    "X-Robots-Tag": "noindex",
  }});
}

import sitemap from "../sitemap";

// A second format for Search Console. Keep the XML sitemap as the single
// robots.txt declaration and derive both files from the same public routes.
export const dynamic = "force-static";

export function GET() {
  return new Response(sitemap().map(({ url }) => url).join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

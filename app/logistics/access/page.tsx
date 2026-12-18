import { AccessForm } from "./AccessForm";

export const metadata = {
  title: "Endurance Logistics — access",
  description: "Password protected.",
  robots: { index: false, follow: false },
};

/**
 * /logistics/access — the password gate.
 *
 * Routed to by middleware.ts when the visitor doesn't carry a valid
 * access cookie. Inherits the logistics dark theme (via the parent
 * layout at app/logistics/layout.tsx), then renders a single centered
 * password form. No animation, no chrome — this isn't a marketing
 * surface.
 */
export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; err?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="briefing-access">
      <section aria-labelledby="access-title">
        <h1 id="access-title">Endurance Logistics</h1>
        <p>Enter the access phrase you received to open this private briefing.</p>
        <AccessForm from={params.from} configError={params.err === "config"} />
        <p>Need help? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a></p>
      </section>
    </main>
  );
}

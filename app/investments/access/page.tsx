import { AccessForm } from "./AccessForm";

export const metadata = {
  title: "Endurance Investments — access",
  description: "Password protected.",
  robots: { index: false, follow: false },
};

export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; err?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="briefing-access">
      <section aria-labelledby="access-title">
        <h1 id="access-title">Endurance Investments</h1>
        <p>Enter the access phrase you received to open this private briefing.</p>
        <AccessForm from={params.from} configError={params.err === "config"} />
        <p>Need help? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a></p>
      </section>
    </main>
  );
}

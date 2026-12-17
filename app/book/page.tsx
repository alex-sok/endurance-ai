import { pageMetadata } from "@/lib/seo";
import { Frame } from "../experience/frame";
import { ContactForm } from "../experience/contact-form";

export const metadata = pageMetadata("/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ workflow?: string }> }) {
  const { workflow } = await searchParams;
  const app = typeof workflow === "string" && /^[\w-]{1,100}$/.test(workflow) ? workflow : undefined;
  return (
    <Frame current="/book">
      <main id="main" className="wrap el-book">
        <section>
          <h1>{app ? "Try a Brain OS workflow" : "Book a Brain OS demo"}</h1>
          <p>
            In 30 minutes, we’ll walk through one task, the tools you use and what your team needs to approve.
          </p>
          <p className="el-email">Prefer email? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a></p>
          <div className="model core" aria-hidden="true" />
        </section>
        <div id="booking" tabIndex={-1}>
          <ContactForm source={app ? "app-store" : "meeting"} workflow={app} />
        </div>
      </main>
    </Frame>
  );
}

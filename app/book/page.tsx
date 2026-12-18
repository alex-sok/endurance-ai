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
          <h1>{app ? "Try a brainOS workflow" : "Book a brainOS demo"}</h1>
          <p>
            Bring one recurring task. In 30 minutes, we’ll map the systems it touches, who approves changes and how you’ll know the work is complete.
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

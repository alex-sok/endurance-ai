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
          <h1>Meet the team.</h1>
          <p>
            Bring one example of work that takes longer than it should. We’ll walk through it with you and
            see where Brain OS can help.
          </p>
          <div className="model core" aria-hidden="true" />
        </section>
        <ContactForm source={app ? "app-store" : "meeting"} workflow={app} />
      </main>
    </Frame>
  );
}

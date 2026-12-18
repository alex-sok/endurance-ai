import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Frame } from "../experience/frame";
import { ContactForm } from "../experience/contact-form";
import { DemoAgenda } from "./demo-agenda";
import styles from "./demo.module.css";

export const metadata = pageMetadata("/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ workflow?: string }> }) {
  const { workflow } = await searchParams;
  const app = typeof workflow === "string" && /^[\w-]{1,100}$/.test(workflow) ? workflow : undefined;
  return (
    <Frame current="/book">
      <main id="main" className={styles.main}>
        <div className={styles.intro}>
          <h1>{app ? "Try a brainOS workflow" : "Book a brainOS demo"}<span>.</span></h1>
          <p>
            Bring one recurring task. In 30 minutes, we’ll map the systems it touches, who approves changes and how you’ll know the work is complete.
          </p>
        </div>
        <div className={styles.layout}>
          <div id="booking" tabIndex={-1} className={styles.panel}>
            <ContactForm source={app ? "app-store" : "meeting"} workflow={app} />
          </div>
          <DemoAgenda />
        </div>
        <p className={styles.help}>
          Prefer email? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai <ArrowUpRight size={15} aria-hidden /></a>
        </p>
      </main>
    </Frame>
  );
}

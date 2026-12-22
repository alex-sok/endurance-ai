import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Frame } from "../experience/frame";
import { ContactForm } from "../experience/contact-form";
import { HStack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { chosenAssessment, reviewPlan } from "./review-plan";
import { DemoAgenda } from "./demo-agenda";
import styles from "./demo.module.css";

export const metadata = pageMetadata("/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ workflow?: string; assessment?: string }> }) {
  const { workflow, assessment } = await searchParams;
  const app = typeof workflow === "string" && /^[\w-]{1,100}$/.test(workflow) ? workflow : undefined;
  const topic = app ? undefined : chosenAssessment(assessment);
  return (
    <Frame current="/book">
      <main id="main" className={styles.main}>
        <div className={styles.intro}>
          <h1>{app ? "Try a brainOS workflow" : topic ? reviewPlan(topic).title : "Book a 30-minute assessment"}<span>.</span></h1>
          <p>
            {topic ? "In 30 minutes, we’ll agree on a test and who should review the result." : "Choose one task. We’ll trace a result to its source and decide what needs your approval."} Use fictional examples and leave out private records.
          </p>
          {!app && <nav aria-label="Choose a meeting focus">
            <HStack wrap="wrap" gap={4}>
              {([["margins", "Margins"], ["freight", "Freight billing"], ["dispatch", "Dispatch"], ["roi", "AI agent ROI"], ["enterprise", "Rollout"]] as const).map(([key, label]) =>
                <Link hasUnderline key={key} href={"/book?assessment=" + key}
                  aria-current={key === assessment ? "page" : undefined}>{label}</Link>)}
            </HStack>
          </nav>}
        </div>
        <div className={styles.layout}>
          <div id="booking" tabIndex={-1} className={styles.panel}>
            <ContactForm source={app ? "app-store" : "meeting"} workflow={app ?? topic} />
          </div>
          <DemoAgenda workflow={topic} />
        </div>
        <p className={styles.help}>
          Prefer email? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai <ArrowUpRight size={15} aria-hidden /></a>
        </p>
      </main>
    </Frame>
  );
}

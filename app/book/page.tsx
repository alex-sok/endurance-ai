import { commercialForKey } from "./commercial-meetings";
import { ArrowUpRight } from "lucide-react";
import { brainOSRef, breadcrumbs, StructuredData, webPage } from "@/app/structured-data";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import { Frame } from "../experience/frame";
import { ContactForm } from "../experience/contact-form";
import { HStack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { chosenAssessment, reviewPlan } from "./review-plan";
import { pilotMeeting } from "../pilots/purchasing";
import { meetingForKey } from "./industry-meetings";
import { DemoAgenda } from "./demo-agenda";
import styles from "./demo.module.css";

export const metadata = pageMetadata("/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ workflow?: string; assessment?: string }> }) {
  const { workflow, assessment } = await searchParams;
  const app = typeof workflow === "string" && /^[\w-]{1,100}$/.test(workflow) ? workflow : undefined;
  const focus = app ? undefined : commercialForKey(assessment) ?? meetingForKey(assessment) ?? pilotMeeting(assessment);
  const topic = app ? undefined : focus?.workflow ?? chosenAssessment(assessment);
  return (
    <Frame current="/book">
      <StructuredData graph={[
        webPage("/book", { about: brainOSRef }),
        breadcrumbs([[SITE_NAME, "/"], ["Book a walkthrough", "/book"]]),
      ]}/>
      <main id="main" className={styles.main}>
        <header className={styles.intro}>
          <h1>{app ? "Try a brainOS workflow" : topic ? (focus?.plan ?? reviewPlan(topic)).title : "Book a brainOS walkthrough"}</h1>
          <p>
            {topic
              ? "In 30 minutes, we’ll agree on a test and who should review the result."
              : "Think of a job that took longer than it should have. A description is enough."} Use fictional examples and leave out private records.
          </p>
          {!app && <nav aria-label="Choose a meeting focus">
            <HStack wrap="wrap" gap={4}>
              {([["margins", "Margins"], ["freight", "Freight billing"], ["dispatch", "Dispatch"], ["roi", "AI agent ROI"], ["enterprise", "Rollout"]] as const).map(([key, label]) =>
                <Link hasUnderline key={key} href={"/book?assessment=" + key}
                  aria-current={key === assessment ? "page" : undefined}>{label}</Link>)}
            </HStack>
          </nav>}
        </header>
        <section className={styles.layout} aria-label="Walkthrough request">
          <section id="booking" tabIndex={-1} className={styles.panel}>
            <ContactForm source={app ? "app-store" : "meeting"} workflow={app ?? topic} plan={focus?.plan} />
          </section>
          <DemoAgenda workflow={topic} plan={focus?.plan} />
        </section>
        <p className={styles.help}>
          Prefer email? <a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai <ArrowUpRight size={15} aria-hidden /></a>
        </p>
      </main>
    </Frame>
  );
}

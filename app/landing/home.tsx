import { Stack } from "@astryxdesign/core/Stack";
import { Frame } from "@/app/experience/frame";
import { FieldTest } from "./field-test";
import { GraceChat } from "../artfield/grace-chat";
import { IndustryHero } from "./industry-hero";
import { LoadReview } from "./load-review";
import { Growth } from "./growth";
import { CityAtWork } from "./city-at-work";
import { IndustryExamples } from "./industry-examples";
import { Delivery, Enterprise, Founders, IndustryDemos } from "./product-modules";

export default function Home() {
  return (
    <Frame current="/">
      <main id="main" className="pm-home">
        <IndustryHero/>
        <IndustryDemos/>
        <IndustryExamples/>
        <FieldTest/>
        <LoadReview/>
        <Founders/>
        <Delivery/>
        <Growth/>
        <Enterprise/>
        <CityAtWork/>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <Stack gap={4} hAlign="start">
            <h2 id="contact-title">What did your team have to check twice this week?</h2>
            <p className="host-invite">Describe the job to Alex or Ramzy. In 30 minutes, we’ll show you where to try AI and how to tell if it got the answer right.</p>
          </Stack>
          <Stack className="actions" direction="horizontal" vAlign="center">
            <a className="btn" href="/book" data-workflow="Workflow assessment">Book a walkthrough</a>
            <a className="btn ghost" href="#brain">Try a demo</a>
            <GraceChat/>
          </Stack>
        </section>
      </main>
    </Frame>
  );
}

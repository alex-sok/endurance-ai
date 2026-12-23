import { Stack } from "@astryxdesign/core/Stack";
import { exampleLinks, homeChoices } from "./example-links";
import { commercialMeeting } from "../book/commercial-meetings";
import { Frame } from "@/app/experience/frame";
import { GraceChat } from "../artfield/grace-chat";
import { IndustryAnswers } from "./industry-answers";
import { IndustryShowcase } from "./industry-hero";
import { Growth } from "./growth";
import { CityAtWork } from "./city-at-work";
import { Delivery, Enterprise, Founders } from "./product-modules";

export default function Home() {
  const meeting = commercialMeeting("/");
  return (
    <Frame current="/" focus={meeting} choices={homeChoices}>
      <main id="main" className="pm-home">
        <IndustryShowcase generalMeeting={meeting.href} meetings={exampleLinks.map(item => item.focus.href)}/>
        <Founders/>
        <Delivery/>
        <Growth/>
        <Enterprise/>
        <IndustryAnswers/>
        <CityAtWork/>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <Stack gap={4} hAlign="start">
            <h2 id="contact-title">What did your team have to check twice this week?</h2>
            <p className="host-invite">Describe the job to Alex or Ramzy. In 30 minutes, we’ll show you where to try AI and how to tell if it got the answer right.</p>
          </Stack>
          <Stack className="actions" direction="horizontal" vAlign="center">
            <a className="btn" href={meeting.href}>Book a walkthrough</a>
            <a className="btn ghost" href="#brain">Try a demo</a>
            <GraceChat/>
          </Stack>
        </section>
      </main>
    </Frame>
  );
}

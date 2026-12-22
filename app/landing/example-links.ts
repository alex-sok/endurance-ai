import { commercialMeeting } from "../book/commercial-meetings.ts";
import { meetingForKey } from "../book/industry-meetings.ts";
import { assessments, reviewPlan, type MeetingFocus } from "../book/review-plan.ts";
import { heroScenes } from "./hero-scenes.ts";

export const exampleLinks = heroScenes.map(({ id, href, name }) => {
  const guide = href === "#how-it-works" ? "/guides/unbilled-loads" : href;
  const focus = href === "#how-it-works"
    ? commercialMeeting(guide)
    : meetingForKey(href.split("/").slice(2).join("."));
  if (!focus) throw new Error("Missing walkthrough for " + name);
  return { id, name, guide, focus };
});

export const homeChoices: MeetingFocus[] = [
  ...exampleLinks.map(x => x.focus),
  commercialMeeting("/about"),
  { href: "/book?assessment=roi", workflow: assessments.roi, plan: reviewPlan(assessments.roi) },
];

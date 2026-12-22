import { sectors, sections, type Sector, type Topic, type Section } from "../../lib/industry-pages.ts";
import type { MeetingFocus, Plan } from "./review-plan.ts";

// Server-side catalogue. Send the single public agenda for this page to the
// dialog. Only exact catalogue keys can become a meeting topic.
const labels = { workflows: "Workflow", integrations: "Integration", compare: "Comparison" };

function sentence(text: string) {
  return text.replace(/^[A-Z](?=[a-z])/, initial => initial.toLowerCase());
}

export function industryMeeting(sector: Sector, section: Section, topic: Topic): MeetingFocus {
  const name = sentence(topic.title);
  const shared = "Decide how to measure " + sentence(topic.metric) + ".";
  const plan: Plan = section === "integrations" ? {
    title: "Check " + sentence(topic.title),
    prompt: topic.matchQuestion,
    steps: [
      "Trace one fictional record through your " + sentence(topic.system) + ".",
      "Check which fields a reviewer can read and what happens if access expires.",
      shared,
    ],
  } : section === "compare" ? {
    title: "Compare " + name,
    prompt: topic.compareQuestion,
    steps: [
      "Use one fictional record to test your " + sentence(topic.alternative) + ".",
      "Check the same exception in both approaches and price the review time.",
      shared,
    ],
  } : {
    title: "Review " + name,
    prompt: topic.question,
    steps: [
      topic.example,
      "Check the result against the " + sentence(topic.system) + ".",
      shared,
    ],
  };
  return {
    href: "/book?assessment=" + [sector.slug, section, topic.slug].join("."),
    workflow: [sector.name, topic.title, labels[section]].join(" · "),
    plan,
  };
}

export function meetingForKey(key: unknown) {
  if (typeof key !== "string" || key.length > 120) return;
  const parts = key.split(".");
  if (parts.length !== 3) return;
  const sector = sectors.find(item => item.slug === parts[0]);
  const section = sections.find(item => item === parts[1]);
  const topic = sector?.topics.find(item => item.slug === parts[2]);
  if (sector && section && topic) return industryMeeting(sector, section, topic);
}

export type Plan = {
  title: string;
  prompt: string;
  steps: readonly [string, string, string];
};

export type MeetingFocus = { href: `/book?assessment=${string}`; workflow: string; plan: Plan };

export const assessments = {
  margins: "Margins",
  freight: "Freight billing",
  dispatch: "McLeod order entry",
  roi: "AI agent ROI",
  enterprise: "Enterprise rollout and business case",
} as const;

export function chosenAssessment(key?: string) {
  return typeof key === "string" && Object.hasOwn(assessments, key)
    ? assessments[key as keyof typeof assessments] : undefined;
}

// Display guidance only. Keep the existing meeting topic and optional consent flow.
export function reviewPlan(topic = ""): Plan {
  if (/^Margins\b|\bcommissions?\b|closed pay run/i.test(topic)) return {
    title: "Review a pay run",
    prompt: "How many payees are in a week? Which split or correction should we try?",
    steps: [
      "Rebuild a split on a fictional statement.",
      "Separate a repeat payment from a revised bill.",
      "Agree on the weekly payee count and parallel run.",
    ],
  };
  if (/AI agent ROI|pilot budget|time savings estimate/i.test(topic)) return {
    title: "Review a pilot budget",
    prompt: "What volume and review time should we model? Estimates are fine.",
    steps: [
      "Set monthly volume and current staff cost.",
      "Allow for reviews, corrections and setup.",
      "Find the review rate where savings disappear.",
    ],
  };
  if (/McLeod|dispatch|Teams|AI assistants|load planning/i.test(topic)) return {
    title: "Check a dispatch order",
    prompt: "Which system holds the order and who can approve a change?",
    steps: [
      "Draft a changed pickup time in a sample order.",
      "Identify who can confirm a write.",
      "Verify the saved time and check for a duplicate.",
    ],
  };
  if (/Freight|proof of delivery|carrier invoice|detention|accessorial/i.test(topic)) return {
    title: "Review a freight bill",
    prompt: "Which document or repeated charge delays billing most often?",
    steps: [
      "Match a delivered load to the invoice register.",
      "Check a missing signature and an extra charge.",
      "Choose a reviewer and a cost limit per load.",
    ],
  };
  if (/enterprise|internal build|rollout/i.test(topic)) return {
    title: "Plan a rollout",
    prompt: "Which locations and approval steps should the estimate cover?",
    steps: [
      "Scope one process across two locations.",
      "Separate shared setup from cost per site.",
      "Set the acceptance test and purchasing decision.",
    ],
  };
  if (topic.endsWith(" pilot kit")) return {
    title: "Scope an industry pilot",
    prompt: "Which exception should we test? Use a fictional example.",
    steps: [
      "Run the kit’s four sample records.",
      "Check the answer key and time any corrections.",
      "Set a cost ceiling and agree when to stop.",
    ],
  };
  return {
    title: "Book a live demo",
    prompt: "We check every revised drawing by hand before we send it to the field.",
    steps: [
      "What did your team have to check by hand?",
      "What could AI handle in the tools you use?",
      "How would you check the result?",
    ],
  };
}

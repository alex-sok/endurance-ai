import type { Evaluation, LeadInput, SlackPayload } from "./types.ts";

function slackEscape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function clip(value: string, max: number): string {
  const clean = value.trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 3)}...`;
}

function section(text: string): Record<string, unknown> {
  return { type: "section", text: { type: "mrkdwn", text: clip(text, 2900) } };
}

export function buildSlackPayload(lead: LeadInput, evaluation: Evaluation): SlackPayload {
  const reasons = evaluation.reasonsNotToSend.length
    ? evaluation.reasonsNotToSend.map((reason) => `• ${reason.id}: ${reason.detail}`).join("\n")
    : "None.";
  const rules = evaluation.rules.map((rule) => `• ${rule.id} (${rule.points}): ${rule.detail}`).join("\n");
  const questions = evaluation.questions.map((question, index) => `${index + 1}. ${question}`).join("\n");
  const workflows = evaluation.workflows.map((item) => `• ${item}`).join("\n");
  const unknowns = evaluation.unknowns.map((item) => `• ${item}`).join("\n");

  const lines = [
    "DRAFT, NOT SENT",
    "Nothing was emailed. Nothing was sent to the lead. Ramzy Azar handles this himself.",
    "",
    `Score ${evaluation.score} / 100. Tier ${evaluation.tier}.`,
    `${lead.name || "Name unknown"} <${lead.email}>`,
    lead.company || "Company unknown",
    "",
    "Rules that fired",
    rules,
    "",
    "Reasons not to send",
    reasons,
    "",
    "Who they are",
    evaluation.who,
    evaluation.revenue,
    evaluation.industry,
    "",
    "Systems",
    evaluation.systems,
    "",
    "Likely pains",
    evaluation.pains,
    "",
    "BrainOS workflows that might fit",
    workflows,
    "",
    "App Store",
    evaluation.apps,
    "",
    "Questions to ask",
    questions,
    "",
    "Unknowns",
    unknowns,
    "",
    "Email draft",
    `Subject: ${evaluation.email.subject}`,
    evaluation.email.body,
    "",
    "The booking link is the public intro page already on the site. Swap it before sending if this call should sit on another calendar.",
  ];

  const text = lines.join("\n");
  const blocks: Record<string, unknown>[] = [
    { type: "header", text: { type: "plain_text", text: "DRAFT, NOT SENT", emoji: false } },
    section("Nothing was emailed. Nothing was sent to the lead. Ramzy Azar handles this himself."),
    section(`*Score ${evaluation.score} / 100.  Tier ${evaluation.tier}.*\n${slackEscape(lead.name || "Name unknown")} · ${slackEscape(lead.email || "no email")}\n${slackEscape(lead.company || "Company unknown")}`),
    section(`*Rules that fired*\n${slackEscape(rules)}`),
    section(`*Reasons not to send*\n${slackEscape(reasons)}`),
    section(`*Who they are*\n${slackEscape(evaluation.who)}\n${slackEscape(evaluation.revenue)}\n${slackEscape(evaluation.industry)}`),
    section(`*Systems*\n${slackEscape(evaluation.systems)}`),
    section(`*Likely pains*\n${slackEscape(evaluation.pains)}`),
    section(`*BrainOS workflows that might fit*\n${slackEscape(workflows)}`),
    section(`*App Store*\n${slackEscape(evaluation.apps)}`),
    section(`*Questions to ask*\n${slackEscape(questions)}`),
    section(`*Unknowns*\n${slackEscape(unknowns)}`),
    section(`*Email draft*\nSubject: ${slackEscape(evaluation.email.subject)}\n${slackEscape(evaluation.email.body)}`),
    section("The booking link is the public intro page already on the site. Swap it before sending if this call should sit on another calendar."),
  ];

  return { text, blocks };
}

export type SlackDestination =
  | { kind: "webhook"; url: string }
  | { kind: "bot"; token: string; channel: string };

/** Ramzy only. Never falls back to the shared SLACK_WEBHOOK_URL. */
export type LeadEnv = { [key: string]: string | undefined };

export function slackDestination(env: LeadEnv): SlackDestination | null {
  const webhook = env.LEAD_AGENT_SLACK_WEBHOOK_URL?.trim();
  if (webhook) return { kind: "webhook", url: webhook };
  const token = env.SLACK_BOT_TOKEN?.trim();
  const channel = env.LEAD_AGENT_SLACK_CHANNEL?.trim();
  if (token && channel) return { kind: "bot", token, channel };
  return null;
}

export function leadAgentEnabled(env: LeadEnv): boolean {
  const value = (env.LEAD_AGENT_ENABLED ?? "").trim().toLowerCase();
  return value === "true" || value === "1";
}

export async function postSlackPayload(
  payload: SlackPayload,
  destination: SlackDestination,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  if (destination.kind === "webhook") {
    const response = await fetchImpl(destination.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`slack webhook ${response.status}`);
    return;
  }

  const response = await fetchImpl("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      "content-type": "application/json; charset=utf-8",
      authorization: `Bearer ${destination.token}`,
    },
    body: JSON.stringify({
      channel: destination.channel,
      text: payload.text,
      blocks: payload.blocks,
      unfurl_links: false,
      unfurl_media: false,
    }),
  });
  const body = (await response.json()) as { ok?: boolean; error?: string };
  if (!response.ok || body.ok === false) throw new Error(`slack api ${body.error ?? response.status}`);
}

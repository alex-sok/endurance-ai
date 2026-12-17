import { after } from "next/server";
import { z } from "zod";
import { leadSchema, recordLead, sameSite } from "@/lib/website-leads";
import OpenAI from "openai";
import { rateLimit, getIP } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const maxDuration = 50;

function sanitize(value: unknown, maxLen = 500): string {
  return String(value ?? "")
    .trim()
    .replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c] ?? c))
    .slice(0, maxLen);
}

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

export type NotifyPayload =
  | {
      type: "mission-intake";
      name: string;
      email: string;
      company: string;
      mission: string;
      obstacle: string;
      stakes: string;
      internalChallenges: string;
      messages: ConversationMessage[];
    }
  | {
      type: "talk-to-team";
      messages: ConversationMessage[];
    }
  | {
      type: "lead-capture";
      name: string;
      email: string;
      company: string;
      messages: ConversationMessage[];
    };

interface ScoreResult {
  score: number;
  reasoning: string;
}

// ── Score the conversation with Grok ─────────────────────────────────────────
async function scoreConversation(
  messages: ConversationMessage[],
  context: string
): Promise<ScoreResult> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { score: 0, reasoning: "Scoring unavailable." };

  // Instantiate inside the function so the SDK never runs at build time
  const client = new OpenAI({ apiKey, baseURL: "https://api.x.ai/v1" });

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Prospect" : "Assistant"}: ${m.content}`)
    .join("\n\n");

  try {
    const res = await client.chat.completions.create({
      model: "grok-3",
      max_tokens: 256,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You score inbound prospect conversations for Endurance AI Labs, a strategic AI advisory firm.
Return ONLY valid JSON: { "score": number 0-100, "reasoning": "2-3 sentences max" }

Scoring criteria:
- 80-100: Strong buyer. Completed mission intake with specific problem, urgency/mandate signals, asks about pricing or timeline, decision-maker language.
- 60-79: Warm lead. Engaged deeply, real initiative in mind, substantive follow-up questions.
- 40-59: Exploratory. Browsing and learning, no specific initiative articulated yet.
- 20-39: Low engagement. Generic questions, no real problem shared.
- 0-19: Minimal signal. Bounced quickly or off-topic.`,
        },
        {
          role: "user",
          content: `Context: ${context}\n\nConversation:\n${transcript}`,
        },
      ],
    });

    const parsed = JSON.parse(res.choices[0]?.message?.content ?? "{}");
    return {
      score: typeof parsed.score === "number" ? Math.min(100, Math.max(0, parsed.score)) : 0,
      reasoning: parsed.reasoning ?? "",
    };
  } catch {
    return { score: 0, reasoning: "Scoring failed." };
  }
}

// ── Slack message ─────────────────────────────────────────────────────────────
function buildSlackMessage(payload: NotifyPayload, score: ScoreResult) {
  const emoji = score.score >= 75 ? "🔥" : score.score >= 50 ? "⚡" : "💬";
  const label = score.score >= 75 ? "Hot" : score.score >= 50 ? "Warm" : "Cool";

  const headerText =
    payload.type === "mission-intake" ? `${emoji} New Mission Intake`
    : payload.type === "lead-capture"  ? `${emoji} New Lead Captured`
    : `${emoji} Talk-to-Team Request`;

  const blocks: object[] = [
    {
      type: "header",
      text: { type: "plain_text", text: headerText, emoji: true },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: score.reasoning
          ? `*${label} lead — ${score.score}/100*\n${score.reasoning}`
          : `*${label} lead — ${score.score}/100*`,
      },
    },
    { type: "divider" },
  ];

  if (payload.type === "mission-intake") {
    blocks.push({
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Name*\n${payload.name || "—"}` },
        { type: "mrkdwn", text: `*Email*\n${payload.email ? `<mailto:${payload.email}|${payload.email}>` : "—"}` },
        { type: "mrkdwn", text: `*Company*\n${payload.company || "—"}` },
      ],
    });
    blocks.push({ type: "divider" });
    blocks.push({
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Mission*\n${payload.mission}` },
        { type: "mrkdwn", text: `*Obstacle*\n${payload.obstacle}` },
        { type: "mrkdwn", text: `*Stakes*\n${payload.stakes}` },
        { type: "mrkdwn", text: `*Internal Challenges*\n${payload.internalChallenges}` },
      ],
    });
  } else if (payload.type === "lead-capture") {
    blocks.push({
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Name*\n${payload.name || "—"}` },
        { type: "mrkdwn", text: `*Email*\n${payload.email ? `<mailto:${payload.email}|${payload.email}>` : "—"}` },
        { type: "mrkdwn", text: `*Company*\n${payload.company || "—"}` },
      ],
    });
  } else {
    blocks.push({
      type: "section",
      text: { type: "mrkdwn", text: "Someone clicked the briefing CTA." },
    });
  }

  blocks.push({
    type: "actions",
    elements: [
      {
        type: "button",
        text: { type: "plain_text", text: "Reply →", emoji: true },
        url: "mailto:hello@endurancelabs.ai",
        style: "primary",
      },
    ],
  });

  return { blocks };
}

const notification = z.object({
  type: z.enum(["lead-capture", "mission-intake", "talk-to-team"]),
  messages: z.array(z.object({
    role: z.enum(["assistant","user"]), content: z.string().max(24_000),
  })).max(150).optional().default([]),
});

export async function POST(request: Request) {
  if (!sameSite(request)) return new Response(null, {status:403});
  if (!rateLimit("notify:" + getIP(request), 8, 60_000)) return new Response(null,{status:429});
  if (!request.headers.get("content-type")?.includes("application/json")) return new Response(null,{status:415});
  const raw = await request.json().catch(() => null);
  if (raw?.website) return Response.json({ok:true});
  const checked = notification.safeParse(raw);
  if (!checked.success) return new Response(null,{status:400});
  const {type, messages} = checked.data;
  if (type === "talk-to-team") {
    after(() => notifyTeam({type,messages}));
    return Response.json({ok:true});
  }

  const mission = type === "mission-intake";
  const lead = leadSchema.safeParse({
    ...raw, source:"advisor",
    message:mission ? [raw.mission, raw.obstacle, raw.stakes, raw.internalChallenges]
      .filter(v => typeof v === "string").join("\n").slice(0,1000) : raw.message,
  });
  if (!lead.success) return new Response(null, {status:400});
  const {name,email,company} = lead.data;
  const info = {name:sanitize(name),email:sanitize(email,254),company:sanitize(company),messages};
  const payload: NotifyPayload = mission ? {
    ...info,type,mission:sanitize(raw.mission),obstacle:sanitize(raw.obstacle),
    stakes:sanitize(raw.stakes),internalChallenges:sanitize(raw.internalChallenges),
  } : {...info,type};

  try {
    const meeting = await recordLead(lead.data);
    after(() => notifyTeam(payload));
    return Response.json({ok:true,...meeting},{headers:{"Cache-Control":"private, no-store"}});
  } catch {
    console.error("[notify] CRM submission incomplete");
    return new Response(null,{status:503});
  }
}

// Keep the advisor's team notifications independent of scheduling.
async function notifyTeam(payload: NotifyPayload) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  const context =
    payload.type === "mission-intake"
      ? `Prospect completed the full mission intake. Name: ${payload.name || "unknown"}. Company: ${payload.company || "unknown"}. Mission: ${payload.mission}`
      : payload.type === "lead-capture"
      ? `Prospect provided contact info through chat. Name: ${payload.name || "unknown"}. Company: ${payload.company || "unknown"}.`
      : "Prospect clicked the Talk to Team CTA.";

  // Race scoring against a 6s timeout — Slack sends regardless
  const timeout = new Promise<ScoreResult>((resolve) =>
    setTimeout(() => resolve({ score: 0, reasoning: "" }), 6000)
  );
  const score = await Promise.race([
    scoreConversation(payload.messages, context),
    timeout,
  ]);

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(buildSlackMessage(payload, score)), signal:AbortSignal.timeout(5000),
      });
      if (!res.ok) console.error("[notify] Slack returned", res.status);
    } catch {
      console.error("[notify] Slack unavailable");
    }
  }

  try {
    const db = await createClient(true);
    const {error} = await db.from("site_leads").insert({
      type:payload.type, score:score.score || null, score_reasoning:score.reasoning || null,
      ...(payload.type === "talk-to-team" ? {} : {
        name:payload.name, email:payload.email, company:payload.company,
      }),
      ...(payload.type === "mission-intake" && {
        mission:payload.mission, obstacle:payload.obstacle,
        stakes:payload.stakes, internal_challenges:payload.internalChallenges,
      }),
    });
    if (error) console.error("[notify] DB insert failed", error.code);
  } catch {
    console.error("[notify] DB insert unavailable");
  }
}

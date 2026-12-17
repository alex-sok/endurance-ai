import { sameOrigin } from "@/lib/http-security";
import { readConversation, advisorResponse } from "@/lib/advisor";
import { cookies } from "next/headers";
import { rateLimit, getIP } from "@/lib/rate-limit";
import { hasPortalStore, createClient } from "@/lib/supabase/server";
import { verifySession } from "@/lib/sessions";
import { embedText } from "@/lib/embed";

export const dynamic = "force-dynamic";

// ── Build the portal system prompt ────────────────────────────────────────────
function buildSystemPrompt(
  clientName: string,
  heroTitle: string | null,
  heroBody: string | null,
  retrievedContext: string
): string {
  return `You are the Mission AI for ${clientName}, a private AI advisor with access to ${clientName}'s documents, strategy, and engagement context.

You answer questions about ${clientName}'s business, strategy, and operations using the knowledge base below. You also help them understand the AI work Endurance AI Labs is doing with them.

## About this engagement
${heroTitle ? `Engagement title: ${heroTitle}` : ""}
${heroBody ? `Overview: ${heroBody}` : ""}

## Knowledge base
${retrievedContext || "No documents have been synced yet."}

## How to respond
- Be direct, specific, and concise. This is a C-suite audience.
- Answer questions using the knowledge base above whenever relevant.
- If a question isn't covered in the knowledge base, say so briefly and offer to connect them with the Endurance AI Labs team.
- Ask only one question per response. Never stack questions.
- When referencing the calendar link, always format it as a markdown hyperlink.
- Keep responses focused — this is an advisory context, not a chatbot.

## Endurance AI Labs
Company leadership includes Alex Sok (CEO) and Sid Bhambhani (CTO).
Contact: hello@endurancelabs.ai
Book a call: [Schedule a briefing](/book)`;
}


// ── Handler ───────────────────────────────────────────────────────────────────
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  if (!sameOrigin(request) || !hasPortalStore() || !/^[a-z0-9-]{1,100}$/.test(slug)) return new Response(null,{status:403});
  // Rate limiting
  const ip = getIP(request);
  if (!await rateLimit("portal/[slug]/chat:" + ip, 15, 60_000)) {
    return new Response("Too many requests", { status: 429 });
  }

  // Fetch portal (service role to access password_hash for auth check)
  const supabase = await createClient(true);
  const { data: portal, error } = await supabase
    .from("portals")
    .select("id, client_name, hero_title, hero_body, is_published, password_hash")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !portal) {
    return new Response("Portal not found", { status: 404 });
  }

  // ── Auth gate: require valid portal cookie if portal is password-protected ──
  if (portal.password_hash) {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get(`portal_auth_${slug}`)?.value;
    if (!await verifySession(authCookie,"portal:" + slug,portal.password_hash)) {
      return new Response("Unauthorized", { status: 401 });
    }
  }

  const input = await readConversation(request);
  if (!input.success) return new Response(null,{status:400});
  const { messages } = input.data;
  if (!await rateLimit("portal-daily:" + portal.id,150,86_400_000)) return new Response(null,{status:429});

  // RAG: embed the last user message and retrieve relevant chunks
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
  let retrievedContext = "";

  if (lastUserMessage) {
    const embedding = await embedText(lastUserMessage.content,request.signal);
    if (embedding) {
      const { data: chunks } = await supabase.rpc("match_chunks", {
        query_embedding: embedding,
        match_portal_id: portal.id,
        match_count: 5,
        match_threshold: 0.3,
      });
      if (chunks && chunks.length > 0) {
        retrievedContext = chunks
          .map((c: { content: string }, i: number) => `[${i + 1}] ${c.content.slice(0,2400)}`)
          .join("\n\n");
      }
    }
  }

  const systemPrompt = buildSystemPrompt(
    portal.client_name,
    portal.hero_title,
    portal.hero_body,
    retrievedContext
  );

  return advisorResponse(request,messages,systemPrompt,"grok-3","portal");
}

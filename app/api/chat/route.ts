import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import { getIP, rateLimit } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/http-security";
import { readConversation, advisorResponse } from "@/lib/advisor";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null,{status:403});
  if (!await rateLimit("chat:"+getIP(request),12,60_000)) return new Response(null,{status:429});
  const input = await readConversation(request);
  if (!input.success) return new Response(null,{status:400});
  // Conversations are transient. Only an explicit inquiry writes to the CRM.
  return advisorResponse(request,input.data.messages,SYSTEM_PROMPT,"grok-4.20-reasoning","public");
}

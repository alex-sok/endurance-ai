import { z } from "zod";
import { getVercelOidcToken } from "@vercel/oidc";
import { readJson, privateHeaders } from "@/lib/http-security";
import { rateLimit } from "@/lib/rate-limit";
import { nonProduction } from "@/lib/security-store";

export const transcript = z.array(z.object({
  role:z.enum(["user","assistant"]), content:z.string().min(1).max(4000),
})).max(32).refine(rows => rows.reduce((n,row) => n + row.content.length,0) <= 18_000);
type Conversation = z.infer<typeof transcript>;
const input = z.object({
  messages:transcript.refine(rows => rows.at(-1)?.role === "user"),
  session_id:z.string().uuid().nullish(),
});

export async function readConversation(request: Request) {
  return input.safeParse(await readJson(request,65_536).catch(() => null));
}
export async function advisorResponse(request: Request, messages:Conversation, instructions:string, model:string, audience:"public"|"portal") {
  // Vercel's short-lived deployment identity keeps the production xAI key off staging.
  const gateway = audience === "public" && nonProduction &&
    process.env.VERCEL_TARGET_ENV === "staging" && !process.env.STAGING_XAI_API_KEY;
  const key = gateway ? await getVercelOidcToken().catch(() => undefined) :
    nonProduction ? process.env.STAGING_XAI_API_KEY : process.env.XAI_API_KEY;
  const endpoint = gateway ? "https://ai-gateway.vercel.sh/v1/chat/completions" : "https://api.x.ai/v1/responses";
  if (gateway) model = "openai/gpt-4.1-mini";
  if (!key) return new Response("The advisor is unavailable. Please use the booking form.",{status:503,headers:privateHeaders});
  if (!await rateLimit("ai:daily",nonProduction ? 80 : 500,86_400_000)) return new Response(null,{status:429});
  const stop = new AbortController();
  const signal = AbortSignal.any([request.signal,stop.signal,AbortSignal.timeout(30_000)]);
  const output = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let didWrite=false;
      try {
        const res = await fetch(endpoint,{
          method:"POST",signal,redirect:"error",cache:"no-store",
          headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
          body:JSON.stringify(gateway ? {
            model, messages:[{role:"system",content:instructions},...messages], stream:true, max_tokens:1200,
          } : {model,instructions,input:messages,stream:true,max_output_tokens:1200}),
        });
        if (!res.ok || !res.body) {
          console.error("[advisor] Service unavailable",res.status);
          throw new Error();
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "", bytes=0;
        for (;;) {
          const {done,value} = await reader.read();
          if (done) break;
          bytes+=value.byteLength;
          if(bytes>1_000_000) throw new Error();
          buffer+=decoder.decode(value,{stream:true});
          const lines=buffer.split("\n");
          buffer=lines.pop() ?? "";
          for(const line of lines) {
            if (!line.startsWith("data:")) continue;
            const data=line.slice(5).trim();
            if (!data || data==="[DONE]") continue;
            const event=JSON.parse(data);
            const delta = gateway ? event.choices?.[0]?.delta?.content :
              event.type === "response.output_text.delta" ? event.delta : undefined;
            if (typeof delta==="string" && delta) {
              controller.enqueue(output.encode(delta));
              didWrite=true;
            }
          }
        }
        if (!didWrite) throw new Error();
      } catch {
        if (!stop.signal.aborted && !request.signal.aborted) {
          controller.enqueue(output.encode("\n\nThe advisor is temporarily unavailable. Please try again or [book a time](/book)."));
        }
      } finally {
        if (!stop.signal.aborted) controller.close();
        stop.abort();
      }
    },
    cancel() { stop.abort(); },
  });
  return new Response(stream,{headers:{...privateHeaders,"Content-Type":"text/plain; charset=utf-8","X-Content-Type-Options":"nosniff"}});
}

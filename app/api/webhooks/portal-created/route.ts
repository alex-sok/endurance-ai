import { signedEvent } from "@/lib/webhook";
import { nonProduction } from "@/lib/security-store";

export async function POST(request: Request) {
  const event = await signedEvent(request);
  if (!event) return new Response(null,{status:401});
  const record = event.record ?? event;
  const url = nonProduction ? process.env.STAGING_SLACK_WEBHOOK : process.env.SLACK_WEBHOOK_URL;
  if (url && record.is_published === true) {
    try {
      const r = await fetch(url,{
        method:"POST", redirect:"error", signal:AbortSignal.timeout(5000),
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({text:"A client portal was published. Review it in Mission Control.", unfurl_links:false}),
      });
      if (!r.ok) return new Response(null,{status:502});
    } catch { return new Response(null,{status:502}); }
  }
  return new Response(null,{status:204});
}

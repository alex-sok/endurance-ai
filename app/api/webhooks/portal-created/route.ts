import { portalEvent, slackDestination } from "@/lib/webhook";

export async function POST(request: Request) {
  const event = await portalEvent(request, "x-webhook-secret");
  if (!event) return new Response(null,{status:401});
  const record = event.record ?? event;
  const url = slackDestination();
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
  return new Response("ok",{status:200});
}

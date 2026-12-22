import { claim, finish } from "./security-store.ts";

export function checkTrafficHook(hook: string) {
  // Keep this separate from the webhook for lead notifications.
  if (!/^https:\/\/hooks\.slack\.com\/services\/[\w-]+\/[\w-]+\/[\w-]+$/.test(hook) ||
      hook === process.env.SLACK_WEBHOOK_URL) throw new Error("Dedicated Slack destination required");
}

export async function postTraffic(report: {day:string; text:string}, hook: string) {
  checkTrafficHook(hook);
  const key = "website-traffic:" + report.day;
  if (!await claim(key, 8 * 86400_000)) return "already claimed";

  // Only retry an explicit rate limit. If the connection drops after Slack
  // receives the message, keep the claim to avoid an ambiguous double post.
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(hook, {
      method:"POST", redirect:"error", signal:AbortSignal.timeout(10000),
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({text:report.text,unfurl_links:false,unfurl_media:false}),
    }).catch(() => null);
    if (!response) throw new Error("Slack delivery uncertain. Check the channel.");
    if (response.status === 429 && attempt === 0) {
      const seconds = Number(response.headers.get("retry-after") || "1");
      if (Number.isFinite(seconds) && seconds > 0 && seconds <= 15) {
        await new Promise(resolve => setTimeout(resolve,seconds * 1000));
        continue;
      }
    }
    if (!response.ok || (await response.text()).trim() !== "ok") {
      if (response.status >= 400 && response.status < 500) await finish(key);
      throw new Error("Slack did not confirm delivery (" + response.status + ")");
    }
    await finish(key,"sent");
    return "sent";
  }
}

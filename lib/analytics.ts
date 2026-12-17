import { z } from "zod";
import { readJson } from "@/lib/http-security";

const section = z.string().max(120).regex(/^[^\x00-\x1f<>?#]*$/).nullish();
const duration = z.number().int().nonnegative().max(86_400).nullish();
const event = z.object({
  type:z.enum(["section_view","page_exit","chat_open","cta_click","session_start"]),
  session_id:z.string().uuid().optional(),
  section_slug:section,last_section:section,
  duration_seconds:duration,last_section_duration:duration,
});
export async function readEvent(request:Request) {
  const result = event.safeParse(await readJson(request,4096).catch(() => null));
  return result.success ? result.data : null;
}

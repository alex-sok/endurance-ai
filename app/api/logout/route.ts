import { cookies } from "next/headers";
import { sameOrigin } from "@/lib/http-security";
import { revoke } from "@/lib/sessions";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null,{status:403});
  const jar = await cookies();
  for (const {name,value} of jar.getAll()) {
    if (!/^(admin_auth|(?:portal_auth|portal_sid|proposal_auth)_[a-z0-9-]{1,100}|endurance-(?:logistics|investments|copperline)-access|web_visitor)$/.test(name)) continue;
    await revoke(value);
    jar.delete(name);
  }
  if (request.headers.get("accept") === "application/json") {
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  }
  return new Response(null,{status:303,headers:{Location:"/", "Cache-Control":"no-store"}});
}

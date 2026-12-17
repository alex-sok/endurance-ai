import { allowed, gateCookie } from "@/lib/gates";
import type { NextRequest } from "next/server";

const base = "https://copperline-portal-gray.vercel.app";
export async function GET(req: NextRequest, {params}: {params: Promise<{path?: string[]}>}) {
  if (!await allowed("copperline",req.cookies.get(gateCookie("copperline"))?.value)) return new Response(null,{status:403});
  const { path = [] } = await params;
  if (path.some(p => !p || p === "." || p === ".." || /[\\\\/]/.test(p))) return new Response(null,{status:400});
  const url = new URL("/copperline" + path.map(p => "/" + encodeURIComponent(p)).join(""),base);
  url.search = req.nextUrl.search;
  const headers = new Headers();
  for (const key of ["accept","range","rsc","next-router-state-tree","next-router-prefetch"]) {
    const value = req.headers.get(key);
    if (value) headers.set(key,value);
  }
  const res = await fetch(url,{headers,cache:"no-store",redirect:"manual",signal:AbortSignal.timeout(15000)});
  if (res.status>=300 && res.status<400) return new Response(null,{status:502});
  const outbound = new Headers({"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"});
  for (const key of ["content-type","content-range","accept-ranges","vary"]) {
    const value = res.headers.get(key);
    if (value) outbound.set(key,value);
  }
  return new Response(res.body,{headers:outbound,status:res.status});
}

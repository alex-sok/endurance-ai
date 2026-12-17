import { NextResponse, type NextRequest } from "next/server";
import { gates, allowed, gateCookie } from "@/lib/gates";

// External static demos have no need for first-party credentials.
function demoRequest(req: NextRequest) {
  const headers = new Headers();
  for (const key of [
    "host", "accept", "accept-encoding", "accept-language", "range", "if-range",
    "if-none-match", "if-modified-since", "rsc", "next-router-prefetch",
  ]) {
    const value = req.headers.get(key);
    if (value) headers.set(key,value);
  }
  return NextResponse.next({request:{headers}});
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/logistics/new") {
    const url = new URL(req.url);
    url.pathname = "/logistics/new/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname.startsWith("/logistics/new/")) return demoRequest(req);
  const gate = gates.find(name => pathname === "/" + name || pathname.startsWith("/" + name + "/"));
  if (!gate) return demoRequest(req);
  if (pathname === "/" + gate + "/access") return NextResponse.next();
  const authorized = await allowed(gate,req.cookies.get(gateCookie(gate))?.value);
  const response = authorized ? NextResponse.next() : NextResponse.redirect(new URL("/" + gate + "/access",req.url));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  return response;
}
export const config = {
  matcher: [
    "/logistics/:path*", "/investments/:path*", "/copperline/:path*",
    "/1100/:path*", "/BPOS/:path*", "/remi/:path*", "/margins/:path+",
    "/law/:path*", "/hospitality/:path*", "/wealthmanagement/:path*",
    "/blackmont/:path*", "/evolve/:path*", "/rosemont/:path*",
  ],
};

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

// These routes already require dynamic rendering. Give Next a fresh nonce
// for its bootstrap and hydration scripts before it renders the response.
function privateDocument(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const development = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const policy = [
    "default-src 'self'", "script-src 'nonce-" + nonce + "' 'strict-dynamic'" + development,
    "script-src-attr 'none'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'",
    "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ");
  const request = new Headers(req.headers);
  request.set("Content-Security-Policy",policy);
  request.set("x-page-nonce",nonce);
  const response = NextResponse.next({request:{headers:request}});
  response.headers.set("Content-Security-Policy",policy);
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  if (req.nextUrl.pathname !== "/book") response.headers.set("X-Robots-Tag","noindex, nofollow");
  return response;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/book" || /^\/(admin|mission)(\/|$)/.test(pathname)) return privateDocument(req);
  if (pathname === "/logistics/new") {
    const url = new URL(req.url);
    url.pathname = "/logistics/new/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname.startsWith("/logistics/new/")) return demoRequest(req);
  const gate = gates.find(name => pathname === "/" + name || pathname.startsWith("/" + name + "/"));
  if (!gate) return demoRequest(req);
  if (pathname === "/" + gate + "/access") return privateDocument(req);
  const authorized = await allowed(gate,req.cookies.get(gateCookie(gate))?.value);
  if (authorized && gate !== "copperline") return privateDocument(req);
  const response = authorized ? NextResponse.next() : NextResponse.redirect(new URL("/" + gate + "/access",req.url));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  return response;
}
export const config = {
  matcher: [
    "/admin/:path*", "/mission/:path*", "/book",
    "/logistics/:path*", "/investments/:path*", "/copperline/:path*",
    "/1100/:path*", "/BPOS/:path*", "/remi/:path*", "/margins/:path+",
    "/law/:path*", "/hospitality/:path*", "/wealthmanagement/:path*",
    "/blackmont/:path*", "/evolve/:path*", "/rosemont/:path*",
  ],
};

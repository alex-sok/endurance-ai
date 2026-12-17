// The adapter has already copied the prerenders when "next build" returns.
// Seal the files served by the chosen host, without modifying the source HTML.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { staticScripts } from "./static-scripts.mjs";

const hosted = existsSync(".next/output/functions/index.prerender-fallback.html");
const {routes} = JSON.parse(readFileSync(".next/prerender-manifest.json","utf8"));
const pages = Object.entries(routes).filter(([,v])=>v.dataRoute?.endsWith(".rsc")).map(([route])=>route);
if (!pages.includes("/")) throw new Error("Missing prerendered homepage");
const files = new Set();
for (const route of pages) {
  const name = route === "/" ? "index" : route.slice(1);
  if (!hosted) files.add(join(".next/server/app",name+".html"));
  else {
    const file = join(".next/output/functions",name+".prerender-fallback.html");
    if (route === "/_not-found" && !existsSync(file)) files.add(".next/output/static/404.html");
    else files.add(file);
  }
}
for (const status of [404,500]) {
  const file = join(hosted ? ".next/output/static" : ".next/server/pages",status+".html");
  if (existsSync(file)) files.add(file);
}
for (const path of files) {
  const html = readFileSync(path,"utf8");
  const head = html.indexOf("<head>");
  if (head < 0 || (html.includes("<script") && html.indexOf("<script") < head)) {
    throw new Error("Unexpected prerender head in " + path);
  }
  const meta = '<meta http-equiv="Content-Security-Policy" content="' +
    staticScripts(html) + "; script-src-attr 'none'; object-src 'none'; base-uri 'none'" + '"/>';
  if (html.includes(meta)) continue;
  const sealed = html.replace(/<head>(?:<meta charSet="utf-8"\s*\/?>)?/i, match=>match+meta);
  writeFileSync(path,sealed);
}
console.log("Applied script hashes to",files.size,hosted ? "hosted" : "local","static documents");

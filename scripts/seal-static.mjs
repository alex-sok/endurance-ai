// Apply an additional, restrictive policy to the generated document before
// Vercel snapshots the prerenders. Keep the HTTP anti-framing policy as well.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { staticScripts } from "./static-scripts.mjs";
const dir = ".next/server/app";
const files = readdirSync(dir, {recursive:true}).filter(p => p.endsWith(".html"));
if (!files.includes("index.html")) throw new Error("Missing prerendered homepage");
for (const file of files) {
  const path = join(dir,file);
  const html = readFileSync(path,"utf8");
  const head = html.indexOf("<head>");
  if (head < 0 || (html.includes("<script") && html.indexOf("<script") < head)) {
    throw new Error("Unexpected prerender head in " + file);
  }
  const meta = '<meta http-equiv="Content-Security-Policy" content="' +
    staticScripts(html) + "; script-src-attr 'none'; object-src 'none'; base-uri 'none'" + '"/>';
  // Keep the UTF-8 declaration in the first 1024 bytes of the document.
  const sealed = html.replace(/<head>(?:<meta charSet="utf-8"\s*\/?>)?/i, match=>match+meta);
  writeFileSync(path,sealed);
}
console.log("Applied script hashes to",files.length,"static documents");

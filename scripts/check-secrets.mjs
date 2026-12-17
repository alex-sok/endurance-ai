// Only scan files in this checkout. Never print matching lines or secret values.
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { extname } from "node:path";

const patterns = [
  ["password verifier", /\$2[ayb]\$\d{2}\$[./A-Za-z0-9]{53}/],
  ["private key", /-----BEGIN (?:[\w ]+ )?PRIVATE KEY-----/],
  ["database login", /postgres(?:ql)?:\/\/[^/\s:]+:[^$\s@/]+@/i],
  ["webhook", /hooks\.slack\.com\/services\/[A-Z0-9]{8,}\/[A-Z0-9]{8,}\/[\w-]{15,}/i],
  ["provider token", /\b(?:gh[pousr]_[\w]{32,}|github_pat_[\w]{60,}|sk-(?:proj-)?[\w-]{35,}|xai-[\w-]{35,}|sb_secret_[\w-]{24,}|xox[baprs]-[\w-]{24,})\b/],
  ["embedded credential", /\b[\w]*(?:_SECRET|_API_KEY|_PASSWORD|_TOKEN)\s*[:=]\s*["'][a-zA-Z\d._/+!=-]{16,}["']/i],
];
const types = /\.(?:[cm]?[jt]sx?|json|mdx?|html?|sql|ya?ml|toml|sh|txt|py|pem|key|conf|ini|xml|env)$/i;
const files = execFileSync("git",["ls-files","--cached","--others","--exclude-standard","-z"],
  {encoding:"utf8",maxBuffer:16*1024*1024}).split("\0").filter(Boolean);
let violations = 0;
let checked = 0;
for (const file of new Set(files)) {
  if (/(?:^|\/)\.env(?:$|\.)/.test(file) && !/\.(example|sample|template)$/.test(file)) {
    // 1Password templates may contain references only.
    if (file.endsWith(".op") && lstatSync(file).isFile() && readFileSync(file,"utf8")
        .split(/\r?\n/).every(s => !s.trim() || /^\s*#/.test(s) ||
          /^\w+=("?)\{\{\s*op:\/\/[^{}]+\}\}\1$/.test(s))) continue;
    console.error("Environment file in checkout",JSON.stringify(file));
    violations++;
    continue;
  }
  if (!types.test(file) || !lstatSync(file,{throwIfNoEntry:false})?.isFile()) continue;
  checked++;
  const rules = extname(file)===".sql" ? [...patterns,[
    "possible literal portal password", /--.*\b(?:plaintext|password|passcode)\s*(?:is\s+|[:=]\s*)[^\s]{6,}/i,
  ]] : patterns;
  const content = readFileSync(file,"utf8");
  for (const [name, pattern] of rules) {
    const position = content.search(pattern);
    if (position === -1) continue;
    console.error(name,JSON.stringify(file),"line",content.slice(0,position).split("\n").length);
    violations++;
  }
}
console.log("Source files checked",checked,"findings",violations);
if (violations) process.exitCode=1;

import { z } from "zod";
import { publicPages } from "./seo.ts";
import { aiHosts, searchHosts } from "./search-referral.ts";
import { rows, type Reader } from "./website-traffic.ts";

// Only fixed categories leave Vercel. Never ask for a raw referring URL,
// an arbitrary hostname or a page-by-source cross tab.
const hosts = new Map<string,string[]>();
for (const [hostname,label] of Object.entries({...searchHosts, ...aiHosts})) {
  const names = hosts.get(label) ?? [];
  names.push(hostname, "www." + hostname);
  hosts.set(label,names);
}
for (const [label,names] of Object.entries({
  LinkedIn:["linkedin.com","lnkd.in"], X:["t.co","twitter.com","x.com"],
  Reddit:["reddit.com"], Facebook:["facebook.com","fb.com"], Instagram:["instagram.com"],
  YouTube:["youtube.com","youtu.be"], TikTok:["tiktok.com"], Threads:["threads.com","threads.net"],
})) hosts.set(label,names.flatMap(host => [host,"*."+host]));

const metric = { metric:"vercel.cdn_request.count", aggregation:"count" } as const;
const sources = Array.from(hosts,([name,names]) => ({
  name, key:name.toLowerCase(),
  filter:"referrerHostname:(" + names.map(h => h.startsWith("*") ? h : '"' + h + '"').join(" or ") + ")",
}));
const sourceMetrics = {
  requests:metric,
  internal:{...metric,filter:'referrerHostname:("endurancelabs.ai" or *.endurancelabs.ai)'},
  direct:{...metric,filter:'referrerHostname:""'},
  ...Object.fromEntries(sources.map(s => [s.key,{...metric,filter:s.filter}])),
};

type Pair = [string,number];
const sum = (pairs: Pair[]) => pairs.reduce((n,[,v]) => n+v,0);
const order = ([a,n]: Pair,[b,m]: Pair) => m-n || a.localeCompare(b,"en");
const list = (allowed: (key: string) => boolean, limit: number) =>
  z.array(z.tuple([z.string().refine(allowed),z.int().positive()])).max(limit)
    .refine(items => new Set(items.map(([key])=>key)).size === items.length);
export const topPages = list(path => Object.hasOwn(publicPages,path),5);
export const referrers = z.strictObject({
  internal:z.int().nonnegative(), direct:z.int().nonnegative(),
  external:list(name => hosts.has(name) || name === "Other sites",hosts.size+1),
});
export const referralTotal = (r: z.infer<typeof referrers>) => r.direct + r.internal + sum(r.external);

type Query = Pick<Parameters<Reader>[0],"scope" | "filter" | "timeRange">;
export async function collectPages(read: Reader, query: Query, requests: number) {
  if (!requests) return [];
  const result = await rows(read,{...query,metrics:{requests:metric},groupBy:["requestPath"],rowLimit:10000});
  const pages = new Map<string,number>();
  for (const {dimensions,values} of result) {
    const path = dimensions.requestPath;
    if (Object.keys(dimensions).length !== 1 || !path || !Object.hasOwn(publicPages,path) ||
        pages.has(path) || !values.requests) throw new Error("Invalid public page counts");
    pages.set(path,values.requests);
  }
  const entries = Array.from(pages);
  if (sum(entries) !== requests) throw new Error("Page counts differ from server total");
  return entries.sort(order).slice(0,5);
}

export async function collectReferrers(read: Reader,query: Query,requests: number) {
  if (!requests) return {direct:0,internal:0,external:[]};
  const result = await rows(read,{...query,metrics:sourceMetrics,groupBy:[],rowLimit:1});
  if (result.length !== 1 || Object.keys(result[0].dimensions).length ||
      result[0].values.requests !== requests) throw new Error("Incomplete referral counts");
  const values = result[0].values;
  const direct = Number(values.direct), internal = Number(values.internal);
  const external: Pair[] = [];
  for (const {key,name} of sources) if (values[key]) external.push([name,Number(values[key])]);
  const other = requests - direct - internal - sum(external);
  if (other < 0) throw new Error("Overlapping referral counts");
  if (other) external.push(["Other sites",other]);
  return {direct,internal,external:external.sort(order)};
}

const num = (n: number) => n.toLocaleString("en-US");
const ranked = (pairs: Pair[]) => pairs.map(([label,n]) =>
  (label === "/" ? "Home" : label) + " (" + num(n) + ")").join(" · ");

export function breakdownLines(pages?: Pair[], refs?: z.infer<typeof referrers>) {
  const lines = ["*Top pages by requests* · " + (pages ? ranked(pages) || "None recorded" : "unavailable")];
  if (!refs) return [...lines,"*Traffic sources* · unavailable"];
  lines.push("*Traffic sources* · " + num(sum(refs.external)) + " external · " +
    num(refs.direct) + " direct or unknown · " + num(refs.internal) + " internal");
  if (refs.external.length) lines.push("*Top external referrers* · " + ranked(refs.external.slice(0,5)));
  return lines;
}

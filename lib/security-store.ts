import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import postgres from "postgres";

let connection: ReturnType<typeof postgres> | undefined;
export const hosted = Boolean(process.env.VERCEL_ENV || process.env.VERCEL);
export const nonProduction = hosted && process.env.VERCEL_ENV !== "production";
export const hasStore = () => Boolean(process.env.WEBSITE_DATABASE_URL);

export function store() {
  const url = process.env.WEBSITE_DATABASE_URL;
  if (!url) throw new Error("Website storage unavailable");
  return connection ??= postgres(url, {
    ssl: "verify-full", max: 3, idle_timeout: 12, connect_timeout: 6, prepare: false,
    connection: { statement_timeout: 5000 },
  });
}
export function secret() {
  const key = process.env.WEBSITE_SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("Session signing unavailable");
  return key;
}
export function fingerprint(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}
export function equal(left: string, right: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return !!left && !!right && timingSafeEqual(digest(left), digest(right));
}

// Only unhosted test fixtures can use process-local state. On Vercel, missing
// storage and outages fail closed before any paid or irreversible operation.
const local = new Map<string, { until: number; count: number; payload: string }>();
function bucket(key: string, ms: number) {
  if (hosted) throw new Error("Website storage unavailable");
  const now = Date.now();
  if (local.size > 512) for (const [k,v] of local) if (v.until <= now) local.delete(k);
  let item = local.get(key);
  if (!item || item.until <= now) {
    item = { until: now + ms, count: 0, payload: "" };
    local.set(key,item);
  }
  return item;
}

export async function consume(key: string, limit: number, ms: number) {
  if (!hasStore()) return ++bucket(key, ms).count <= limit;
  const sql = store();
  const rows = await sql`
    insert into web.limits as l (id, hits, expires)
    values (${fingerprint("quota:" + key)},1,now()+${ms} * interval '1 millisecond')
    on conflict (id) do update set
      hits = case when l.expires <= now() then 1 else l.hits+1 end,
      expires = case when l.expires <= now() then excluded.expires else l.expires end
    where l.expires <= now() or l.hits < ${limit} returning id`;
  return rows.length === 1;
}

export async function claim(id: string, ttl: number, value = "pending") {
  if (!hasStore()) {
    const b = bucket(id, ttl);
    if (b.payload) return false;
    b.payload = value;
    return true;
  }
  const sql = store();
  const result = await sql`insert into web.receipts as r (id, payload, expires)
    values (${fingerprint(id)},${value},now()+${ttl} * interval '1 millisecond')
    on conflict(id) do update set payload=excluded.payload, expires=excluded.expires
    where r.expires <= now() returning id`;
  return result.length === 1;
}
export async function receipt(id: string): Promise<string | undefined> {
  if (!hasStore()) return bucket(id,1).payload || undefined;
  const sql = store();
  const [row] = await sql`select payload from web.receipts where id=${fingerprint(id)} and expires>now()`;
  return row?.payload;
}
export async function finish(id: string, value?: string) {
  if (!hasStore()) {
    if (hosted) throw new Error("Website storage unavailable");
    if (value) bucket(id,1).payload = value;
    else local.delete(id);
    return;
  }
  const sql = store();
  if (value) await sql`update web.receipts set payload=${value} where id=${fingerprint(id)} and payload='pending'`;
  else await sql`delete from web.receipts where id=${fingerprint(id)}`;
}

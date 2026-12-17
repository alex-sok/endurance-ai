import { randomBytes } from "node:crypto";
import { claim, finish, fingerprint, receipt, equal } from "@/lib/security-store";

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const,
  maxAge, path: "/",
});

export async function issueSession(audience: string, binding: string, seconds: number, subject = "") {
  const id = randomBytes(32).toString("base64url");
  const key = "session:" + id;
  const expires = Date.now() + seconds * 1000;
  const tag = fingerprint(JSON.stringify([audience, binding, id, expires, subject]));
  if (!await claim(key, seconds * 1000, JSON.stringify({ tag, expires, subject }))) {
    throw new Error("Session unavailable");
  }
  return id;
}

export async function verifySession(id: string | undefined, audience: string, binding: string) {
  if (!id || !/^[\w-]{43}$/.test(id)) return null;
  try {
    const value = await receipt("session:" + id);
    if (!value) return null;
    const { tag, expires, subject } = JSON.parse(value);
    if (!Number.isSafeInteger(expires) || expires <= Date.now() || typeof subject !== "string") return null;
    const expected = fingerprint(JSON.stringify([audience, binding, id, expires, subject]));
    return equal(tag,expected) ? { subject } : null;
  } catch { return null; }
}

export async function revoke(id?: string) {
  if (id && /^[\w-]{43}$/.test(id)) await finish("session:" + id);
}

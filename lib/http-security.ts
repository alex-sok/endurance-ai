// Apply the limit while reading the stream, including chunked requests.
export async function readBytes(request: Request | Response, max: number) {
  if (Number(request.headers.get("content-length")) > max) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  let size = 0;
  const parts: Uint8Array[] = [];
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        void reader.cancel().catch(() => {});
        throw new RangeError();
      }
      parts.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(parts);
}

export async function readRaw(request: Request, max: number) {
  return new TextDecoder("utf-8", {fatal:true}).decode(await readBytes(request,max));
}

export async function readJson(request: Request, max = 16_384) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new TypeError();
  }
  const data = JSON.parse(await readRaw(request,max));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new TypeError();
  return data;
}

export const privateHeaders = { "Cache-Control": "private, no-store" };
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  return !!origin && origin === new URL(req.url).origin && !["cross-site","same-site"].includes(req.headers.get("sec-fetch-site") ?? "");
}

export function safeReferrer(req: Request) {
  try { return new URL(req.headers.get("referer") ?? "").origin.slice(0,200); }
  catch { return null; }
}

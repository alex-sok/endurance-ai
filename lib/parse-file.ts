import { readBytes } from "@/lib/http-security";

/**
 * Downloads and extracts plain text from file attachments.
 * Supports: PDF (.pdf), Word (.docx), plain text (.txt, .md)
 * Skips: images, spreadsheets, and other binary formats
 */

export async function parseFileFromUrl(
  url: string,
  filename: string
): Promise<string | null> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  if (!["pdf","docx","txt","md","markdown"].includes(ext)) return null;
  // Only Notion-hosted uploads reach this path. Never follow a redirect
  // from a signed attachment URL or send Notion credentials with it.
  try {
    const target = new URL(url);
    if (target.protocol !== "https:" || target.username || target.password || target.port) return null;
    const trusted = [
      "prod-files-secure.s3.us-west-2.amazonaws.com",
      "file.notion.so",
      "secure.notion-static.com",
    ].includes(target.hostname) || (
      target.hostname === "s3.us-west-2.amazonaws.com" &&
      /^\/(prod-files-secure|secure\.notion-static\.com)\//.test(target.pathname)
    );
    if (!trusted) return null;
    const res = await fetch(target,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
    if (!res.ok) return null;
    const buffer = await readBytes(res, 8 * 1024 * 1024);
    if (ext === "pdf") return await parsePdf(buffer);
    if (ext === "docx") return await parseDocx(buffer);
    return buffer.toString("utf-8");
  } catch {
    console.error("[parse-file] Attachment unavailable");
    return null;
  }
}

// ── PDF ───────────────────────────────────────────────────────────────────────

async function parsePdf(buffer: Buffer): Promise<string | null> {
  try {
    // require() avoids the bundler static-analysis issue pdf-parse triggers
    // when imported at the module level (it tries to load test files)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require("pdf-parse");
    const data = await pdfParse(buffer);
    const text = data.text?.trim();
    if (!text) {
      return null;
    }
    return text;
  } catch {
    console.error("[parse-file] Extraction failed");
    return null;
  }
}

// ── DOCX ──────────────────────────────────────────────────────────────────────

async function parseDocx(buffer: Buffer): Promise<string | null> {
  try {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value?.trim();
    if (!text) {
      return null;
    }
    return text;
  } catch {
    console.error("[parse-file] Extraction failed");
    return null;
  }
}

import { portalEvent } from "@/lib/webhook";
import { hasPortalStore, createClient } from "@/lib/supabase/server";
import { notionKey, fetchAndChunkPage } from "@/lib/notion-sync";
import { embeddingKey, embedBatch } from "@/lib/embed";

export const dynamic = "force-dynamic";
// Notion fetches + embedding can take a while for large workspaces
export const maxDuration = 300;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  if (!await portalEvent(request, "x-sync-secret")) return new Response(null,{status:401});

  // ── Check env vars ─────────────────────────────────────────────────────────
  const notionToken = notionKey();
  if (!hasPortalStore() || !notionToken || !embeddingKey()) {
    return Response.json({error:"Sync unavailable."},{status:503});
  }

  // ── Load portal ────────────────────────────────────────────────────────────
  const supabase = await createClient(true);
  const { data: portal, error } = await supabase
    .from("portals")
    .select("id, client_name, config")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !portal) {
    return Response.json({ error: "Portal not found" }, { status: 404 });
  }

  const notionPages: string[] = portal.config?.notion_pages ?? [];
  if (notionPages.length === 0) {
    return Response.json({
      error: "No Notion pages configured. Set config.notion_pages on this portal.",
    }, { status: 400 });
  }



  // ── Fetch + chunk all pages ────────────────────────────────────────────────
  const allChunks = [];
  for (const pageId of notionPages) {

    const chunks = await fetchAndChunkPage(pageId, notionToken);
    allChunks.push(...chunks);

  }

  if (allChunks.length === 0) {
    return Response.json({ message: "No content found in Notion pages", chunks: 0 });
  }

  // ── Embed in batches of 20 ─────────────────────────────────────────────────
  const BATCH_SIZE = 20;
  const embeddings: (number[] | null)[] = [];

  for (let i = 0; i < allChunks.length; i += BATCH_SIZE) {
    const batch = allChunks.slice(i, i + BATCH_SIZE);
    const batchEmbeddings = await embedBatch(batch.map((c) => c.content));
    const nullCount = batchEmbeddings.filter((e) => e === null).length;
    if (nullCount > 0) {
      console.error(`[sync] ${nullCount}/${batchEmbeddings.length} embeddings returned null — check OPENAI_API_KEY`);
    }
    embeddings.push(...batchEmbeddings);

  }

  const nullEmbeddings = embeddings.filter((e) => e === null).length;
  const firstEmbeddingDim = embeddings.find((e) => e !== null)?.length ?? 0;


  if (nullEmbeddings === embeddings.length) {
    return Response.json({
      error: "Embedding service unavailable",
      chunks_found: allChunks.length,
      chunks_embedded: 0,
    }, { status: 500 });
  }

  // ── Clear old chunks from Notion sources, then insert new ones ────────────
  // Delete existing Notion-sourced chunks for this portal before reinserting
  await supabase
    .from("portal_chunks")
    .delete()
    .eq("portal_id", portal.id)
    .not("metadata->>source_url", "is", null);

  // Build rows
  const rows = allChunks
    .map((chunk, i) => ({
      portal_id: portal.id,
      content: chunk.content,
      embedding: embeddings[i],
      metadata: {
        source_url: chunk.source_url,
        source_title: chunk.source_title,
        chunk_index: chunk.chunk_index,
        synced_at: new Date().toISOString(),
      },
    }))
    .filter((row) => row.embedding !== null);

  const { error: insertError } = await supabase
    .from("portal_chunks")
    .insert(rows);

  if (insertError) {
    console.error("[sync] Insert failed");
    return Response.json({ error: "Sync failed." }, { status: 500 });
  }

  const result = {
    portal: slug,
    pages_synced: notionPages.length,
    chunks_found: allChunks.length,
    chunks_embedded: rows.length,
    skipped: allChunks.length - rows.length,
    embedding_stats: {
      total: embeddings.length,
      succeeded: embeddings.length - nullEmbeddings,
      failed: nullEmbeddings,
      first_dim: firstEmbeddingDim,
    },
  };


  return Response.json(result);
}

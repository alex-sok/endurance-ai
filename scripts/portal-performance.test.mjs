import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const migration = name => read("supabase/migrations/" + name);
const tune = await read("supabase/migrations/20261218002353_tune_portal_indexes.sql");
const missing = await read("db/check-portal-indexes.sql");

test("portal indexes cover foreign keys, preserve session cascades and support exact per-portal vector search", async () => {
  const db = new PGlite({extensions:{vector}});
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema extensions; create extension vector with schema extensions;
      grant usage on schema extensions to service_role; set search_path=public,extensions;
    `);
    for (const file of ["001_mission_portal.sql", "008_notion_sync.sql", "009_visitor_analytics.sql",
      "010_site_analytics.sql", "011_site_leads.sql", "012_site_messages.sql",
      "20261218000814_pin_portal_function_search_paths.sql"]) {
      await db.exec(await migration(file));
    }
    assert.equal((await db.query(missing)).rows.length, 7);
    const id = randomUUID(), other = randomUUID();
    const embedding = JSON.stringify([1,...Array(1535).fill(0)]);
    await db.query("insert into portals(id,slug,client_name) values($1,'first','Test'),($2,'second','Test')",[id,other]);
    await db.query("insert into portal_chunks(portal_id,content,embedding) values($1,'first',$3),($2,'second',$3)",[id,other,embedding]);

    // Rehearse with a different pre-existing index, a repurposed index and a growing table.
    await db.exec(`
      begin;
      create index custom_lead_filter on portal_leads(portal_id,created_at);
      drop index site_leads_email_idx;
      create unique index site_leads_email_idx on site_leads(email);
      insert into site_sessions default values;
      insert into site_messages(session_id,role,content)
        select id,'user','sample' from site_sessions cross join generate_series(1,1000);
    `);
    await db.exec(tune);
    assert.deepEqual((await db.query(missing)).rows, []);
    const exists = async name => (await db.query("select to_regclass($1) is not null as present",[name])).rows[0].present;
    assert.equal(await exists("portal_leads_portal_id_idx"), false);
    assert.equal(await exists("site_leads_email_idx"), true);
    assert.equal(await exists("site_messages_created_at_idx"), true);
    await db.exec("rollback");

    await db.exec(tune);
    await db.exec(tune);
    assert.deepEqual((await db.query(missing)).rows, []);
    for (const old of ["portal_chunks_embedding_idx","site_leads_email_idx","site_messages_created_at_idx"]) {
      assert.equal(await exists(old), false, old);
    }
    assert.equal(await exists("site_messages_session_id_idx"), true);
    await db.exec(`
      insert into site_sessions default values;
      insert into site_messages(session_id,role,content) select id,'user','sample' from site_sessions;
      delete from site_sessions;
    `);
    assert.deepEqual((await db.query("select id from site_messages")).rows, []);
    await db.exec("grant select on portal_chunks to service_role; set role service_role; set search_path=pg_catalog");
    const match = await db.query("select content, similarity from public.match_chunks($1::extensions.vector,$2,5,0.3)",[embedding,id]);
    assert.deepEqual(match.rows,[{content:"first",similarity:1}]);
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from public.match_chunks(null,null)"),{code:"42501"});
  } finally { await db.close(); }
});

test("Auth pool configuration scales while preserving the current 10 out of 60 connections", async () => {
  const config = JSON.parse(await read("db/auth-pool.json"));
  assert.deepEqual(Object.keys(config).sort(), ["db_max_pool_size","db_max_pool_size_unit"]);
  assert.equal(config.db_max_pool_size_unit, "percent");
  assert.ok(Number.isInteger(config.db_max_pool_size));
  const connections = max => Math.trunc(max * (config.db_max_pool_size / 100));
  assert.equal(connections(60), 10);
  assert.equal(connections(120), 20);
});

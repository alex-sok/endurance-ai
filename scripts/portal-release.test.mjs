import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile, readdir} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import {vector} from "@electric-sql/pglite-pgvector";
import bcrypt from "bcryptjs";
import {staticScripts} from "./static-scripts.mjs";

const sql = path => readFile(new URL("../"+path,import.meta.url),"utf8");
const migrationPaths = (await readdir(new URL("../supabase/migrations",import.meta.url)))
  .filter(file=>file.endsWith(".sql")).sort();

test("portal helpers retain invoker rights and resolve the hosted vector operator independently of the caller",async()=>{
  const db=new PGlite({extensions:{vector}});
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema extensions;
      create extension vector with schema extensions;
      grant usage on schema extensions to service_role;
      set search_path = public, extensions;
    `);
    for (const name of ["001_mission_portal.sql","008_notion_sync.sql"]) {
      await db.exec(await sql("supabase/migrations/"+name));
    }
    const pin=await sql("supabase/migrations/"+migrationPaths.find(name=>name.endsWith("_pin_portal_function_search_paths.sql")));
    await db.exec("grant create on schema public to anon");
    await assert.rejects(db.exec(pin), /requires trusted schemas/);
    await db.exec("revoke create on schema public from anon");
    await db.exec(pin);
    await db.exec(pin);
    const config=await db.query(`
      select proname,prosecdef,proconfig from pg_proc where pronamespace='public'::regnamespace
        and proname in ('match_chunks','set_updated_at') order by proname
    `);
    assert.deepEqual(config.rows,[
      {proname:"match_chunks",prosecdef:false,proconfig:["search_path=pg_catalog, public, extensions, pg_temp"]},
      {proname:"set_updated_at",prosecdef:false,proconfig:["search_path=pg_catalog, pg_temp"]},
    ]);
    const id=randomUUID(), embedding=JSON.stringify([1,...Array(1535).fill(0)]);
    await db.query("insert into public.portals(id,slug,client_name) values($1,'test','Fixture')",[id]);
    await db.query("insert into public.portal_chunks(portal_id,content,embedding) values($1,'example',$2)",[id,embedding]);
    await db.exec("grant select,update on all tables in schema public to service_role; set role service_role; set search_path=pg_catalog");
    const result=await db.query("select similarity from public.match_chunks($1::extensions.vector,$2::uuid)",[embedding,id]);
    assert.deepEqual(result.rows,[{similarity:1}]);
    const updated=await db.query("update public.portals set updated_at='epoch' where id=$1 returning updated_at=now() as current",[id]);
    assert.equal(updated.rows[0].current,true);
    for (const role of ["anon","authenticated"]) {
      await db.exec("reset role; set role "+role);
      await assert.rejects(db.query("select * from public.match_chunks(null,null)"),{code:"42501"});
    }
  } finally { await db.close(); }
});

test("full portal cutover quarantines retired credentials, enforces grants, and revokes re-published sessions",async()=>{
  const db=new PGlite({extensions:{vector}});
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    const hash=await bcrypt.hash(randomUUID(),10);
    for(const name of migrationPaths){
      if(name.startsWith("014_")){
        // Recreate the old permissions and credentials on synthetic fixtures.
        await db.exec(`
          grant select on all tables in schema public to public, anon, authenticated;
          grant execute on all functions in schema public to anon, authenticated;
          grant all on all tables in schema public to service_role;
          create policy "Public can view published portals" on portals for select using(is_published);
        `);
        await db.query("update portals set is_published=true,password_hash=$1,password_hint='synthetic'",[hash]);
        await db.query("insert into portals(slug,client_name,password_hash,is_published) values ('active','Fixture',$1,true)",[hash]);
      }
      await db.exec(await sql("supabase/migrations/"+name));
    }
    const validate=await sql("db/check-portal.sql");
    await db.exec(validate);
    const {rows}=await db.query("select slug,is_published,password_hash is null as cleared,credential_epoch from portals order by slug");
    assert.deepEqual(rows.filter(r=>r.is_published).map(r=>r.slug),["active"]);
    assert.equal(rows.filter(r=>r.cleared && !r.credential_epoch).length,2);
    const active=rows[0];
    assert.ok(active.credential_epoch);
    await assert.rejects(db.exec("update portals set is_published=true where credential_epoch is null"),{code:"23514"});
    await db.exec("update portals set is_published=false where slug='active';update portals set is_published=true where slug='active';");
    const current = async()=> (await db.query("select credential_epoch as epoch from portals where slug='active'")).rows[0].epoch;
    const renewed=await current();
    assert.notEqual(renewed,active.credential_epoch);
    await db.query("update portals set password_hash=$1 where slug='active'",[await bcrypt.hash(randomUUID(),10)]);
    assert.notEqual(await current(),renewed);
    await db.exec("update portals set enroll_until=now()-interval '1 hour' where slug='active'");
    await assert.rejects(db.query("update portals set password_hash=$1, enroll_until=null where slug='active'",[hash]),/Enrollment cannot be completed/);
    await db.exec("update portals set enroll_until=now()+interval '1 hour' where slug='active'");
    const setupEpoch=await current();
    const claim=()=>db.query("update portals set password_hash=$1, enroll_until=null where credential_epoch=$2 and enroll_until>now() returning credential_epoch",[hash,setupEpoch]);
    const attempts=await Promise.all([claim(),claim()]);
    assert.equal(attempts.flatMap(r=>r.rows).length,1);
    assert.notEqual(await current(),setupEpoch);
    await db.exec("set role anon");
    await assert.rejects(db.query("select * from portal_sections"),{code:"42501"});
    await db.exec("reset role");
    await db.exec("grant select (password_hash) on portals to authenticated");
    await assert.rejects(db.exec(validate),/Unexpected SELECT grant/);
    await db.exec("rollback; revoke select (password_hash) on portals from authenticated");
    await db.exec(validate);
    await db.exec("revoke insert on portal_sessions from service_role");
    await assert.rejects(db.exec(validate),/Missing portal enrollment privileges/);
    await db.exec("rollback; grant insert on portal_sessions to service_role");
    await db.exec(validate);
    const retention=await sql("db/portal-retention.sql");
    await db.exec(`
      insert into site_sessions (started_at,last_seen_at) values(now()-interval '40 days', now()-interval '32 days'),(now(),now());
      insert into site_messages (session_id,role,content) select id,'user','fixture' from site_sessions;
      insert into portal_sessions(portal_id,last_seen_at) select id,now()-interval '40 days' from portals where slug='active';
      insert into portal_leads(portal_id,session_id,name) select portal_id,id,'fixture' from portal_sessions;
      insert into portal_messages(portal_id,session_id,role,content) select portal_id,id,'assistant','fixture' from portal_sessions;
    `);
    const count=async table=> (await db.query("select count(*)::int as n from "+table)).rows[0].n;
    await db.exec(retention);
    assert.equal(await count("site_messages"),2);
    assert.match(retention,/rollback;\s*$/);
    await db.exec(retention.replace(/rollback;\s*$/,"commit;"));
    assert.equal(await count("site_messages"),1);
    assert.equal(await count("portal_messages"),0);
    assert.equal(await count("portal_leads"),1);
    assert.equal((await db.query("select session_id from portal_leads")).rows[0].session_id,null);
    assert.equal(await count("portals"),3);
  } finally {await db.close();}
});

test("static document policies bind exact script content, ignoring external tags",()=>{
  const policy=staticScripts('<script src="/local.js"></script><script>window.sample=1</script>');
  assert.ok(policy.startsWith("script-src 'self' 'sha256-"));
  assert.equal(policy,staticScripts("<script>window.sample=1</script>"));
  assert.notEqual(policy,staticScripts("<script>window.sample=2</script>"));
  assert.doesNotMatch(policy,/unsafe/);
});

test("the build seals local HTML and the adapter's actual deployable copies",async t=>{
  const {mkdtemp, mkdir, writeFile, readFile, rm}=await import("node:fs/promises");
  const {tmpdir}=await import("node:os");
  const {join}=await import("node:path");
  const {fileURLToPath}=await import("node:url");
  const {execFileSync}=await import("node:child_process");
  for (const adapter of [true,false]) {
    const cwd=await mkdtemp(join(tmpdir(),"website-build-"));
    t.after(()=>rm(cwd,{recursive:true,force:true}));
    const targets=adapter ? ["output/functions/index.prerender-fallback.html","output/static/404.html"]
      : ["server/app/index.html","server/app/_not-found.html"];
    const html='<html><head><meta charSet="utf-8"/><script>window.fixture=1</script></head></html>';
    for(const path of targets) {
      const file=join(cwd,".next",path);
      await mkdir(join(file,".."),{recursive:true});
      await writeFile(file,html);
    }
    await writeFile(join(cwd,".next/prerender-manifest.json"),JSON.stringify({
      routes:{"/":{dataRoute:"/index.rsc"},"/_not-found":{dataRoute:"/_not-found.rsc"},"/icon.svg":{dataRoute:null}},
    }));
    const seal=()=>execFileSync(process.execPath,[fileURLToPath(new URL("./seal-static.mjs",import.meta.url))],{cwd});
    seal();
    seal();
    for(const path of targets){
      const body=await readFile(join(cwd,".next",path),"utf8");
      assert.equal(body.split("Content-Security-Policy").length,2);
      assert.ok(body.indexOf("Content-Security-Policy")<body.indexOf("<script"));
      assert.ok(body.includes(staticScripts(html)));
    }
  }
});

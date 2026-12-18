// Node 24, isolated credentials, in-memory Postgres and synthetic network responses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac,randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { PGlite } from "@electric-sql/pglite";

Object.assign(process.env, {
  VERCEL:"", VERCEL_ENV:"", WEBSITE_DATABASE_URL:"", COPPERLINE_PASSWORD:randomUUID(),
  WEBSITE_SESSION_SECRET:randomUUID(), WEBSITE_WEBHOOK_SIGNING_KEY:randomUUID(),
  XAI_API_KEY:"fixture", SLACK_WEBHOOK_URL:"https://hooks.slack.com/services/example/synthetic/fixture",
  SUPABASE_SERVICE_ROLE_KEY:"fixture", NEXT_PUBLIC_SUPABASE_URL:"https://example.invalid",
});
const jar = new Map();
globalThis.testCookies = async () => jar;
registerHooks({resolve(specifier,context,next) {
  if (specifier === "next/server") return {
    url:"data:text/javascript,export const NextResponse = Response", shortCircuit:true,
  };
  if (specifier === "next/headers") return {
    url:"data:text/javascript,export const cookies = globalThis.testCookies", shortCircuit:true,
  };
  if (specifier.startsWith("@/lib/")) return {
    url:new URL("../"+specifier.slice(2)+".ts",import.meta.url).href, shortCircuit:true,
  };
  return next(specifier,context);
}});
const offline = () => { throw new Error("No network allowed"); };
globalThis.fetch = offline;
const {consume} = await import("@/lib/security-store");
const {issueSession, verifySession, revoke} = await import("@/lib/sessions");
const {sameOrigin,readJson} = await import("@/lib/http-security");
const {POST: notify} = await import("../app/api/webhooks/portal-created/route.ts");
const {POST: track} = await import("../app/api/portal/[slug]/track/route.ts");
const {advisorResponse, readConversation} = await import("@/lib/advisor");
const site = "https://example.invalid";
const post = (body, headers={}, path="/") => new Request(site+path,{
  method:"POST",headers:{origin:site,"content-type":"application/json",...headers},
  body:JSON.stringify(body),
});

test("sessions bind the visitor, credential and audience, expire server-side and can be revoked",async()=>{
  const id = await issueSession("admin","one",600,"a");
  assert.deepEqual(await verifySession(id,"admin","one"),{subject:"a"});
  assert.equal(await verifySession(id,"admin","two"),null);
  assert.equal(await verifySession(id,"portal","one"),null);
  assert.equal(await verifySession(id+"x","admin","one"),null);
  const expired = await issueSession("admin","one",0,"a");
  assert.equal(await verifySession(expired,"admin","one"),null);
  const saved = process.env.WEBSITE_SESSION_SECRET;
  try {
    process.env.WEBSITE_SESSION_SECRET = randomUUID();
    assert.equal(await verifySession(id,"admin","one"),null);
    delete process.env.WEBSITE_SESSION_SECRET;
    await assert.rejects(issueSession("admin","one",600));
    assert.equal(await verifySession(id,"admin","one"),null);
  } finally { process.env.WEBSITE_SESSION_SECRET = saved; }
  await revoke(id);
  assert.equal(await verifySession(id,"admin","one"),null);
});

test("limits are atomic, origin is exact and the body limit counts actual bytes",async()=>{
  const attempts = await Promise.all(Array.from({length:8},()=>consume("scope",3,10000)));
  assert.equal(attempts.filter(Boolean).length,3);
  assert.ok(sameOrigin(post({})));
  assert.equal(sameOrigin(post({},{origin:"https://other.invalid"})),false);
  assert.equal(sameOrigin(post({},{"sec-fetch-site":"same-site"})),false);
  await assert.rejects(readJson(post({word:"💚".repeat(10)}),25),RangeError);
  await assert.rejects(readJson(post({},{"content-type":"text/plain"})),TypeError);
  await assert.rejects(readJson(post([])),TypeError);
});

test("admin sign-in requires an allowed, confirmed identity and a verified TOTP session at AAL2",async()=>{
  const {POST:login}=await import("../app/api/admin/auth/route.ts");
  const {adminAuthorized}=await import("@/lib/admin-auth");
  const admins=["alex@example.invalid","ramzy@example.invalid"];
  process.env.WEBSITE_ADMIN_EMAILS=admins.join(",");
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY="fixture";
  const encode=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
  const user={id:randomUUID(),email:admins[0],email_confirmed_at:new Date().toISOString(),
    factors:[{id:randomUUID(),factor_type:"totp",status:"verified"}]};
  const session=(aal,principal=user)=>({
    user:principal,token_type:"bearer",expires_in:3600,refresh_token:randomUUID(),
    access_token:[{alg:"HS256",typ:"JWT"},{sub:principal.id,aal,exp:Math.floor(Date.now()/1000)+3600},"fixture"].map(encode).join(".")
  });
  let step,attempts=0,logouts=0;
  globalThis.fetch=async(input,init)=>{
    const url=new URL(input.url||input);
    assert.equal(url.origin,site);
    const path=url.pathname.slice("/auth/v1".length);
    if(path==="/token"){
      attempts++;
      user.email=JSON.parse(init.body).email;
      if(step==="unconfirmed") return Response.json(session("aal1",{...user,email_confirmed_at:null}));
      return Response.json(session("aal1"));
    }
    if(path==="/user") return Response.json(step==="unenrolled"?{...user,factors:[]}:user);
    if(path==="/factors/"+user.factors[0].id+"/challenge") return Response.json({id:randomUUID()});
    if(path==="/factors/"+user.factors[0].id+"/verify"){
      if(step==="wrong-code") return Response.json({message:"Invalid code"},{status:400});
      if(step==="other-user") return Response.json(session("aal2",{...user,id:randomUUID()}));
      return Response.json(session(step==="low-assurance"?"aal1":"aal2"));
    }
    if(path==="/logout"){logouts++;return new Response(null,{status:204})}
    return offline();
  };
  let ip=0;
  const run=(email,code="123456")=>login(post({email,password:randomUUID(),code},{"x-real-ip":"192.0.2."+(++ip)}));
  try{
    assert.equal((await run("someone@example.invalid")).status,401);
    assert.equal((await run(admins[0],"")).status,401);
    assert.equal(attempts,0);
    for(step of ["unconfirmed","unenrolled","wrong-code","other-user","low-assurance"]){
      assert.equal((await run(admins[0])).status,401,step);
      assert.equal(jar.has("admin_auth"),false,step);
    }
    step="verified";
    for(const email of admins){
      assert.equal((await run(email)).status,200);
      const cookie=jar.get("admin_auth");
      assert.equal(await adminAuthorized(cookie),true);
      assert.deepEqual(await verifySession(cookie,"admin","mfa-v1"),{subject:email});
      process.env.WEBSITE_ADMIN_EMAILS="";
      assert.equal(await adminAuthorized(cookie),false);
      process.env.WEBSITE_ADMIN_EMAILS=admins.join(",");
      await revoke(cookie);
      assert.equal(await adminAuthorized(cookie),false);
      jar.clear();
    }
    assert.equal(logouts,7);
  }finally{
    globalThis.fetch=offline;
    jar.clear();
    delete process.env.WEBSITE_ADMIN_EMAILS;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  }
});

test("sign-out requires an exact origin and revokes the server session before responding", async () => {
  const {POST:logout} = await import("../app/api/logout/route.ts");
  const session = await issueSession("admin", "mfa-v1", 3600, "admin@example.invalid");
  jar.set("admin_auth", session);
  jar.set("preference", "dark");
  jar.getAll = () => Array.from(jar, ([name, value]) => ({name, value}));
  try {
    const url = site + "/api/logout";
    const submit = origin => logout(new Request(url, {
      method: "POST", headers: { origin, accept: "application/json" },
    }));
    for (const origin of ["null", "https://other.invalid"]) {
      assert.equal((await submit(origin)).status, 403);
      assert.ok(await verifySession(session, "admin", "mfa-v1"));
      assert.equal(jar.get("admin_auth"), session);
    }
    const response = await submit(site);
    assert.equal(response.status, 204);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.equal(jar.has("admin_auth"), false);
    assert.equal(jar.get("preference"), "dark");
    assert.equal(await verifySession(session, "admin", "mfa-v1"), null);
    assert.equal((await submit(site)).status, 204);
    assert.equal((await logout(post({}, {}, "/api/logout"))).status, 303);
  } finally {
    delete jar.getAll;
    jar.clear();
  }
});

test("signed notifications are bound to the raw body, path, time and event ID, with no client data relayed",async()=>{
  const path = "/api/webhooks/portal-created";
  const body = {record:{is_published:true,client_name:"private",password_hint:"secret"}};
  const id = randomUUID();
  function headers(time=Math.floor(Date.now()/1000)){
    const tag = createHmac("sha256",process.env.WEBSITE_WEBHOOK_SIGNING_KEY)
      .update([path,time,id,JSON.stringify(body)].join("\n")).digest("hex");
    return {"x-webhook-id":id,"x-webhook-signature":tag,"x-webhook-timestamp":String(time)};
  }
  const calls = [];
  globalThis.fetch = async (_,init)=>{calls.push(init.body);return new Response("ok");};
  try {
    assert.equal((await notify(post(body,{},path))).status,401);
    assert.equal((await notify(post(body,headers(Math.floor(Date.now()/1000)-600),path))).status,401);
    assert.equal((await notify(post(body,headers(),"/other"))).status,401);
    assert.equal((await notify(post({...body,test:true},headers(),path))).status,401);
    assert.equal((await notify(post(body,headers(),path))).status,204);
    assert.equal((await notify(post(body,headers(),path))).status,401);
    assert.equal(calls.length,1);
    assert.doesNotMatch(calls[0],/private|secret|password/);
  } finally {globalThis.fetch=offline;}
});

test("advisor validates messages, hides upstream failures and propagates cancellation",async()=>{
  const messages = [{role:"user",content:"Hello"}];
  for (const rows of [[],[{role:"system",content:"no"}],[{role:"assistant",content:"end"}],
    Array(5).fill({role:"user",content:"a".repeat(4000)})]){
    assert.equal((await readConversation(post({messages:rows}))).success,false);
  }
  assert.ok((await readConversation(post({messages}))).success);
  try {
    globalThis.fetch=async()=>new Response("private provider response",{status:500});
    const answer=await advisorResponse(post({}),messages,"system","fixture","public");
    assert.doesNotMatch(await answer.text(),/private provider/);
    let upstream;
    globalThis.fetch=async(_,init)=>{
      upstream=init.signal;
      return new Promise((_,reject)=>upstream.addEventListener("abort",()=>reject(new Error())));
    };
    const pending=await advisorResponse(post({}),messages,"system","fixture","public");
    await pending.body.cancel();
    assert.ok(upstream.aborted);
  } finally {globalThis.fetch=offline;}
});

test("a portal event requires its own visitor and a session belonging to the route's portal",async()=>{
  const visitor = randomUUID(), portalId = randomUUID();
  jar.set("portal_auth_blue",{value:await issueSession("portal:blue","fixture",60,visitor)});
  const event = {type:"chat_open",session_id:visitor};
  const writes = [];
  globalThis.fetch=async (input,init)=>{
    const url = new URL(input.url || input);
    if (url.pathname.endsWith("/portals")) return Response.json({id:portalId,credential_epoch:"fixture"});
    if (init.method === "GET") {
      if (url.searchParams.get("portal_id") !== "eq."+portalId || url.searchParams.get("id")!=="eq."+visitor)
        return Response.json(null);
      return Response.json({id:visitor,portal_id:portalId});
    }
    writes.push(url.pathname);
    return new Response(null,{status:204});
  };
  const run = (slug,body)=>track(post(body),{params:Promise.resolve({slug})});
  try {
    assert.equal((await run("green",event)).status,403);
    assert.equal((await run("blue",{...event,session_id:randomUUID()})).status,403);
    assert.equal(writes.length,0);
    assert.equal((await run("blue",event)).status,200);
    assert.equal(writes.length,1);
  } finally { globalThis.fetch=offline; jar.clear(); }
});

test("portal migration removes direct public table and search access while preserving server reads",async()=>{
  const db=new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create table portals(id int, is_published boolean, password_hash text, password_hint text);
      create table portal_sections(id int);
      create table portal_chunks(id int);
      insert into portals values(1,true,null,null),(2,true,'fixture','remove'),(3,false,'fixture',null),(4,true,'other',null);
      create policy "Public can view published portals" on portals for select using (is_published);
      create function match_chunks(int) returns int language sql as 'select 1';
      create function match_chunks(text) returns int language sql as 'select 2';
      grant select on all tables in schema public to anon, authenticated, service_role;
      grant select(password_hash) on portals to anon, authenticated;
      grant execute on all functions in schema public to anon, authenticated;
    `);
    await db.exec(await readFile(new URL("../supabase/migrations/014_private_portal_access.sql",import.meta.url),"utf8"));
    for(const role of ["anon","authenticated"]){
      await db.exec("set role "+role);
      for (const relation of ["portals","portal_sections","portal_chunks","match_chunks(1)","match_chunks('x'::text)"]) {
        await assert.rejects(db.query("select * from "+relation),{code:"42501"});
      }
      await assert.rejects(db.query("select password_hash from portals"),{code:"42501"});
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    const {rows} = await db.query("select id,password_hint from portals where is_published and id=2");
    assert.deepEqual(rows,[{id:2,password_hint:null}]);
    assert.equal((await db.query("select match_chunks(1) as n")).rows[0].n,1);
  } finally {await db.close();}
});

test("a protected upstream needs its own server session and never receives the site cookie",async()=>{
  const {GET} = await import("../app/copperline/[[...path]]/route.ts");
  const params=Promise.resolve({path:["fixture.css"]});
  const req = {cookies:jar,nextUrl:new URL(site),headers:new Headers({cookie:"private",authorization:"fixture"})};
  let count=0;
  globalThis.fetch=async (_,init)=>{
    count++;
    assert.equal(init.headers.has("cookie"),false);
    assert.equal(init.headers.has("authorization"),false);
    return new Response("fixture",{headers:{"Set-Cookie":"upstream=1"}});
  };
  try {
    assert.equal((await GET(req,{params})).status,403);
    const key=process.env.COPPERLINE_PASSWORD;
    jar.set("endurance-copperline-access",{value:await issueSession("gate:other",key,60)});
    assert.equal((await GET(req,{params})).status,403);
    assert.equal(count,0);
    const id = await issueSession("gate:copperline",key,60);
    jar.set("endurance-copperline-access",{value:id});
    const response=await GET(req,{params});
    assert.equal(response.status,200);
    assert.equal(response.headers.has("set-cookie"),false);
    assert.match(response.headers.get("cache-control"),/no-store/);
    await revoke(id);
    assert.equal((await GET(req,{params})).status,403);
    assert.equal(count,1);
  } finally { globalThis.fetch=offline; jar.clear(); }
});

test("attachment ingestion skips external links and enforces size limits",async()=>{
  const {parseFileFromUrl}=await import("../lib/parse-file.ts");
  let count=0;
  globalThis.fetch=async (_,init)=>{
    count++;
    assert.equal(init.redirect,"error");
    return new Response("fixture",{headers:{"Content-Length":"99999999"}});
  };
  try {
    assert.equal(await parseFileFromUrl("https://example.invalid/report.txt","report.txt"),null);
    assert.equal(count,0);
    assert.equal(await parseFileFromUrl("https://file.notion.so/report.txt","report.txt"),null);
    assert.equal(count,1);
  } finally {globalThis.fetch=offline;}
});

test("a hosted preview with missing staging bindings cannot use production credentials or local quotas",async()=>{
  const {spawnSync} = await import("node:child_process");
  const run = spawnSync(process.execPath,["--input-type=module","-e",`
    import {registerHooks} from "node:module";
    import assert from "node:assert/strict";
    registerHooks({ resolve(id,ctx,next){
      if(id.startsWith("@/lib/")) return {url:new URL("./"+id.slice(2)+".ts",import.meta.url).href,shortCircuit:true};
      if(id==="next/server")return {url:"data:text/javascript,export const NextResponse=Response",shortCircuit:true};
      return next(id,ctx);
    }});
    globalThis.fetch=()=>{throw new Error("Network disabled");};
    const {hasPortalStore}=await import("@/lib/supabase/server");
    const {consume}=await import("@/lib/security-store");
    const {gateKey}=await import("@/lib/gates");
    const {advisorResponse}=await import("@/lib/advisor");
    assert.equal(hasPortalStore(),false);
    assert.equal(gateKey("logistics"),undefined);
    await assert.rejects(consume("test",1,100));
    const answer=await advisorResponse(new Request("https://example.invalid"),[],"fixture","fixture","portal");
    assert.equal(answer.status,503);
  `],{cwd:new URL("../",import.meta.url),encoding:"utf8",timeout:15000,env:{
    VERCEL_ENV:"preview",VERCEL_TARGET_ENV:"staging",
    XAI_API_KEY:"fixture",LOGISTICS_PASSWORD:"fixture",
    SUPABASE_SERVICE_ROLE_KEY:"fixture",NEXT_PUBLIC_SUPABASE_URL:"https://example.invalid",
  }});
  assert.equal(run.status,0,run.stderr);
});

test("only the intended Slack endpoint is allowed, without queries, credentials or redirects",async()=>{
  const {slackDestination} = await import("@/lib/webhook");
  const initial=process.env.SLACK_WEBHOOK_URL;
  try {
    assert.equal(slackDestination(),initial);
    for (const v of ["https://example.invalid/services/x/y/z","https://hooks.slack.com.example.invalid/services/x/y/z",
      "http://hooks.slack.com/services/x/y/z",initial+"?forward=1","invalid"]) {
      process.env.SLACK_WEBHOOK_URL=v;
      assert.equal(slackDestination(),null);
    }
  } finally {process.env.SLACK_WEBHOOK_URL=initial;}
});

test("a setup code expires, needs a new password, and grants only one concurrent exchange",async()=>{
  const {POST:login}=await import("../app/api/portal/[slug]/auth/route.ts");
  const {default:bcrypt}=await import("bcryptjs");
  const password=randomUUID(),replacement=randomUUID();
  const portal={id:randomUUID(),password_hash:await bcrypt.hash(password,10),
    credential_epoch:randomUUID(),enroll_until:new Date(Date.now()-5000).toISOString()};
  let sessions=0;
  const signIn=(code,change)=>login(post({email:"visitor@example.invalid",password:code,replacement:change}),
    {params:Promise.resolve({slug:"setup"})});
  globalThis.fetch=async(input,init)=>{
    const url=new URL(input.url||input);
    if(url.pathname.endsWith("/portal_sessions")){
      sessions++;
      return Response.json({id:randomUUID()});
    }
    assert.ok(url.pathname.endsWith("/portals"));
    if(init.method==="PATCH"){
      const body=JSON.parse(init.body);
      if (url.searchParams.get("credential_epoch")!=="eq."+portal.credential_epoch ||
          !url.searchParams.get("enroll_until")?.startsWith("gt.") || !portal.enroll_until)
        return Response.json(null);
      portal.credential_epoch=randomUUID();
      Object.assign(portal,body);
      return Response.json({credential_epoch:portal.credential_epoch});
    }
    return Response.json(portal);
  };
  try{
    assert.equal((await signIn(password,replacement)).status,410);
    portal.enroll_until=new Date(Date.now()+60000).toISOString();
    assert.equal((await signIn(password)).status,428);
    assert.equal((await signIn(password,password)).status,422);
    const answers=await Promise.all([signIn(password,replacement),signIn(password,replacement)]);
    assert.deepEqual(answers.map(r=>r.status).sort(),[200,409]);
    assert.equal(sessions,1);
    assert.equal(portal.enroll_until,null);
    assert.equal((await signIn(password)).status,401);
    assert.equal((await signIn(replacement)).status,200);
  }finally{globalThis.fetch=offline;}
});

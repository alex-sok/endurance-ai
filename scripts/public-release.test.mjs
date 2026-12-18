// Node 24, isolated credentials, in-memory Postgres and synthetic network responses.
import { staticScripts } from "./static-scripts.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac,randomUUID } from "node:crypto";
import { registerHooks } from "node:module";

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

test("the current admin sign-in and session remain compatible with production", async () => {
  const { POST: login } = await import("../app/api/admin/auth/route.ts");
  const { adminAuthorized } = await import("@/lib/admin-auth");
  const password = randomUUID();
  process.env.ADMIN_SECRET = password;
  try {
    const prior = createHmac("sha256", password).update("endurance-admin-v1").digest("hex");
    assert.ok(adminAuthorized(prior));
    assert.equal(adminAuthorized(undefined), false);
    assert.equal((await login(post({ password: randomUUID() }))).status, 401);
    assert.equal(jar.has("admin_auth"), false);
    assert.equal((await login(post({ password }))).status, 200);
    assert.equal(jar.get("admin_auth"), prior);
    delete process.env.ADMIN_SECRET;
    assert.equal(adminAuthorized(prior), false);
  } finally {
    jar.clear();
    delete process.env.ADMIN_SECRET;
  }
});

test("published portals accept existing sessions using only the live schema", async () => {
  const { POST: login } = await import("../app/api/portal/[slug]/auth/route.ts");
  const { POST: track } = await import("../app/api/portal/[slug]/track/route.ts");
  const { portalAuthorized } = await import("@/lib/portal-auth");
  const { default: bcrypt } = await import("bcryptjs");
  const id = randomUUID(), sid = randomUUID(), password = randomUUID();
  const hash = await bcrypt.hash(password, 10);
  const args = { params: Promise.resolve({ slug: "fixture" }) };
  const secret = randomUUID();
  process.env.PORTAL_SESSION_SECRET = secret;
  const prior = createHmac("sha256", secret).update("fixture:" + hash).digest("hex");
  let visits = 0, events = 0;
  globalThis.fetch = async (input, init) => {
    const url = new URL(input.url || input);
    assert.equal(url.origin, site);
    if (url.pathname.endsWith("/portals")) {
      assert.equal(url.searchParams.get("slug"), "eq.fixture");
      assert.equal(url.searchParams.get("is_published"), "eq.true");
      assert.equal(url.searchParams.get("select").replaceAll(" ", ""), "id,password_hash");
      return Response.json({ id, password_hash: hash });
    }
    if (url.pathname.endsWith("/portal_sessions")) {
      if (init.method === "POST") {
        visits++;
        return Response.json({ id: sid });
      }
      assert.equal(url.searchParams.get("id"), "eq." + sid);
      assert.equal(url.searchParams.get("portal_id"), "eq." + id);
      return Response.json({ id: sid, portal_id: id });
    }
    if (url.pathname.endsWith("/portal_events")) {
      events++;
      return new Response(null, { status: 204 });
    }
    return offline();
  };
  try {
    assert.ok(portalAuthorized("fixture", hash, prior));
    assert.equal(portalAuthorized("fixture", "", prior), false);
    assert.equal(portalAuthorized("fixture", hash, undefined), false);
    assert.equal(portalAuthorized("fixture", await bcrypt.hash(randomUUID(), 10), prior), false);
    const signIn = value => login(post({ email: "visitor@example.invalid", password: value }), args);
    assert.equal((await signIn(randomUUID())).status, 401);
    assert.equal(visits, 0);
    const response = await signIn(password);
    assert.equal(response.status, 200);
    assert.equal(visits, 1);
    assert.ok(response.headers.getSetCookie().some(c => c.startsWith("portal_auth_fixture=" + prior + ";") && c.includes("HttpOnly")));
    const send = () => track(post({ type:"chat_open", session_id:sid }), args);
    assert.equal((await send()).status, 403);
    jar.set("portal_auth_fixture", { value:prior });
    jar.set("portal_sid_fixture", { value:sid });
    assert.equal((await send()).status, 200);
    assert.equal(events, 1);
  } finally {
    globalThis.fetch = offline;
    jar.clear();
    delete process.env.PORTAL_SESSION_SECRET;
  }
});

test("private demo cookies keep their previous scope and are never forwarded", async () => {
  const { createHash } = await import("node:crypto");
  const { GET } = await import("../app/copperline/[[...path]]/route.ts");
  const params = Promise.resolve({path:["fixture.css"]});
  const req = {cookies:jar,nextUrl:new URL(site),headers:new Headers({cookie:"private",authorization:"fixture"})};
  const cookie = gate => createHash("sha256").update(process.env.COPPERLINE_PASSWORD + ":" + gate + "-access-v1").digest("base64url");
  let count = 0;
  globalThis.fetch = async (_, init) => {
    count++;
    assert.equal(init.headers.has("cookie"), false);
    assert.equal(init.headers.has("authorization"), false);
    return new Response("fixture", {headers:{"Set-Cookie":"upstream=1"}});
  };
  try {
    assert.equal((await GET(req,{params})).status, 403);
    jar.set("endurance-copperline-access", {value:cookie("logistics")});
    assert.equal((await GET(req,{params})).status, 403);
    assert.equal(count, 0);
    jar.set("endurance-copperline-access", {value:cookie("copperline")});
    const response = await GET(req,{params});
    assert.equal(response.status, 200);
    assert.equal(response.headers.has("set-cookie"), false);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.equal(count, 1);
  } finally {
    globalThis.fetch = offline;
    jar.clear();
  }
});

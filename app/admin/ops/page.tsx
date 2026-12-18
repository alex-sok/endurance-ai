import { AdminPageFrame, AdminStats, AdminTable } from "@/components/admin/AdminPageFrame";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuthorized } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// ── Types ─────────────────────────────────────────────────────────────────────

interface HealthResult {
  name:    string;
  ok:      boolean;
  latency: number; // ms
  detail?: string;
}

interface SiteLead {
  id:         string;
  type:       string;
  name:       string | null;
  email:      string | null;
  company:    string | null;
  score:      number | null;
  created_at: string;
}

// ── Health checks ─────────────────────────────────────────────────────────────

async function ping(name: string, fn: () => Promise<boolean>): Promise<HealthResult> {
  const start = Date.now();
  try {
    const ok = await Promise.race([
      fn(),
      new Promise<boolean>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
    ]);
    return { name, ok, latency: Date.now() - start };
  } catch (err) {
    return { name, ok: false, latency: Date.now() - start, detail: (err as Error).message };
  }
}

async function runHealthChecks(): Promise<HealthResult[]> {
  const checks = await Promise.all([
    ping("xAI (Grok)", async () => {
      const res = await fetch("https://api.x.ai/v1/models", {
        headers: { Authorization: `Bearer ${process.env.XAI_API_KEY}` },
      });
      // xAI returns 200 on valid key, 400 on invalid
      return res.status === 200;
    }),

    ping("OpenAI (Embeddings)", async () => {
      const res = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      });
      return res.ok;
    }),

    ping("Slack Webhook", async () => {
      const url = process.env.SLACK_WEBHOOK_URL;
      if (!url) return false;
      // Validate URL shape without sending a message
      return url.startsWith("https://hooks.slack.com/");
    }),

    ping("Lightfield CRM", async () => {
      const key = process.env.LIGHTFIELD_API_KEY;
      if (!key) return false;
      const res = await fetch("https://api.lightfield.app/v1/contacts?limit=1", {
        headers: {
          Authorization:        `Bearer ${key}`,
          "Lightfield-Version": "2026-03-01",
        },
      });
      return res.ok;
    }),

    ping("Notion", async () => {
      const res = await fetch("https://api.notion.com/v1/users/me", {
        headers: {
          Authorization:    `Bearer ${process.env.NOTION_API_TOKEN}`,
          "Notion-Version": "2022-06-28",
        },
      });
      return res.ok;
    }),

    ping("Supabase", async () => {
      const supabase = await createClient(true);
      const { error } = await supabase.from("portals").select("id").limit(1);
      return !error;
    }),
  ]);

  return checks;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit",
    timeZoneName: "short",
  });
}

function scoreLabel(score: number | null): string {
  if (score === null) return "—";
  if (score >= 75)    return `🔥 ${score}`;
  if (score >= 50)    return `⚡ ${score}`;
  return `💬 ${score}`;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function OpsPage() {
  // Auth gate
  const cookieStore = await cookies();
  const authCookie  = cookieStore.get("admin_auth")?.value;
  const allowed = await adminAuthorized(authCookie);
  if (!allowed) redirect("/admin");

  const supabase = await createClient(true);

  // Run health checks + DB queries in parallel
  const [health, leadsRes, siteStatsRes, portalStatsRes] = await Promise.all([
    runHealthChecks(),

    // Recent leads
    supabase
      .from("site_leads")
      .select("id, type, name, email, company, score, created_at")
      .order("created_at", { ascending: false })
      .limit(20),

    // Site session stats
    supabase
      .from("site_sessions")
      .select("id, chat_opened, started_at")
      .order("started_at", { ascending: false })
      .limit(500),

    // Portal stats
    supabase
      .from("portal_sessions")
      .select("id, started_at, chat_turns, portals(client_name, slug)")
      .order("started_at", { ascending: false })
      .limit(100),
  ]);

  const leads        = (leadsRes.data ?? []) as SiteLead[];
  const siteSessions = siteStatsRes.data ?? [];
  const portalSessions = portalStatsRes.data ?? [];

  // Today's stats
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayIso = todayStart.toISOString();

  const todaySiteSessions  = siteSessions.filter((s) => s.started_at >= todayIso);
  const todayChatOpens     = todaySiteSessions.filter((s) => s.chat_opened).length;
  const todayLeads         = leads.filter((l) => l.created_at >= todayIso).length;

  // This week
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weekIso  = weekStart.toISOString();
  const weekLeads = leads.filter((l) => l.created_at >= weekIso).length;

  const allOk    = health.every((h) => h.ok);
  const failCount = health.filter((h) => !h.ok).length;

  return (
    <AdminPageFrame title="Operations" description="System health, leads and recent activity.">
      <AdminStats entries={[
        ["Site visits today", todaySiteSessions.length],
        ["Chat opens today", todayChatOpens],
        ["Leads today", todayLeads],
        ["Leads this week", weekLeads],
      ]} />
      <section className="mb-10">
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-medium tracking-tight">System health</h2>
          <p className={allOk ? "text-sm" : "text-sm font-semibold text-destructive"}>
            {allOk ? "All systems operational" : `${failCount} issue${failCount > 1 ? "s" : ""} detected`}
          </p>
        </header>
        <ul className="divide-y divide-surface border-y border-surface text-sm">
          {health.map((check) => (
            <li key={check.name} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              {check.name}
              <p className={check.ok ? "tabular-nums text-muted-ash" : "text-destructive"}>
                {check.ok ? `${check.latency} ms` : "Down"}
              </p>
              {!check.ok && check.detail && <p className="basis-full wrap-anywhere">{check.detail}</p>}
            </li>
          ))}
        </ul>
      </section>
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-medium tracking-tight">Recent leads</h2>
        {!leads.length ? (
          <p>No leads yet. Lead capture requires the 011_site_leads migration.</p>
        ) : (
          <AdminTable label="Recent leads" headings={["Contact", "Company", "Type", "Score", "Time"]}>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>{lead.name || "—"}<p>{lead.email || "—"}</p></td>
                <td>{lead.company || "—"}</td>
                <td>{lead.type.replace("lead-capture", "chat").replace("mission-intake", "intake").replace("talk-to-team", "talk")}</td>
                <td>{scoreLabel(lead.score)}</td>
                <td>{fmt(lead.created_at)}</td>
              </tr>
            ))}
          </AdminTable>
        )}
      </section>
      <section>
        <h2 className="mb-3 text-xl font-medium tracking-tight">Recent portal activity</h2>
        {!portalSessions.length ? (
          <p>No portal sessions yet.</p>
        ) : (
          <AdminTable label="Recent portal activity" headings={["Portal", "Chat turns", "Time"]}>
            {portalSessions.slice(0, 10).map((session) => {
              const portal = Array.isArray(session.portals) ? session.portals[0] : session.portals as { client_name: string; slug: string } | null;
              return (
                <tr key={session.id}>
                  <td>{portal?.client_name ?? "—"}<p>/mission/{portal?.slug ?? "—"}</p></td>
                  <td>{session.chat_turns > 0 ? session.chat_turns : "—"}</td>
                  <td>{fmt(session.started_at)}</td>
                </tr>
              );
            })}
          </AdminTable>
        )}
      </section>
    </AdminPageFrame>
  );
}

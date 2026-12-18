import { AdminPageFrame, AdminStats, AdminTable } from "@/components/admin/AdminPageFrame";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuthorized } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// ── Types ─────────────────────────────────────────────────────────────────────

interface SessionRow {
  id:               string;
  email:            string | null;
  name:             string | null;
  started_at:       string;
  last_seen_at:     string;
  duration_seconds: number | null;
  chat_turns:       number;
  portals: { client_name: string; slug: string } | null;
  section_views:    { section_slug: string; duration_seconds: number | null }[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });
}

function fmtDuration(s: number | null) {
  if (!s) return "—";
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

/**
 * Returns the most accurate session duration we can compute.
 * duration_seconds is only stamped when page_exit fires. If it never fired
 * (tab left open, browser killed, etc.) fall back to last_seen_at - started_at.
 * Either way, never show more than last_seen_at + 30 min — caps stale sessions.
 */
function effectiveDuration(started_at: string, last_seen_at: string, duration_seconds: number | null): number | null {
  const elapsed = Math.round(
    (new Date(last_seen_at).getTime() - new Date(started_at).getTime()) / 1000
  );
  const cap = elapsed + 30 * 60; // last_seen_at + 30 min buffer
  if (duration_seconds === null) return elapsed > 10 ? elapsed : null;
  return Math.min(duration_seconds, cap);
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface Props {
  searchParams: Promise<{ portal?: string; view?: string }>;
}

export default async function AnalyticsPage({ searchParams }: Props) {
  // ── Admin auth gate ───────────────────────────────────────────────────────
  const cookieStore = await cookies();
  const authCookie  = cookieStore.get("admin_auth")?.value;
  const allowed = await adminAuthorized(authCookie);
  if (!allowed) redirect("/admin");

  const { portal: activePortalSlug, view = "portals" } = await searchParams;
  const isSiteView = view === "site";

  const supabase = await createClient(true);

  // ── Fetch all portals for filter bar ─────────────────────────────────────
  const { data: allPortals } = await supabase
    .from("portals")
    .select("slug, client_name")
    .eq("is_published", true)
    .order("client_name");

  // ── Fetch sessions, optionally filtered by portal slug ───────────────────
  let sessionQuery = supabase
    .from("portal_sessions")
    .select(`id, email, name, started_at, last_seen_at, duration_seconds, chat_turns,
             portals ( client_name, slug )`)
    .order("started_at", { ascending: false })
    .limit(200);

  if (activePortalSlug) {
    // Filter via the joined portal slug
    const portal = allPortals?.find((p) => p.slug === activePortalSlug);
    if (portal) {
      const { data: portalRow } = await supabase
        .from("portals")
        .select("id")
        .eq("slug", activePortalSlug)
        .single();
      if (portalRow) sessionQuery = sessionQuery.eq("portal_id", portalRow.id);
    }
  }

  const { data: sessions } = await sessionQuery;

  // ── Fetch section events for these sessions ───────────────────────────────
  const sessionIds = (sessions ?? []).map((s) => s.id);
  const { data: events } = sessionIds.length
    ? await supabase
        .from("portal_events")
        .select("session_id, section_slug, duration_seconds")
        .eq("event_type", "section_view")
        .in("session_id", sessionIds)
    : { data: [] };

  const eventsBySession: Record<string, { section_slug: string; duration_seconds: number | null }[]> = {};
  for (const ev of events ?? []) {
    if (!eventsBySession[ev.session_id]) eventsBySession[ev.session_id] = [];
    eventsBySession[ev.session_id].push({ section_slug: ev.section_slug, duration_seconds: ev.duration_seconds });
  }

  const rows: SessionRow[] = (sessions ?? []).map((s) => ({
    ...s,
    portals: Array.isArray(s.portals) ? s.portals[0] ?? null : (s.portals as SessionRow["portals"]),
    section_views: eventsBySession[s.id] ?? [],
  }));

  // ── Summary stats (scoped to current filter) ──────────────────────────────
  const totalSessions = rows.length;
  const uniqueEmails  = new Set(rows.map((r) => r.email).filter(Boolean)).size;
  const withDuration  = rows.filter((r) => effectiveDuration(r.started_at, r.last_seen_at, r.duration_seconds) !== null);
  const avgDuration   = withDuration.length
    ? Math.round(withDuration.reduce((a, r) => a + (effectiveDuration(r.started_at, r.last_seen_at, r.duration_seconds) ?? 0), 0) / withDuration.length)
    : null;

  const activePortal = allPortals?.find((p) => p.slug === activePortalSlug);

  // ── Site analytics ────────────────────────────────────────────────────────
  const { data: siteSessions } = await supabase
    .from("site_sessions")
    .select("id, duration_seconds, chat_opened, started_at")
    .order("started_at", { ascending: false })
    .limit(500);

  const siteSessionIds = (siteSessions ?? []).map((s) => s.id);
  const { data: siteEvents } = siteSessionIds.length
    ? await supabase
        .from("site_events")
        .select("session_id, event_type, section_slug, duration_seconds")
        .in("session_id", siteSessionIds)
    : { data: [] };

  // Section funnel: count unique sessions that saw each section
  const SECTION_ORDER = ["hero","problem","services","proof","how-we-work","who-we-help","team","cta"];
  const sectionHits: Record<string, Set<string>> = {};
  for (const slug of SECTION_ORDER) sectionHits[slug] = new Set();
  for (const ev of siteEvents ?? []) {
    if (ev.event_type === "section_view" && ev.section_slug && sectionHits[ev.section_slug]) {
      sectionHits[ev.section_slug].add(ev.session_id);
    }
  }

  const totalSiteSessions = siteSessions?.length ?? 0;
  const chatOpenedCount   = (siteSessions ?? []).filter((s) => s.chat_opened).length;
  const siteWithDuration  = (siteSessions ?? []).filter((s) => s.duration_seconds);
  const avgSiteDuration   = siteWithDuration.length
    ? Math.round(siteWithDuration.reduce((a, s) => a + (s.duration_seconds ?? 0), 0) / siteWithDuration.length)
    : null;

  return (
    <AdminPageFrame title="Analytics" width="analytics" description={isSiteView ? "Landing page" : activePortal?.client_name ?? "All client portals"}>
      <nav aria-label="Analytics view" className="mb-6 flex flex-wrap gap-5 border-b border-surface">
        {[
          { label: "Client portals", value: "portals" },
          { label: "Landing page", value: "site" },
        ].map(({ label, value }) => (
          <a
            key={value}
            href={`/admin/analytics?view=${value}`}
            aria-current={view === value ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent text-base text-muted-ash hover:text-ink aria-[current=page]:border-ink aria-[current=page]:text-ink"
          >
            {label}
          </a>
        ))}
      </nav>
      {isSiteView ? (
        <section>
          <AdminStats entries={[
            ["Total visits", totalSiteSessions],
            ["Average time", fmtDuration(avgSiteDuration)],
            ["Chat open rate", totalSiteSessions ? `${Math.round((chatOpenedCount / totalSiteSessions) * 100)}%` : "—"],
          ]} />
          <h2 className="mb-3 text-xl font-medium tracking-tight">Section engagement</h2>
          <ul className="divide-y divide-surface border-y border-surface">
            {SECTION_ORDER.map((slug) => {
              const count = sectionHits[slug]?.size ?? 0;
              const pct = totalSiteSessions ? Math.round((count / totalSiteSessions) * 100) : 0;
              return (
                <li key={slug} className="grid grid-cols-2 items-center gap-2 py-3 text-sm sm:grid-cols-4">
                  <label htmlFor={`hits-${slug}`}>{slug}</label>
                  <progress id={`hits-${slug}`} className="order-last col-span-2 h-2 w-full accent-ink sm:order-none" value={pct} max={100} />
                  <p className="text-right tabular-nums">{count} ({pct}%)</p>
                </li>
              );
            })}
          </ul>
          {!totalSiteSessions && <p className="mt-4 text-muted-ash">No visits yet. Run the migration to enable tracking.</p>}
        </section>
      ) : (
        <>
          {(allPortals?.length ?? 0) > 0 && (
            <nav aria-label="Filter by portal" className="mb-8 flex flex-wrap gap-2">
              {[{ slug: "", client_name: "All portals" }, ...(allPortals ?? [])].map((portal) => (
                <a
                  key={portal.slug}
                  href={portal.slug ? `/admin/analytics?portal=${encodeURIComponent(portal.slug)}` : "/admin/analytics"}
                  aria-current={(activePortalSlug || "") === portal.slug ? "page" : undefined}
                  className="inline-flex min-h-11 max-w-full items-center rounded-lg px-3 text-sm wrap-anywhere hover:bg-surface aria-[current=page]:bg-ink aria-[current=page]:text-bone"
                >
                  {portal.client_name}
                </a>
              ))}
            </nav>
          )}
          <AdminStats entries={[
            ["Sessions", totalSessions],
            ["Unique visitors", uniqueEmails],
            ["Average time", fmtDuration(avgDuration)],
          ]} />
          {!rows.length ? (
            <p>No sessions yet{activePortal ? ` for ${activePortal.client_name}` : ""}.</p>
          ) : (
            <AdminTable
              label="Portal sessions"
              headings={["Visitor", ...(activePortalSlug ? [] : ["Portal"]), "Accessed", "Sections viewed", "Duration", "Chat turns"]}
            >
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name || "—"}<p>{row.email || "—"}</p></td>
                  {!activePortalSlug && (
                    <td>{row.portals?.client_name ?? "—"}<p>/mission/{row.portals?.slug ?? "—"}</p></td>
                  )}
                  <td>
                    {fmt(row.started_at)}
                    {row.last_seen_at !== row.started_at && <p>Last seen {fmt(row.last_seen_at)}</p>}
                  </td>
                  <td>
                    {row.section_views.length === 0 ? "—" : (
                      <ul className="space-y-1">
                        {[...new Map(row.section_views.map((v) => [v.section_slug, v])).values()].map((v) => (
                          <li key={v.section_slug}>
                            {v.section_slug}{v.duration_seconds ? ` (${fmtDuration(v.duration_seconds)})` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td>{fmtDuration(effectiveDuration(row.started_at, row.last_seen_at, row.duration_seconds))}</td>
                  <td>{row.chat_turns > 0 ? row.chat_turns : "—"}</td>
                </tr>
              ))}
            </AdminTable>
          )}
          <p className="mt-4 text-sm text-muted-ash">
            Showing up to 200 recent sessions{activePortal ? ` for ${activePortal.client_name}` : " across all portals"}.
          </p>
        </>
      )}
    </AdminPageFrame>
  );
}

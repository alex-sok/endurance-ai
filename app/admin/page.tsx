import Image from "next/image";
import { cookies } from "next/headers";
import { adminAuthorized } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

const MESSAGES = [
  "The machines are ready. Are you?",
  "Less talk, more ship.",
  "Every chunk is a weapon.",
  "We don't build slides. We build leverage.",
  "Speed is the strategy.",
  "Go build something that matters.",
  "The future is already here — deploy it.",
  "Fortune favors the fast.",
];

async function fetchStats() {
  try {
    const supabase = await createClient(true);
    const [portalsRes, chunksRes, publishedRes] = await Promise.all([
      supabase.from("portals").select("*", { count: "exact", head: true }),
      supabase.from("portal_chunks").select("*", { count: "exact", head: true }),
      supabase.from("portals").select("*", { count: "exact", head: true }).eq("is_published", true),
    ]);
    return {
      portals: portalsRes.count ?? 0,
      chunks: chunksRes.count ?? 0,
      published: publishedRes.count ?? 0,
    };
  } catch {
    return { portals: 0, chunks: 0, published: 0 };
  }
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("admin_auth")?.value;
  const allowed = await adminAuthorized(authCookie);
  const isAuthenticated = allowed;

  const stats = isAuthenticated ? await fetchStats() : null;
  const message = MESSAGES[new Date().getDay() % MESSAGES.length];

  return (
    <main className={isAuthenticated ? "min-h-screen bg-bone text-ink" : "grid min-h-svh items-center bg-bone text-ink"}>
      <section className={isAuthenticated ? "mx-auto w-full max-w-3xl px-6 py-16" : "mx-auto w-full max-w-md px-6 py-12"}>
        <header className="mb-8">
          <Image unoptimized width={811} height={117} src="/logo-endurance.svg" alt="Endurance AI Labs" className="h-5 w-auto mb-8" />
          <h1 className="text-4xl font-medium tracking-tight">Mission Control</h1>
          <p className="mt-2 text-base text-muted-ash">Portal administration</p>
        </header>

        {isAuthenticated && stats ? (
          <>
            <ul className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Portals Created", value: stats.portals, sub: `${stats.published} live` },
                { label: "RAG Chunks", value: stats.chunks.toLocaleString(), sub: "indexed & embedded" },
                { label: "Today's Mandate", value: null, quote: message },
              ].map(({ label, value, sub, quote }) => (
                <li
                  key={label}
                  className="flex min-h-24 flex-col justify-between border-t border-surface py-4"
                >
                  <p className="mb-2 text-sm text-muted-ash">
                    {label}
                  </p>
                  {quote ? (
                    <p className="text-sm font-medium leading-snug">
                      &ldquo;{quote}&rdquo;
                    </p>
                  ) : (
                    <>
                      <p className="text-3xl font-medium tracking-tight tabular-nums">
                        {value}
                      </p>
                      <p className="mt-1 text-sm text-muted-ash">{sub}</p>
                    </>
                  )}
                </li>
              ))}
            </ul>

            <AdminDashboard />
          </>
        ) : (
          <AdminLogin />
        )}
      </section>
    </main>
  );
}

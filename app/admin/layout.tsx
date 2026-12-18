export const metadata = { robots: { index: false, follow: false } };

import { cookies } from "next/headers";
import { AdminSignOut } from "@/components/admin/AdminSignOut";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Product tokens stay off the marketing CSS bundle. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/product-tokens.css" />
      {(await cookies()).has("admin_auth") && (
        <header className="border-b border-surface">
          <nav aria-label="Administration" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-2 text-sm">
            <a href="/admin" className="inline-flex min-h-11 items-center font-medium hover:underline">Mission Control</a>
            <AdminSignOut />
          </nav>
        </header>
      )}
      {children}
    </>
  );
}

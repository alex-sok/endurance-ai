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
      {(await cookies()).has("admin_auth") && <AdminSignOut />}
      {children}
    </>
  );
}

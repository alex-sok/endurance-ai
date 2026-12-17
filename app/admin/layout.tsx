export const metadata = { robots: { index: false, follow: false } };

import { cookies } from "next/headers";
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
      {(await cookies()).has("admin_auth") && <form method="post" action="/api/logout"><button className="p-4" type="submit">Sign out</button></form>}
      {children}
    </>
  );
}

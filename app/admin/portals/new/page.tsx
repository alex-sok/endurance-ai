import { AdminPageFrame } from "@/components/admin/AdminPageFrame";
import { cookies } from "next/headers";
import { adminAuthorized } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import AdminCreatePortal from "@/components/admin/AdminCreatePortal";

export const dynamic = "force-dynamic";

export default async function AdminNewPortalPage() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("admin_auth")?.value;
  const allowed = await adminAuthorized(authCookie);

  if (!allowed) {
    redirect("/admin");
  }

  return (
    <AdminPageFrame title="New portal" width="form" description="Create a client portal and optionally sync a Notion page.">
      <AdminCreatePortal />
    </AdminPageFrame>
  );
}

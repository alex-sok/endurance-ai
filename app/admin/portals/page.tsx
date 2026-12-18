import { AdminPageFrame } from "@/components/admin/AdminPageFrame";
import { Btn } from "@/components/ui/Btn";
import { cookies } from "next/headers";
import { adminAuthorized } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import AdminPortalList from "@/components/admin/AdminPortalList";

export const dynamic = "force-dynamic";

export default async function AdminPortalsPage() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("admin_auth")?.value;
  const allowed = await adminAuthorized(authCookie);

  if (!allowed) {
    redirect("/admin");
  }

  return (
    <AdminPageFrame title="Client portals" width="form" description="Choose a portal to edit."
      action={<Btn as="a" href="/admin/portals/new">New portal</Btn>}>
      <AdminPortalList />
    </AdminPageFrame>
  );
}

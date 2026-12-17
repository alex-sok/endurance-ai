import { findPublishedProposal, canReadProposal } from "@/lib/mission-proposals/server";
import { ProposalDocument } from "@/components/mission-proposals/document";
import { ProposalAccess } from "@/components/mission-proposals/access";
import { cookies } from "next/headers";
import { hasPortalStore, createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { PortalPasswordGate } from "@/components/portal/PortalPasswordGate";
import { verifySession } from "@/lib/sessions";
import type { Portal, PortalSection } from "@/types/portal";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function MissionPage({ params }: Props) {
  const { slug } = await params;

  const proposal = await findPublishedProposal(slug);
  if (proposal) {
    if (!await canReadProposal(proposal)) return <ProposalAccess slug={slug}/>;
    return <ProposalDocument content={proposal.content} revision={proposal.revision} pdfUrl={`/api/proposals/${slug}/pdf`}/>;
  }

  // Use service role to read password_hash (never exposed to client)
  if (!hasPortalStore()) notFound();
  const supabase = await createClient(true);

  const { data: portal, error } = await supabase
    .from("portals")
    .select("id,slug,client_name,tagline,logo_url,hero_title,hero_body,accent_color,is_published,created_at,updated_at,password_hash")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !portal) notFound();

  // ── Password gate check ───────────────────────────────────────────────────
  const { password_hash: hash, ...display } = portal;
  if (hash) {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get(`portal_auth_${slug}`)?.value;
    if (!await verifySession(authCookie,"portal:" + slug,hash)) {
      return <PortalPasswordGate slug={slug} />;
    }
  }

  // Keep credentials, integration settings and any future fields server-side.
  const safePortal: Portal = { ...display, config: {} };

  const { data: sections } = await supabase
    .from("portal_sections")
    .select("*")
    .eq("portal_id", portal.id)
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });

  // Older portal records may still contain the previous team roster.
  const visibleSections = ((sections ?? []) as PortalSection[]).map((section) => {
    if (section.slug !== "team") return section;
    const members = section.content?.members;
    if (!Array.isArray(members)) return section;

    return {
      ...section,
      content: {
        ...section.content,
        members: members.filter((member) =>
          typeof member?.name !== "string" || !/^nick\s+maxwell$/i.test(member.name.trim())
        ),
      },
    };
  });

  return <PortalShell portal={safePortal} sections={visibleSections} />;
}

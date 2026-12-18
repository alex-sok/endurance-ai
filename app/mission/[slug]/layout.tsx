import { findPublishedProposal } from "@/lib/mission-proposals/server";
import type { Metadata } from "next";
import { hasPortalStore, createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "Private mission briefing | Endurance",
  robots: {index: false, follow: false},
};

export default async function MissionLayout({ params, children }: Props) {
  const { slug } = await params;
  if (await findPublishedProposal(slug)) return <>{children}</>;
  if (!hasPortalStore()) notFound();
  const supabase = await createClient(true);

  const { data: portal } = await supabase
    .from("portals")
    .select("id")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!portal) notFound();

  return (
    <>
      {/* Product tokens stay off the marketing CSS bundle. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/product-tokens.css" />
      {children}
    </>
  );
}

import type { ReactNode } from "react";
import type { publicPages } from "@/lib/seo";

type GuidePath = Extract<keyof typeof publicPages, `/guides${string}`>;

// Keep the full document navigation used by Frame. Its dialogs and standalone
// demo scripts bind when each page loads.
export function GuideLink({ href, children, className }: {
  href: GuidePath; children: ReactNode; className?: string;
}) {
  return <a href={href} className={className}>{children}</a>;
}

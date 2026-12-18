import type { ReactNode } from "react";
import type { publicPages } from "@/lib/seo";

type GuidePath = keyof typeof publicPages | "/use-cases#industries" | "/use-cases#golf-courses";

// Keep the full document navigation used by Frame. Its dialogs and standalone
// demo scripts bind when each page loads.
export function GuideLink({ href, children, ...props }: {
  href: GuidePath; children: ReactNode; className?: string; "aria-label"?: string;
}) {
  return <a href={href} {...props}>{children}</a>;
}

import type { ReactNode } from "react";
import type { publicPages } from "@/lib/seo";
import type { TopicPath } from "@/lib/industry-pages";

type GuidePath = keyof typeof publicPages | "/#brain" | "/#work" | "/#how-it-works" | `${TopicPath}#scenario`
  | "/use-cases#industries" | "/use-cases#golf-courses" | "/integrations#freight" | "/workflows#freight-brokerage"
  | "/compare#freight-brokerage" | "/guides/freight-commission-audit#worksheet" | "/guides/freight-commission-audit#prior-runs"
  | "/use-cases/freight-brokerage#tms-test" | "/workflows/commission-reconciliation#pay-run-test"
  | "/workflows/commission-reconciliation#commission-calculator"
  | "/pilots/freight-brokerage#quote" | "/compare/brain-os-vs-in-house#review-costs"
  | "/crm#example" | "/looking-glass#example";

// Keep the full document navigation used by Frame. Its dialogs and standalone
// demo scripts bind when each page loads.
export function GuideLink({ href, children, ...props }: {
  href: GuidePath | `/book?assessment=${string}`; children: ReactNode; className?: string; "aria-label"?: string;
}) {
  return <a href={href} {...props}>{children}</a>;
}

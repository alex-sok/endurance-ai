// Use Pacific calendar days of publication and substantive edits, never build times.
// Keep this snapshot independent of the growing staging page catalog.
const decemberRelease = new Set([
  "/",
  "/about",
  "/book",
  "/brain",
  "/brain-os",
  "/brain-os/technical",
  "/brain-os/use-cases",
  "/brain/pricing",
  "/case-studies",
  "/case-studies/freight-load-planning",
  "/compare",
  "/compare/brain-os-vs-ai-assistants",
  "/compare/brain-os-vs-in-house",
  "/compare/brain-os-vs-workflow-automation",
  "/compare/margins-vs-spreadsheets",
  "/compare/margins-vs-tms",
  "/compatibility",
  "/demos",
  "/financial-ops",
  "/financial-ops/accounts-payable",
  "/financial-ops/bank-reconciliation",
  "/financial-ops/collections",
  "/financial-ops/duplicate-invoices",
  "/financial-ops/month-end-close",
  "/guides",
  "/guides/freight-commission-audit",
  "/guides/mcleod-order-entry",
  "/guides/unbilled-loads",
  "/integrations",
  "/integrations/highway",
  "/integrations/mcleod",
  "/integrations/microsoft-365",
  "/integrations/microsoft-teams",
  "/integrations/truckstop",
  "/margins",
  "/margins/pricing",
  "/margins/proof",
  "/pilots",
  "/pilots/architecture-firms",
  "/pilots/auto-dealerships",
  "/pilots/construction",
  "/pilots/energy",
  "/pilots/facilities",
  "/pilots/freight-brokerage",
  "/pilots/golf-courses",
  "/pilots/hospitality",
  "/pilots/legal-services",
  "/pilots/manufacturing",
  "/pilots/real-estate",
  "/pilots/wealth-management",
  "/pricing",
  "/products",
  "/research/freight-operations",
  "/tools",
  "/tools/accessorial-revenue",
  "/tools/ai-agent-roi",
  "/tools/capital-call",
  "/tools/capital-draw",
  "/tools/construction-wip",
  "/tools/delivery-payout",
  "/tools/design-fee",
  "/tools/fee-realization",
  "/tools/field-ticket",
  "/tools/golf-outing",
  "/tools/supplier-invoice",
  "/tools/vendor-visits",
  "/tools/warranty-recovery",
  "/trust",
  "/use-cases",
  "/use-cases/architecture-firms",
  "/use-cases/auto-dealerships",
  "/use-cases/construction",
  "/use-cases/energy",
  "/use-cases/facilities",
  "/use-cases/freight-brokerage",
  "/use-cases/golf-courses",
  "/use-cases/hospitality",
  "/use-cases/legal-services",
  "/use-cases/manufacturing",
  "/use-cases/real-estate",
  "/use-cases/wealth-management",
  "/values",
  "/walkthroughs/construction-wip",
  "/walkthroughs/deal-funding",
  "/walkthroughs/late-load",
  "/walkthroughs/property-screening",
  "/workflows",
  "/workflows/carrier-invoice-audit",
  "/workflows/commission-reconciliation",
  "/workflows/detention-recovery",
  "/workflows/proof-of-delivery",
  "/workflows/rate-confirmation",
]);
const industryRelease: Record<string, string[]> = {
  "architecture-firms": ["design-scope-fees", "drawing-revision-review", "rfq-response-planning", "submittal-coordination", "unbilled-design-work"],
  "auto-dealerships": ["aged-inventory-transfers", "deal-funding-follow-up", "reconditioning-delays", "special-parts-arrivals", "warranty-claim-follow-up"],
  "construction": ["bid-addenda", "change-order-billing", "drawing-conflicts-and-rfis", "pay-applications", "wip-schedules"],
  "energy": ["backcharge-records", "field-ticket-billing", "inspection-closeout", "maintenance-meter-records", "outage-documentation"],
  "facilities": ["preventive-maintenance-reports", "service-agreement-reminders", "shift-handoff", "vendor-visit-verification", "work-order-triage"],
  "golf-courses": ["golf-outing-billing", "grounds-crew-handoff", "member-cart-charges", "rain-check-review", "tee-time-cancellations"],
  "hospitality": ["daypart-labor-review", "delivery-payout-checks", "food-cost-variance", "menu-item-margins", "restaurant-unit-review"],
  "legal-services": ["billing-lockup-review", "exhibit-collection", "matter-budget-tracking", "matter-margin-review", "rate-realization-review"],
  "manufacturing": ["customer-order-entry", "job-cost-variance", "production-shortages", "quality-hold-tracing", "supplier-invoice-matching"],
  "real-estate": ["broker-deal-intake", "capital-draw-review", "lease-rollover-tracking", "property-budget-variance", "property-diligence"],
  "wealth-management": ["advisory-fee-exceptions", "allocation-drift-records", "capital-call-records", "household-statement-freshness", "manager-report-review"],
};
for (const [sector, topics] of Object.entries(industryRelease)) {
  for (const topic of topics) for (const section of ["workflows", "integrations", "compare"]) {
    decemberRelease.add(`/use-cases/${sector}/${section}/${topic}`);
  }
}

// The public guides and tools shipped by 7c46c34 on Dec 17. These three
// studies and technical notes first appeared in the September releases.
const earlier = new Map([
  ["/brain-os/technical", "2026-09-26"],
  ["/brain-os/use-cases", "2026-09-26"],
  ["/margins/proof", "2026-09-03"],
]);

// Substantive editorial revisions. Keep original publication dates for those pages.
const december19 = new Set([
  "/", "/trust", "/compatibility", "/financial-ops/month-end-close", "/guides/mcleod-order-entry",
  "/use-cases/architecture-firms/workflows/rfq-response-planning",
  "/tools/accessorial-revenue", "/tools/warranty-recovery",
  "/about", "/products", "/margins", "/margins/proof", "/research/freight-operations",
  "/workflows/proof-of-delivery", "/guides/freight-commission-audit",
  "/workflows/commission-reconciliation", "/use-cases/freight-brokerage",
  "/case-studies/freight-load-planning", "/brain-os/use-cases",
  "/tools/ai-agent-roi", "/pilots", "/tools/supplier-invoice", "/tools/design-fee",
  "/pricing", "/margins/pricing",
  ...Array.from(decemberRelease).filter(path => path.startsWith("/pilots/")),
]);

const december21 = new Set([
  "/", "/products", "/demos", "/brain-os", "/crm", "/looking-glass", "/values",
  "/case-studies/freight-load-planning",
  ...Array.from(decemberRelease).filter(path => ["/workflows/", "/financial-ops/", "/walkthroughs/"].some(prefix => path.startsWith(prefix))),
  "/pricing", "/margins", "/margins/proof", "/margins/pricing", "/brain-os/use-cases",
  "/case-studies", "/tools/supplier-invoice", "/use-cases/freight-brokerage", "/trust",
  "/financial-ops", "/book", "/brain-os/technical", "/guides", "/guides/mcleod-order-entry",
  "/guides/unbilled-loads", "/guides/freight-commission-audit",
  "/research/freight-operations", "/tools", "/tools/ai-agent-roi",
  "/workflows/proof-of-delivery", "/workflows/commission-reconciliation",
  "/compare/margins-vs-spreadsheets", "/compare/margins-vs-tms", "/compare/brain-os-vs-in-house", "/compare/brain-os-vs-ai-assistants",
  "/pilots", ...Array.from(decemberRelease).filter(path => path.startsWith("/pilots/")),
  "/about", "/use-cases", "/workflows", "/integrations", "/compare", "/compatibility",
  ...Array.from(decemberRelease).filter(path => path.startsWith("/use-cases/") && path !== "/use-cases/freight-brokerage"),
]);

const december30 = new Set([
  "/margins", "/margins/pricing", "/margins/proof", "/compare/margins-vs-tms",
  "/workflows/commission-reconciliation", "/guides/unbilled-loads", "/research/freight-operations",
  "/pilots/freight-brokerage", "/integrations/mcleod",
]);

export function releaseDates(path: string) {
  if (path === "/enterprise" || path === "/research/workflow-costs") {
    return { published: "2026-12-19", modified: "2026-12-21" };
  }
  if (!decemberRelease.has(path)) return undefined;
  const published = earlier.get(path) ?? "2026-12-17";
  if (december30.has(path)) return { published, modified: "2026-12-30" };
  if (december21.has(path)) return { published, modified: "2026-12-21" };
  return { published, modified: december19.has(path) ? "2026-12-19" : "2026-12-17" };
}

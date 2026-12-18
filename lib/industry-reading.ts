import { featuredIndustries, type Sector } from "./industry-pages.ts";
import type { FinanceGuide } from "./finance-guides.ts";
import { toolIndex, type Tool } from "./operations-tools.ts";
import { walkthroughs, type Walkthrough } from "./walkthroughs.ts";

export type Industry = "freight-brokerage" | Sector["slug"];
type Reading = { tool: Tool; finance: FinanceGuide; title: string; walkthrough?: Walkthrough };

// A single map connects the industry landing page, finance guide, calculator
// and pilot. Walkthroughs follow the workflow shown on screen.
export const reading: Record<Industry, Reading> = {
  "freight-brokerage": { tool: "accessorial-revenue", finance: "duplicate-invoices", title: "Freight billing", walkthrough: "late-load" },
  construction: { tool: "construction-wip", finance: "month-end-close", title: "Construction WIP", walkthrough: "construction-wip" },
  manufacturing: { tool: "supplier-invoice", finance: "accounts-payable", title: "Supplier invoice matching" },
  "real-estate": { tool: "capital-draw", finance: "accounts-payable", title: "Property draw review", walkthrough: "property-screening" },
  "auto-dealerships": { tool: "warranty-recovery", finance: "bank-reconciliation", title: "Dealership warranty payments", walkthrough: "deal-funding" },
  "architecture-firms": { tool: "design-fee", finance: "collections", title: "Architectural design fees" },
  energy: { tool: "field-ticket", finance: "month-end-close", title: "Field ticket billing" },
  facilities: { tool: "vendor-visits", finance: "duplicate-invoices", title: "Vendor visit verification" },
  "golf-courses": { tool: "golf-outing", finance: "bank-reconciliation", title: "Golf outing payments" },
  "wealth-management": { tool: "capital-call", finance: "month-end-close", title: "Capital call coverage" },
  hospitality: { tool: "delivery-payout", finance: "bank-reconciliation", title: "Restaurant delivery payouts" },
  "legal-services": { tool: "fee-realization", finance: "collections", title: "Legal fee realization" },
};

export const industries = Object.keys(reading) as Industry[];
export const featuredTools = featuredIndustries.map(({slug}) => reading[slug].tool);

export function industryFor(tool: Tool) {
  const slug = industries.find(key => reading[key].tool === tool);
  if (!slug) throw new Error("No industry for " + tool);
  return slug;
}

export function walkthroughFor(workflow: string) {
  return Object.values(reading).find(({ walkthrough }) =>
    walkthrough && walkthroughs[walkthrough].next === workflow)?.walkthrough;
}

export function calculatorFor(industry: Industry) {
  return toolIndex[reading[industry].tool];
}

// This small index also feeds the public path allowlist.
export const toolIndex = {
  "accessorial-revenue": {
    industry: "Freight brokerage", title: "Accessorial revenue leakage calculator",
    description: "Compare supported accessorial charges with waived and invoiced amounts. Identify freight fees that still need billing review and download the worksheet.",
    guide: "/workflows/detention-recovery", label: "Check the detention calculation", source: "lading",
  },
  "construction-wip": {
    industry: "Construction", title: "Construction WIP calculator",
    description: "Compare earned work with cumulative billings at one cutoff. See underbilling or overbilling, change the approved progress estimate and download a WIP schedule.",
    guide: "/use-cases/construction/workflows/wip-schedules", label: "Review the WIP workflow", source: "wip",
  },
  "supplier-invoice": {
    industry: "Manufacturing", title: "Supplier invoice discrepancy calculator",
    description: "Reconcile invoiced units to posted receipts. Value a quantity difference at the invoiced unit price and check a second receipt before clearing the exception.",
    guide: "/use-cases/manufacturing/workflows/supplier-invoice-matching", label: "See how to match a partial receipt", source: "match",
  },
  "capital-draw": {
    industry: "Real estate", title: "Capital draw reconciliation worksheet",
    description: "Compare a contractor’s draw request with certified progress, retainage and earlier payments. Check the difference online or download the editable worksheet.",
    guide: "/use-cases/real-estate/workflows/capital-draw-review", label: "Review the capital draw workflow", source: "aia",
  },
  "warranty-recovery": {
    industry: "Auto dealerships", title: "Warranty recovery worksheet",
    description: "Reconcile a dealership warranty claim with payments and accepted adjustments. Separate missing documentation from a payment shortfall and download the worksheet.",
    guide: "/use-cases/auto-dealerships/workflows/warranty-claim-follow-up", label: "Check warranty follow-up steps", source: "war",
  },
  "design-fee": {
    industry: "Architecture firms", title: "Design scope fee calculator",
    description: "Estimate fees for extra design hours at one hourly rate and compare the result with the amount already covered by the approved scope.",
    guide: "/use-cases/architecture-firms/workflows/design-scope-fees", label: "Check scope and fee assumptions", source: "fee",
  },
  "field-ticket": {
    industry: "Energy", title: "Field ticket billing calculator",
    description: "Calculate labor and supported equipment charges on one field ticket. Subtract prior billing and check a missing receipt before invoicing.",
    guide: "/use-cases/energy/workflows/field-ticket-billing", label: "Review the field ticket", source: "fstep",
  },
  "vendor-visits": {
    industry: "Facilities", title: "Vendor service visit calculator",
    description: "Compare billed calls with signed site visits. Value the difference at a single visit rate and review missing or duplicated service logs.",
    guide: "/use-cases/facilities/workflows/vendor-visit-verification", label: "Verify service records", source: "fstep",
  },
  "golf-outing": {
    industry: "Golf courses", title: "Golf outing balance calculator",
    description: "Reconcile a golf event invoice with deposits and later payments. See the remaining balance or a possible overpayment for one outing.",
    guide: "/use-cases/golf-courses/workflows/golf-outing-billing", label: "Review the outing invoice", source: "out",
  },
  "capital-call": {
    industry: "Wealth management", title: "Capital call coverage calculator",
    description: "Compare verified calls due in one period with available cash and an internal coverage multiple. Check revised notices and quantify the difference.",
    guide: "/use-cases/wealth-management/workflows/capital-call-records", label: "Check current call notices", source: "ilpa",
  },
  "delivery-payout": {
    industry: "Hospitality", title: "Delivery payout reconciliation calculator",
    description: "Reconcile a restaurant delivery settlement with expected receipts and verified refunds. Check the remaining difference before disputing a payout.",
    guide: "/use-cases/hospitality/workflows/delivery-payout-checks", label: "Check payout adjustments", source: "settle",
  },
  "fee-realization": {
    industry: "Legal services", title: "Fee realization calculator",
    description: "Compare fees billed with recorded time value and a firm’s billing target. Trace discounts and write-downs separately from cash collections.",
    guide: "/use-cases/legal-services/workflows/rate-realization-review", label: "Review billing realization", source: "lock",
  },
} as const;

export type Tool = keyof typeof toolIndex;
export const toolNames = Object.keys(toolIndex) as Tool[];
export type ToolPath = `/tools/${Tool}`;
export function toolPath(name: Tool): ToolPath { return `/tools/${name}`; }
export const toolPages = Object.fromEntries(toolNames.map(name => {
  const info = toolIndex[name];
  return [toolPath(name), { title: info.title + " | Endurance", description: info.description, type: "article" }];
})) as Record<ToolPath, { title: string; description: string; type: "article" }>;

export const toolForPage: Partial<Record<string, Tool>> = Object.fromEntries(
  toolNames.map(tool => [toolIndex[tool].guide, tool]),
);
toolForPage["/workflows/carrier-invoice-audit"] = "accessorial-revenue";

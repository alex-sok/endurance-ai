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
toolForPage["/guides/unbilled-loads"] = "accessorial-revenue";
toolForPage["/workflows/carrier-invoice-audit"] = "accessorial-revenue";
toolForPage["/use-cases/freight-brokerage"] = "accessorial-revenue";

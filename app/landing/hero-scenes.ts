import type { TopicPath } from "@/lib/industry-pages";

export type HeroScene = {
  id: "construction" | "real-estate" | "manufacturing" | "dealerships" | "port";
  name: string;
  headline: string;
  copy: string;
  alt: string;
  question: string;
  action: string;
  app?: string;
  demo?: { id: string; page: string };
  href: TopicPath | "#how-it-works";
};

export const heroScenes: HeroScene[] = [
  {
    id: "construction",
    name: "Construction",
    headline: "Bill for every change order.",
    copy: "AI agents compare signed change orders with past invoices to find what’s left to bill.",
    alt: "An orange excavator breaks ground beside a building under construction.",
    question: "Extra work billed?",
    action: "Check a signed change order against the bill",
    app: "cn-change-orders",
    demo: { id: "construction", page: "wip" },
    href: "/use-cases/construction/workflows/change-order-billing",
  },
  {
    id: "real-estate",
    name: "Real estate",
    headline: "Spot gaps before closing.",
    copy: "AI agents review the deal folder and list the documents you still need from the seller.",
    alt: "An orange canopy marks the entrance to a glass office building.",
    question: "Ready to close?",
    action: "Find missing documents in a property deal",
    app: "re-diligence",
    demo: { id: "realEstate", page: "diligence" },
    href: "/use-cases/real-estate/workflows/property-diligence",
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    headline: "Pay for what you receive.",
    copy: "AI agents flag short shipments by comparing supplier invoices with your receiving log.",
    alt: "An orange robotic arm machines an engine block on a production line.",
    question: "Parts missing?",
    action: "Compare a supplier invoice with the parts received",
    app: "supplier-match",
    href: "/use-cases/manufacturing/workflows/supplier-invoice-matching",
  },
  {
    id: "dealerships",
    name: "Dealerships",
    headline: "Find underpaid warranty claims.",
    copy: "AI agents match warranty payments to repair orders and show what the manufacturer still owes.",
    alt: "An orange coupe stands at the front of a dealership showroom.",
    question: "Claim paid?",
    action: "Check the manufacturer's payment on a warranty claim",
    app: "ad-warranty",
    demo: { id: "dealer", page: "operations" },
    href: "/use-cases/auto-dealerships/workflows/warranty-claim-follow-up",
  },
  {
    id: "port",
    name: "Logistics",
    headline: "Catch unbilled freight fees.",
    copy: "AI agents match unloading receipts to delivered loads and flag fees missing from the invoice.",
    alt: "A crane lifts a single orange container from a ship at the quay.",
    question: "Ready to bill?",
    action: "Inspect load 608 in a sample billing review",
    demo: { id: "freight", page: "loads" },
    href: "#how-it-works",
  },
];

export const sampleIds = ["manufacturing", "construction", "architecture-firms"] as const;
export type SampleId = typeof sampleIds[number];
export type IndustryId = HeroScene["id"] | SampleId;

type Showcase = {
  selected: number;
  displayed: number;
  loaded: number[];
  step: number;
  sample: SampleId;
};

type Action = { select: IndustryId } | { sample: SampleId } | { loaded: number } | { step: number };

export function updateShowcase(state: Showcase, action: Action): Showcase {
  if ("step" in action) return { ...state, step: action.step };
  if ("loaded" in action) {
    if (state.loaded.includes(action.loaded)) return state;
    // A late image can finish loading without taking over a newer selection.
    const displayed = state.selected === action.loaded ? action.loaded : state.displayed;
    return { ...state, loaded: [...state.loaded, action.loaded], displayed };
  }

  // A retained sample can be visible while the walkthrough shows another industry.
  const fromSample = "sample" in action;
  const id = fromSample ? action.sample : action.select;
  const sample = sampleIds.find(item => item === id) ?? state.sample;
  const selected = heroScenes.findIndex(scene => scene.id === id);
  // Architecture has no walkthrough. Reusing the current walkthrough keeps its step.
  if (selected < 0 || (fromSample && selected === state.selected)) {
    return sample === state.sample ? state : { ...state, sample };
  }
  const displayed = state.loaded.includes(selected) ? selected : state.displayed;
  return { ...state, selected, displayed, step: 0, sample };
}

export const initialShowcase = updateShowcase(
  { selected: 0, displayed: 0, loaded: [], step: 0, sample: sampleIds[0] },
  { select: heroScenes[0].id },
);

export function heroArtwork(id: string) {
  return id === "port" ? "/assets/port" : `/assets/home/${id}`;
}

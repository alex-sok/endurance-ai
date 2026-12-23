import type { TopicPath } from "@/lib/industry-pages";

export type HeroScene = {
  id: "construction" | "real-estate" | "manufacturing" | "dealerships" | "port";
  name: string;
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
    alt: "An excavator breaks ground beside a building under construction.",
    question: "Extra work billed?",
    action: "Check a signed change order against the bill",
    app: "cn-change-orders",
    demo: { id: "construction", page: "wip" },
    href: "/use-cases/construction/workflows/change-order-billing",
  },
  {
    id: "real-estate",
    name: "Real estate",
    alt: "A canopy marks the entrance to a glass office building.",
    question: "Ready to close?",
    action: "Find missing documents in a property deal",
    app: "re-diligence",
    demo: { id: "realEstate", page: "diligence" },
    href: "/use-cases/real-estate/workflows/property-diligence",
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    alt: "A robotic arm machines an engine block on a production line.",
    question: "Parts missing?",
    action: "Compare a supplier invoice with the parts received",
    app: "supplier-match",
    href: "/use-cases/manufacturing/workflows/supplier-invoice-matching",
  },
  {
    id: "dealerships",
    name: "Dealerships",
    alt: "A coupe stands at the front of a dealership showroom.",
    question: "Claim paid?",
    action: "Check the manufacturer's payment on a warranty claim",
    app: "ad-warranty",
    demo: { id: "dealer", page: "operations" },
    href: "/use-cases/auto-dealerships/workflows/warranty-claim-follow-up",
  },
  {
    id: "port",
    name: "Logistics",
    alt: "A crane lifts a single container from a ship at the quay.",
    question: "Ready to bill?",
    action: "Inspect load 608 in a sample billing review",
    demo: { id: "freight", page: "loads" },
    href: "#how-it-works",
  },
];

export const sampleIds = ["manufacturing", "construction", "architecture-firms"] as const;
export type SampleId = typeof sampleIds[number];

type Showcase = {
  selected: number;
  displayed: number;
  meetingIndex: number | null;
  loaded: number[];
  step: number;
  sample: SampleId;
};

type Action =
  | { show: HeroScene["id"] }
  | { select: HeroScene["id"] }
  | { sample: SampleId }
  | { loaded: number }
  | { step: number };

export function updateShowcase(state: Showcase, action: Action): Showcase {
  if ("step" in action) return { ...state, step: action.step };
  if ("loaded" in action) {
    if (state.loaded.includes(action.loaded)) return state;
    // A late image can finish loading without taking over a newer selection.
    const displayed = state.selected === action.loaded ? action.loaded : state.displayed;
    return { ...state, loaded: [...state.loaded, action.loaded], displayed };
  }

  // Showing a scene automatically must never choose a meeting or an editable sample.
  const id = "show" in action ? action.show : "sample" in action ? action.sample : action.select;
  const selected = heroScenes.findIndex(scene => scene.id === id);
  const choice = "show" in action ? state : {
    ...state,
    meetingIndex: selected < 0 ? null : selected,
    sample: sampleIds.find(item => item === id) ?? state.sample,
  };
  // Architecture has no walkthrough. Reusing the current walkthrough keeps its step.
  if (selected < 0 || ("sample" in action && selected === state.selected)) return choice;
  const displayed = state.loaded.includes(selected) ? selected : state.displayed;
  return { ...choice, selected, displayed, step: 0 };
}

export const initialShowcase: Showcase = {
  selected: 0, displayed: 0, loaded: [], step: 0, meetingIndex: null, sample: "manufacturing",
};

export function heroArtwork(id: string) {
  return id === "port" ? "/assets/port" : `/assets/home/${id}`;
}

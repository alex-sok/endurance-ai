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
    alt: "An orange robotic arm machines an engine block on a production line.",
    question: "Parts missing?",
    action: "Compare a supplier invoice with the parts received",
    app: "supplier-match",
    href: "/use-cases/manufacturing/workflows/supplier-invoice-matching",
  },
  {
    id: "dealerships",
    name: "Dealerships",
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
    alt: "A crane lifts a single orange container from a ship at the quay.",
    question: "Ready to bill?",
    action: "Inspect load 608 in a sample billing review",
    demo: { id: "freight", page: "loads" },
    href: "#how-it-works",
  },
];

export function heroArtwork(id: string) {
  return id === "port" ? "/assets/port" : `/assets/home/${id}`;
}

import type { TopicPath } from "@/lib/industry-pages";

type HeroScene = {
  id: string;
  name: string;
  alt: string;
  question: string;
  action: string;
  app?: string;
  href: TopicPath | "#how-it-works";
};

export const heroScenes: HeroScene[] = [
  {
    id: "construction",
    name: "Construction",
    alt: "An orange excavator breaks ground beside a building under construction.",
    question: "Already in the bid?",
    action: "Check Addendum 3 against the latest takeoff",
    app: "cn-addenda",
    href: "/use-cases/construction/workflows/bid-addenda",
  },
  {
    id: "real-estate",
    name: "Real estate",
    alt: "An orange canopy marks the entrance to a glass office building.",
    question: "Ready to close?",
    action: "Find missing documents in a property deal",
    app: "re-diligence",
    href: "/use-cases/real-estate/workflows/property-diligence",
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    alt: "An orange robotic arm machines an engine block on a production line.",
    question: "Enough for Monday?",
    action: "Check how many housings are reserved for another job",
    app: "shortages",
    href: "/use-cases/manufacturing/workflows/production-shortages",
  },
  {
    id: "dealerships",
    name: "Dealerships",
    alt: "An orange coupe stands at the front of a dealership showroom.",
    question: "Claim paid?",
    action: "Check the manufacturer's payment on a warranty claim",
    app: "ad-warranty",
    href: "/use-cases/auto-dealerships/workflows/warranty-claim-follow-up",
  },
  {
    id: "port",
    name: "Logistics",
    alt: "A crane lifts a single orange container from a ship at the quay.",
    question: "Ready to bill?",
    action: "Inspect load 608 in a sample billing review",
    href: "#how-it-works",
  },
];

export function heroArtwork(id: string) {
  return id === "port" ? "/assets/port" : `/assets/home/${id}`;
}

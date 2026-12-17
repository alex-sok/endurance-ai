import type { Metadata } from "next";
import { Knowledge } from "@/app/experience/products";

const TITLE = "Brain — Endurance AI Labs";
const DESCRIPTION =
  "Brain organizes company documents, messages, meetings, and code into a living knowledge base. Ask questions and follow answers back to their sources.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://endurancelabs.ai/brain",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://endurancelabs.ai/brain",
    type: "website",
  },
};

export default function BrainPage() {
  return <Knowledge />;
}

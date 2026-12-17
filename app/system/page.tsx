import type { Metadata } from "next";
import { SystemBook } from "@/components/system/SystemBook";
import "../landing.css";

const TITLE = "Marketing system — Endurance AI Labs";
const DESCRIPTION =
  "The shared design language for Endurance marketing. Paper, two faces, and the parts every page uses, written in itself.";

export const metadata: Metadata = {
  title: TITLE,
  robots: { index: false, follow: false },
  description: DESCRIPTION,
  alternates: {
    canonical: "https://endurancelabs.ai/system",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://endurancelabs.ai/system",
    type: "website",
  },
};

export default function SystemPage() {
  return <SystemBook />;
}

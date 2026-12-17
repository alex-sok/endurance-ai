import type { Metadata } from "next";
import { KnowledgePricing } from "@/app/experience/reports";
import { BRAIN_PRICING_META } from "@/components/landing/brain-pricing-content";

export const metadata: Metadata = {
  title: BRAIN_PRICING_META.title,
  description: BRAIN_PRICING_META.description,
  alternates: { canonical: BRAIN_PRICING_META.canonical },
  openGraph: {
    title: BRAIN_PRICING_META.title,
    description: BRAIN_PRICING_META.description,
    url: BRAIN_PRICING_META.canonical,
    type: "website",
  },
};

export default function BrainPricingPage() {
  return <KnowledgePricing />;
}

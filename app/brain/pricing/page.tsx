import { pageMetadata } from "@/lib/seo";
import { KnowledgePricing } from "@/app/experience/reports";

export const metadata = pageMetadata("/brain/pricing");

export default function BrainPricingPage() {
  return <KnowledgePricing />;
}

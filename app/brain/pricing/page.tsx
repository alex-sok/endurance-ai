import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { KnowledgePricing } from "@/app/experience/reports";

export const metadata = pageMetadata("/brain/pricing");

export default function BrainPricingPage() {
  return <>
    <StructuredData graph={[productPage("/brain/pricing", "/brain")]} />
    <KnowledgePricing />
  </>;
}

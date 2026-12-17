import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { CommissionPricing } from "@/app/experience/products";

export const metadata = pageMetadata("/margins/pricing");

export default function MarginsPricingPage() {
  return <>
    <StructuredData graph={[productPage("/margins/pricing", "/margins")]} />
    <CommissionPricing />
  </>;
}

import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { Knowledge } from "@/app/experience/products";

export const metadata = pageMetadata("/brain");

export default function BrainPage() {
  return <>
    <StructuredData graph={[productPage("/brain", "/brain")]} />
    <Knowledge />
  </>;
}

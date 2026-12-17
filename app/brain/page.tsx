import { pageMetadata } from "@/lib/seo";
import { Knowledge } from "@/app/experience/products";

export const metadata = pageMetadata("/brain");

export default function BrainPage() {
  return <Knowledge />;
}

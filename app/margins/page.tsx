import { pageMetadata } from "@/lib/seo";
import { Commissions } from "@/app/experience/products";

export const metadata = pageMetadata("/margins");

export default function MarginsPage() {
  return <Commissions />;
}

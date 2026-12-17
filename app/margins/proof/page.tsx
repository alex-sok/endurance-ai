import { pageMetadata } from "@/lib/seo";
import { MarginsReport } from "@/app/experience/reports";

export const metadata = pageMetadata("/margins/proof");

export default function MarginsProofPage() {
  return <MarginsReport />;
}

import { pageMetadata } from "@/lib/seo";
import { ArticleData } from "@/app/structured-data";
import { MarginsReport } from "@/app/experience/reports";

export const metadata = pageMetadata("/margins/proof");

export default function MarginsProofPage() {
  return <>
    <ArticleData path="/margins/proof" headline="Margins in production" product="/margins" />
    <MarginsReport />
  </>;
}

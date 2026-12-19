import { pageMetadata } from "@/lib/seo";
import { ArticleData } from "@/app/structured-data";
import { MarginsReport } from "@/app/experience/reports";

export const metadata = pageMetadata("/margins/proof");

export default function MarginsProofPage() {
  const headline = "How one freight broker caught duplicate commissions";
  return <>
    <ArticleData path="/margins/proof" headline={headline} product="/margins"
      sources={["/research/freight-operations#payroll", "/guides/freight-commission-audit#prior-runs"]}/>
    <MarginsReport headline={headline} />
  </>;
}

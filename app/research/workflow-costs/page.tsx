import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Chapter, Copy, Reading } from "@/app/enterprise/reading";
import { StructuredData } from "@/app/structured-data";
import { industryFor } from "@/lib/industry-reading";
import { toolPath } from "@/lib/operations-tools";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { observations, studies, studyFile } from "./experiments";

const path = "/research/workflow-costs";
export const metadata = pageMetadata(path);
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const topics = Object.fromEntries(studies.map(s => [s.tool, s.industry]));

export default function Research() {
  return <Reading path={path} title="What changes the amount under review?"
    lead="Twelve fictional calculations show how a receipt, progress estimate, accepted deduction or fee allowance can change a financial decision. These are controlled examples. They contain no customer records or measured savings."
    topics={{...topics, method: "Method"}} workflow="Financial workflow assessment"
    sources={studies.map(s => toolPath(s.tool))}>
    <StructuredData graph={studies.map(s => {
      const url = SITE_URL + path + "#" + s.tool;
      return {
        "@type": "Dataset", "@id": url + "-data", url, name: s.industry + " · " + s.outcome,
        description: "Three fictional scenarios. " + s.method, variableMeasured: s.outcome + " (USD)",
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/" },
        isBasedOn: SITE_URL + toolPath(s.tool),
        distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: SITE_URL + studyFile(s.tool) }],
      };
    })}/>
    {studies.map(s => {
      const rows = observations(s);
      const max = Math.max(...rows.map(row => row.amount));
      return <Chapter key={s.tool} id={s.tool} label={s.industry} title={s.question}
        links={{[studyFile(s.tool)]: "Download three cases (CSV)", [toolPath(s.tool)]: "Try your figures",
          ["/pilots/" + industryFor(s.tool) + "#quote"]: "Get the quote brief"}}>
        <Copy>{s.finding}</Copy>
        <figure>
          <figcaption><strong>{s.outcome}</strong> · Fictional cases in USD</figcaption>
          <VStack gap={3}>
            {rows.map(row => <VStack key={row.label} gap={1}>
              <HStack hAlign="between" wrap="wrap" gap={2}>
                <strong>{row.label}</strong><output>{usd.format(row.amount)}</output>
              </HStack>
              <svg viewBox="0 0 100 1" width="100%" aria-hidden="true">
                <rect width="100%" height="100%" fill="currentColor" opacity=".15"/>
                <rect width={100 * row.amount / max + "%"} height="100%" fill="currentColor"/>
              </svg>
            </VStack>)}
          </VStack>
        </figure>
        <Copy><strong>Reproduce the chart.</strong> {s.method}</Copy>
        <Copy><strong>Before acting.</strong> {s.limit}</Copy>
      </Chapter>;
    })}
    <Chapter id="method" label="Method and limits" title="How were the cases chosen?"
      links={{"/research/freight-operations": "Review observed freight data", "/enterprise": "Plan a controlled pilot", "/resources/research-review.zip": "Download the review files for all 12 industries (ZIP)"}}>
      <Copy>We started with four sample records from the Endurance calculators. For each record we selected three values for a single input, including the calculator default. We held every other value constant. Each chart starts at zero and uses its own largest amount as the upper bound.</Copy>
      <Copy>To check a result, enter one CSV row into the linked calculator in column order, skipping the record type, output and URL. Enter percentages as whole percentage points. The calculators retain cents. Every example here produces a whole dollar amount.</Copy>
      <Copy>These cases test arithmetic and decision rules. They cannot tell you how common errors are or how much a company could recover. Estimate those separately by reviewing a complete period of your own records and recording the final disposition of every flagged item.</Copy>
    </Chapter>
  </Reading>;
}

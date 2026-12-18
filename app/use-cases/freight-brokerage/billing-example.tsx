import { ArrowRight, FileCheck2, Paperclip, ReceiptText } from "lucide-react";
import { SampleRecord } from "../sample-record";
import { Panorama } from "@/app/industry-resources/scene";

export function BillingExample() {
  return (
    <SampleRecord
      id="load-608"
      context={<>Oakland, CA <ArrowRight size={16} aria-hidden="true" /><span className="sr-only">to</span> Reno, NV</>}
      icons={{
        fixed: <FileCheck2 aria-hidden="true" />,
        field: <ReceiptText aria-hidden="true" />,
        action: <Paperclip size={16} aria-hidden="true" />,
      }}
      sample={{
        title: "Load 608",
        kind: "Sample invoice",
        fixed: { label: "Freight rate", detail: "Signed proof of delivery", value: "$2,400" },
        field: "Unloading fee",
        original: { detail: "On hold for receipt review", value: "$200", result: "$2,400" },
        revised: { detail: "Receipt matched to load 608", value: "$200", result: "$2,600" },
        metric: "Ready to bill",
        action: "Match $200 receipt",
      }}
    >
      <Panorama slug="freight-brokerage" lazy />
    </SampleRecord>
  );
}

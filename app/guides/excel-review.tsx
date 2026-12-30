import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function ExcelReview({ billing }: { billing: boolean }) {
  return <section className="wrap chapter ledger" id="excel" aria-labelledby="excel-title">
    <Stack gap={3} hAlign="start">
      <Text as="p" className="eyebrow">Excel and Power Query</Text>
      <Heading level={2} id="excel-title">{billing
        ? "How can a freight brokerage find unbilled loads without duplicating invoices?"
        : "How can I audit freight broker commission splits in Excel?"}</Heading>
      <Text as="p" size="lg">{billing
        ? "Match each delivered load to the invoice register by load ID and customer account. Reconcile any match before you prepare a new invoice. A blank bill date alone can miss an existing invoice."
        : "Recalculate the full commission for each load, broker and deal. Total the signed payments from closed weeks for that same combination. Subtract the total paid from the revised commission."}</Text>
      <Link hasUnderline href={"/resources/freight-excel/" + (billing ? "unbilled-loads" : "commission-splits") + ".pq"} download>Download the Power Query example (.pq)</Link>
      <Link hasUnderline href="/resources/freight-excel/formulas.txt" download>Get the Excel formulas and sample rows (TXT)</Link>
      <Link hasUnderline href="/resources/freight-review.xlsx" download>Open the two-sheet workbook (XLSX)</Link>
    </Stack>
    <Stack gap={4} className="ledger-text">
      <Heading level={3}>1. Start with the fictional records</Heading>
      <Text as="p">Open the .pq file as text. In Excel’s Power Query Editor, create a blank query, open Advanced Editor and replace its contents with the full example. Choose Done. All the inputs are in the file.</Text>
      <Heading level={3}>2. Check the {billing ? "invoice match" : "prior payments"}</Heading>
      <Text as="p">{billing
        ? "Use a left outer merge and count the matches before expanding any invoices. Load 609 has an invoice, so reconcile it. Only the $2,400 base on 608 goes to review. Hold its $200 fee until the receipt matches."
        : "Group closed rows before merging with the draft. Load 703 has $560 and $40 paid. The revised share is $3,250 × 20%, or $650. That leaves $50 for review. On 704 the two brokers have different keys, so both shares remain visible."}</Text>
      <Heading level={3}>3. Change one input</Heading>
      <Text as="p">{billing
        ? "Set Signed611 to true and refresh. Load 611 should now show $1,950 for review. To check the same change in the workbook, switch Billing cell F15 to Yes. The $150 fee on 610 still needs the right receipt."
        : "Change Margin702 from 2400 to 2500 and refresh. The revised 20% share is $500, leaving $20 after $480 paid. In Excel, change Commissions cell E13 and check K13 against the original statement."}</Text>
      <Text as="p">{billing
        ? "For the worksheet version, use COUNTIFS to count matching load and account pairs on a separate register. Verify the source IDs and any partial invoices before acting."
        : "Use COUNTIFS to check for a prior row and SUMIFS to total it with any corrections. A zero difference on an earlier payment needs a repeat check. An empty history needs a first-payment review."}</Text>
      {billing && <Stack as="section" gap={4} hAlign="start" id="billed-loads">
        <Heading level={3}>4. Check loads that already have an invoice</Heading>
        <Text as="p">The Power Query example starts with four blank bill dates. For a second pass, include billed loads. Match the provider, bill-to account, load, stop and charge code at the same cutoff. Reconcile drafts, partial invoices and credits before adding another line.</Text>
        <Text as="p">Open the Billing audit tab in the separate fictional 12-charge register. Blank dates identify $425 for review. Two loads with bill dates add $200 of unloading and $180 of detention. The supported total is $805. Only $325 had a matched payment by December 15.</Text>
        <Link hasUnderline download href="/resources/freight-audit/load-review.xlsx">Check all 12 fees in the billing audit workbook (XLSX)</Link>
        <Link hasUnderline href="/research/freight-operations#billing-balance">See why $780 of the open balance needs separate review</Link>
      </Stack>}
      <Link hasUnderline href={billing ? "/pilots/freight-brokerage#quote" : "/margins/pricing"}>{billing ? "Scope a billing pilot" : "See pay-run pricing and credit terms"}</Link>
    </Stack>
  </section>;
}

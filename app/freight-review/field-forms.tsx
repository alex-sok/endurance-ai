import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

const forms = {
  "invoice-dispute": {
    title: "Freight invoice dispute template",
    check: "If a carrier bills $3,310 and the signed rate supports $3,180, isolate the $130 difference. Check for a signed revision, an earlier credit and an existing dispute before contacting the carrier.",
    subject: "Invoice CF-8121 · Unloading receipt for load MF-1059",
    example: "Our copy of the signed rate confirmation shows $3,180. Please send the receipt for the $130 unloading charge with the facility, date and load number. If the charge was added in error, please send a correction referencing CF-8121.",
    next: "Check the agreement’s notice procedure and deadline. Keep the original bill and the reply together. Accounts payable decides whether any payment can proceed.",
    href: "/workflows/commission-reconciliation#commission-calculator",
    label: "See how a revised carrier cost changes commission",
  },
  "pod-request": {
    title: "Missing POD email template",
    check: "Check the carrier portal and open requests first. If the first page is on file, identify the specific stop and missing page. Have one authorized person follow up.",
    subject: "Load 611 · Signed delivery page for stop 2",
    example: "Thanks for sending page one. Could you send page two for the second stop on load 611 through our usual document portal? We need the delivery date, load reference and receiver’s signature for that stop.",
    next: "Match the returned page to the receiver and delivery date. If the signature is unclear, keep the request open. Route damage or shortage notes to the claims team.",
    href: "/guides/unbilled-loads#unbilled-report",
    label: "Check which delivered loads are ready for billing",
  },
  "order-verification": {
    title: "How to prevent duplicate orders in McLeod",
    check: "After a timeout, look up the original request and the saved order before retrying. Match the client, reference, stop sequence, dock, appointment and approved revision. A second submission could create another load.",
    subject: "Dispatch handoff · One order found after a timeout",
    example: "The approved pickup is January 12 at 10:30 a.m. in New York. The saved pickup is 15:30 UTC, the same instant. The client, revision, dock and stops match. Record the order ID and close the request without a second submission.",
    next: "For two matches, send both IDs to dispatch. For no match, check the queue and escalate an unknown status. A 4PL coordinator can ask the provider for a verified ID without creating an order.",
    href: "/integrations/mcleod",
    label: "Check McLeod integration permissions",
  },
};

export function FieldForm({ name }: { name: keyof typeof forms }) {
  const form = forms[name];
  return <section className="wrap chapter ledger" id={name}>
    <Stack gap={3} hAlign="start">
      <Heading level={2}>{form.title}</Heading>
      <Text as="p">{form.check}</Text>
      <Link className="inline" hasUnderline download href={"/resources/freight-forms/" + name + ".txt"}>
        {name === "order-verification" ? "Download the order checklist (TXT)" : "Download the editable template (TXT)"}
      </Link>
    </Stack>
    <Stack gap={3} hAlign="start" className="ledger-text">
      <Text as="p" className="eyebrow">Fictional example</Text>
      <Heading level={3}>{form.subject}</Heading>
      <Text as="p">{form.example}</Text>
      <Text as="p">{form.next}</Text>
      <Link className="inline" hasUnderline href={form.href}>{form.label}</Link>
    </Stack>
  </section>;
}

import { reviewRuns } from "../guides/commission-review.ts";

import type { Trial } from "./grading.ts";

// Every row is an independent fictional decision. The answer and reasoning
// are authored separately from the shortcut. Neither column feeds the rule.
function pay(id: string, payments: string, draft: string, expected: boolean, why: string): Trial {
  const [book, load, broker, deal, margin, rate, adjustment] = draft.split(",");
  const { results, error } = reviewRuns(payments, draft, true);
  if (error || !results) throw new Error("Invalid commission trial " + id);
  const [line] = results;
  // Use the actual public checker for the figure and regression-test the
  // decision against the separate written key when generating the downloads.
  if ((line.label === "Hold possible duplicate") !== expected) throw new Error("Recheck " + id);
  const prior = payments.split("\n").map(row => {
    const [scope, week, trip, rep, plan, amount] = row.split(",");
    return [scope, week, trip, rep, plan].join(" / ") + " paid $" + amount;
  });
  return {
    id, expected, why,
    record: "Draft " + [book, load, broker, deal].join(" / ") + ". $" + margin + " margin × " + rate +
      "%, adjustment $" + adjustment + ". Closed lines in book / week / load / earner / deal order. " + prior.join(". ") + ".",
    shortcut: payments.split("\n").some(row => row.split(",")[2] === load),
  };
}

const commissions = [
  pay("C1", "EAST,W1,807,B1,A,480", "EAST,807,B1,A,2400,20,0", true,
    "The same book, load, earner and deal already show the full $480. Hold the second line."),
  pay("C2", "EAST,W1,807,B1,A,480\nWEST,W1,807,B1,A,400\nWEST,W2,807,B1,A,-20", "WEST,807,B1,A,2000,20,0", false,
    "WEST paid a net $380. Review the $20 difference. The $480 in EAST belongs to a different book."),
  pay("C3", "WEST,W1,807,B1,A,400", "WEST,807,B2,B,2000,10,0", false,
    "B2 has a separate $200 share. Verify the signed split and combined cap before approval."),
  pay("C4", "CENTRAL,W1,825,R6,F,540\nCENTRAL,W2,825,R6,F,60", "CENTRAL,825,R6,F,3000,20,0", true,
    "Together the $540 payment and $60 correction cover the $600 entitlement."),
  pay("C5", "NORTH,W2,112,J2,P,410", "NORTH,113,J2,P,2050,20,0", false,
    "The $410 matches in amount alone. The two loads differ. Confirm the supporting record for 113."),
  pay("C6", "NORTH,W1,88,J2,A,300", "NORTH,88,J2,B,2000,15,0", false,
    "A change of agreement needs a decision about the effective date. Hold both versions for review without declaring a repeat."),
  pay("C7", "EAST,W1,910,M3,C,310", "EAST,910,M3,C,1800,20,-50", true,
    "The $50 reduction brings the full amount from $360 down to the $310 already paid."),
  pay("C8", "WEST,W1,220,H4,R,250\nWEST,W2,220,H4,R,-250", "WEST,220,H4,R,1250,20,0", false,
    "The reversal cleared the earlier payment. Confirm the reason for reinstatement before acting on $250."),
];

function bill(id: string, date: boolean, record: string, expected: boolean, why: string): Trial {
  return { id, expected, why, shortcut: !date, record: (date ? "Bill date present. " : "Blank bill date. ") + record };
}
const billing = [
  bill("B1", false, "Signed delivery. Customer agreed to $2,400 freight. No invoice or draft. A $200 unloading receipt is missing. Separate billing allowed.", true,
    "Draft the $2,400 base only. Keep the $200 on a receipt list."),
  bill("B2", false, "Signed delivery. The correct account already has a posted $1,900 line for the full freight. Cash received so far is $900.", false,
    "Route the remaining $1,000 to collections. An unpaid amount does not justify a second invoice."),
  bill("B3", true, "Base invoice posted for $1,600. The customer allows supplements. A newly signed $125 detention charge has no matching line or draft.", true,
    "Review a $125 supplement linked to the original invoice. Leave the $1,600 alone."),
  bill("B4", false, "A warehouse and a broker both report trip 332. The warehouse handling fee is bundled in the broker’s posted all-in rate.", false,
    "The all-in rate already covers handling. Trace both references to one customer charge."),
  bill("B5", false, "Provider A billed account Red for 652. Provider B delivered a different signed load 652 to Blue. Blue owes $950 and has no invoice or draft.", true,
    "Draft $950 for Blue. Match provider, bill-to and shipment together before considering the other entry."),
  bill("B6", false, "The full $750 charge is on a pending draft in the 3PL billing queue. The same shipment appears in the 4PL report.", false,
    "Ask the provider to finish or reject its draft. A second queue must not start a second bill."),
  bill("B7", true, "A $2,200 invoice was fully reversed by an approved credit. The replacement bill-to is confirmed. Signed proof and rebilling authority are on file. No replacement draft.", true,
    "Link the credit and replacement, then review the $2,200 rebill once. Count no new revenue from switching accounts."),
  bill("B8", false, "Delivery is complete. The 4PL can report a missing $180 handling line. Only the contracted 3PL may invoice this customer.", false,
    "Assign the exception to the 3PL. The reviewer has no authority to create a draft."),
];

function invoice(id: string, number: string, prior: string, record: string, expected: boolean, why: string): Trial {
  return { id, expected, why, shortcut: number === prior,
    record: "Bill " + number + ". " + (prior ? "Earlier bill " + prior + ". " : "No earlier bill. ") + record };
}
const invoices = [
  invoice("I1", "HF31077", "HF-31077", "Same carrier, entity, load and $1,950 total. The earlier bill was settled. No revision.", true,
    "Treat the punctuation change as a candidate match. Compare both originals and the settlement before releasing funds."),
  invoice("I2", "774", "774", "Different carriers and customers. Separate trips. Each bill matches its own $840 confirmation.", false,
    "Invoice numbers can repeat across suppliers. The independent carrier and trip records support separate entries."),
  invoice("I3", "88", "", "A confirmation shows a $200 deposit and $1,950 total. No deposit was paid. The bill is $1,950 for the same trip.", false,
    "The total agrees. Check the cash record before subtracting a deposit mentioned in the terms."),
  invoice("I4", "901", "901", "Same carrier and trip. Both demand $1,100. The first is approved and awaiting payment. No replacement notice.", true,
    "Pause the second payment even though the first has yet to settle. Reconcile the open payable."),
  invoice("I5", "901-R", "901", "An authorized correction voided 901. Nothing settled. The revised $1,125 matches the new confirmation.", false,
    "Link the void to the replacement and keep one active obligation for $1,125."),
  invoice("I6", "FX200", "", "Carrier asks for $1,400 freight and $180 detention. The agreement covers $1,400. The required gate log is missing.", true,
    "Isolate the $180 discrepancy and request the gate log. Confirm whether the terms allow separate payment of freight."),
  invoice("I7", "AC-22", "AC22", "Two 3PLs submitted the same carrier charge for the same shipper, leg and amount. Neither can identify the paying party.", true,
    "The 4PL should identify the responsible payer and obtain both payable records before either provider releases funds."),
  invoice("I8", "16", "", "The approved rate is $900. A revised email requests $990 with no approval on file.", true,
    "Resolve the $90 variance against the applicable revision. A new number alone cannot establish a valid rate."),
];

function proof(id: string, files: number, record: string, expected: boolean, why: string): Trial {
  return { id, expected, why, shortcut: files === 0,
    record: "This stop has " + files + (files === 1 ? " file. " : " files. ") + record };
}
const delivery = [
  proof("P1", 1, "The final receiver signature page is missing. The shipper requires it. No open request.", true,
    "Draft a request for just the signed final page. Cite the stop and delivery reference."),
  proof("P2", 0, "The receiver signed an accepted electronic receipt in the client portal. The reference and stop agree.", false,
    "Link the accepted receipt to the correct stop. A second carrier request adds no evidence."),
  proof("P3", 0, "Signed delivery evidence is required. No other source or open request. The final carrier is known.", true,
    "Draft one request for the signed page from the final carrier. Route it for approval."),
  proof("P4", 1, "A signature is visible but unreadable. The load reference is partly cropped.", false,
    "Assign a person to inspect the original and confirm the reference before choosing a recipient."),
  proof("P5", 2, "Both files cover stop 1. Stop 2 requires a separate signed receipt. The final carrier is confirmed and no request exists.", true,
    "The two scans support only stop 1. Ask for stop 2 by reference, without forwarding the other customer’s paperwork."),
  proof("P6", 0, "The 3PL sent a request yesterday. The same leg is now on the 4PL exception list. The response window remains open.", false,
    "Attach the open request ID and follow up with the owner after the agreed interval."),
  proof("P7", 1, "The signed document covers the right stop. A receipt for unloading is missing.", false,
    "Route the fee to billing. A second proof of delivery will not explain the unloading charge."),
  proof("P8", 0, "The client has delegated all carrier contact to its 3PL. This 4PL team can only assign a task.", false,
    "Assign the case to the 3PL and record its owner. Do not draft a carrier message from the oversight queue."),
];

function order(id: string, saved: boolean, record: string, expected: boolean, why: string): Trial {
  return { id, expected, why, shortcut: saved,
    record: (saved ? "Save acknowledged. " : "Save timed out. ") + record };
}
const dispatch = [
  order("D1", true, "One order matches the approved client, provider, reference, dock, revision and pickup instant.", true,
    "Keep the returned order number and the approved revision together. One record matches."),
  order("D2", true, "Two orders for the same client match the approved load and pickup. They have different system IDs.", false,
    "Stop the retry path. Have dispatch identify the surviving order and resolve the duplicate."),
  order("D3", false, "A fresh lookup finds one saved order matching the approved version and every field.", true,
    "Keep the existing ID. A timeout can occur after a successful save. A second submission risks a duplicate."),
  order("D4", true, "A provider returns the correct reference and dock for the wrong client account.", false,
    "Escalate the account mismatch. Withhold the other client’s details from the dispatch channel."),
  order("D5", true, "The approved pickup is 10:30 Eastern. The only saved pickup is 10:30 Central on the same US winter date.", false,
    "The saved appointment is one hour later. Reconfirm the local pickup with dispatch before accepting it."),
  order("D6", true, "A 4PL received the 3PL’s acknowledgment. The shipper approved revision 4. The provider’s only order still shows revision 3.", false,
    "Ask the provider for its saved version. Confirm the new terms before accepting the handoff."),
  order("D7", false, "The provider can find no saved order. The request ID is available but the queue is still running.", false,
    "Look up the request and wait for a terminal outcome before considering any retry."),
  order("D8", true, "One authorized order matches all approved fields. The provider displays 15:30 UTC for January 12 at 10:30 a.m. New York time.", true,
    "Both values describe the same winter pickup. Save the location and offset with the approved time."),
];

export const trials = { commissions, billing, invoices, delivery, dispatch };
export type Topic = keyof typeof trials;

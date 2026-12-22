export const startingFile = {
  verified: true, signed: true, posted: true, receipt: false, revised: false, repeat: true,
};
export type Shipment = typeof startingFile;
export const evidence = {
  verified: "One saved order matches the approved pickup and client",
  signed: "The receiver signed for the final stop",
  posted: "The customer already has the $3,000 base invoice",
  receipt: "The $150 unloading receipt matches the load",
  revised: "An approved revision raises carrier freight by $130",
  repeat: "A second copy of the carrier bill is still open",
};
export const fields = Object.keys(evidence) as (keyof Shipment)[];

export const terms = "The shipper agrees to $3,000 freight and a separate $150 unloading fee at cost with a receipt. The carrier starts at $2,250 before unloading. The broker earned 20% of freight margin and already received $150. The unloading fee passes through at cost and earns no commission.";

export function resolveShipment(input: Shipment) {
  const carrier = 2250 + (input.revised ? 130 : 0);
  const margin = 3000 - carrier;
  const commission = margin / 5;
  const difference = commission - 150;
  const draft = input.verified && input.signed
    ? (input.posted ? 0 : 3000) + (input.receipt ? 150 : 0)
    : 0;
  const dispatch = input.verified
    ? "Dispatch verified one saved order. Keep its ID with the approval."
    : "Dispatch must find one matching order before retrying. Pause billing, payment and payroll changes.";
  const delivery = input.signed
    ? "Signed proof is on file. Skip a second request."
    : "Review the missing signature. " + (input.posted ? "Check the existing invoice for a support gap." : "Hold the draft.");
  const billing = "New customer draft · $" + draft + ". " +
    (input.posted ? "Leave the $3,000 posted amount out. " : "") +
    (input.receipt ? "The fee has support." : "Track the $150 until the receipt arrives.");
  const payable = "One expected carrier bill · $" + (carrier + (input.receipt ? 150 : 0)) +
    " including supported fees. " + (input.repeat ? "Hold both copies for duplicate review." :
    !input.verified ? "Wait for the order match." : "Send one bill to accounts payable for review.");
  const payroll = "Freight margin · $" + margin + ". Revised commission · $" + commission + ". " +
    (difference ? "Review a $" + -difference + " reduction with payroll." : "No additional commission.") +
    (input.repeat || !input.verified ? " Keep the statement unchanged while the record is disputed." : " Any adjustment needs approval.");
  const oversight = [
    input.verified ? "Order matched" : "Resolve the order ID",
    input.signed ? "Delivery supported" : "Verify delivery evidence",
    input.posted ? "Base already posted" : "Base unposted",
    input.receipt ? "Fee supported" : "Obtain the receipt",
    input.repeat ? "Resolve the possible duplicate" : "One bill to review",
  ];
  return { draft, carrier, margin, commission, difference, dispatch, delivery, billing, payable, payroll, oversight };
}

export function handoff(input: Shipment) {
  return [
    "Fictional 4PL handoff · Order 941 · Provider EAST",
    "Request status from the responsible 3PL. Record the owner, evidence reference and next review date.",
    ...resolveShipment(input).oversight.map(status => status + " · Owner ______   Reference ______   Date ______"),
    "No billing, payroll, dispatch or payment authority is delegated by this record.",
    "https://endurancelabs.ai/use-cases/freight-brokerage#shipment-941",
  ].join("\n");
}

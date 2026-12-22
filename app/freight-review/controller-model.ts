import { BANDS, PRICE } from "../../components/margins/pricing-content.ts";
import { cents } from "../industry-resources/cost-model.ts";
import { usd } from "../industry-resources/volume.ts";

export type Entry = "billing" | "payroll";
export const workflowNames = { billing: "Shipper billing", payroll: "Broker commissions", carrier: "Carrier payables" };
export type Workflow = keyof typeof workflowNames;

export const reviewNotes = {
  billing: {
    owner: "Billing lead",
    sample: "One month of deliveries, cancellations, receipts, waivers, credits, drafts and settled invoices for one shipper.",
    test: "Check one closed week first. Include a paid fee, a waiver and a late receipt. Stop on a duplicate draft or a missing approval.",
    benefit: "Use new collections above the normal process, net of fulfillment and recovery costs. Exclude open invoices.",
  },
  payroll: {
    owner: "Payroll lead",
    sample: "One closed statement, two prior pay runs, the active roster, split agreements and dated corrections.",
    test: "Hold a shared code and repeat payment. Preserve both valid earners and the original statement. Stop on an unexplained pay difference.",
    benefit: "Use only verified reductions in outflows. Exclude corrected allocations and potential overpayments.",
  },
  carrier: {
    owner: "Accounts payable lead",
    sample: "A settled batch, signed rate revisions, credits, payment references and the original invoices.",
    test: "Replay an invoice with new punctuation and a legitimate revision. Stop if either creates a second payment.",
    benefit: "Use confirmed net credits or avoided duplicate payments verified by finance. Exclude disputed balances.",
  },
};

export const starts = {
  billing: { cost: "10000", benefit: "14000" },
  payroll: { cost: "60", benefit: "0" },
  carrier: { cost: "8000", benefit: "5000" },
  shared: "0", hours: "300", hourly: "40",
};
export type Assumptions = typeof starts;

export function assess(input: Assumptions, workflows: Workflow[]) {
  if (!workflows.length || new Set(workflows).size !== workflows.length) return { error: "Include each selected workflow once." };
  const shared = cents(input.shared);
  const hours = cents(input.hours);
  const hourly = cents(input.hourly);
  if (shared === null || hours === null || hourly === null || hours > 100000000 || hourly > 1000000) {
    return { error: "Enter nonnegative shared cost, hours up to 1,000,000 and hourly cost up to $10,000. Use at most two decimals." };
  }
  const lines: string[] = [];
  let fees = shared;
  let cash = 0;
  for (const key of workflows) {
    const fields = input[key];
    const label = workflowNames[key];
    let price = cents(fields.cost);
    if (key === "payroll") {
      const count = Number(fields.cost);
      if (!/^\d+$/.test(fields.cost) || count < PRICE.floor || count > 275) {
        return { error: "Use 25 to 275 weekly payees or request written pricing outside the published bands." };
      }
      const band = BANDS.find(b => count <= Number(b.range.split(" to ")[1]))!;
      const parseList = (value: string) => Number(value.replace(/[$,]/g, "")) * 100;
      price = parseList(band.annual) + parseList(PRICE.implementation);
      lines.push(count + " weekly payees · " + band.annual + " subscription plus " + PRICE.implementation + " implementation.");
    }
    const benefit = cents(fields.benefit);
    if (!price || benefit === null) return { error: "Check " + label + ". Use positive fees and nonnegative benefits in USD, with at most two decimals." };
    fees += price;
    cash += benefit;
    lines.push(label + " · Fees " + usd(price) + " · Cash benefit " + usd(benefit) + " · Net " + usd(benefit - price));
  }
  const capacity = Math.round(hours * hourly / 100);
  const net = cash - fees;
  const downside = Math.round(cash / 2) - fees;
  lines.push(
    "Shared costs charged once · " + usd(shared),
    "First-year cost before credits · " + usd(fees),
    "Cash impact after costs · " + usd(net),
    "With half the expected cash benefit · " + usd(downside),
    net < 0 ? "Additional cash needed to break even · " + usd(-net) : "Cash benefits cover modeled costs.",
    "Capacity only · " + hours / 100 + " hours at " + usd(hourly) + " per hour = " + usd(capacity) + ". Excluded from cash impact.",
  );
  return { lines, fees, cash, net, capacity, downside };
}

export const basis = "Planning example in USD for one brokerage over twelve months. Use separate written scopes. Include setup, usage, support and any added review expense once. Do not repeat benefits across workflows.";
export const creditTerms = "Neither the $9,500 implementation credit nor the separate $9,500 mispayment credit is applied. Check eligibility, timing and whether they can be combined in the written quote.";

export function controllerMemo(input: Assumptions, workflows: Workflow[], booking: string) {
  const plan = assess(input, workflows);
  if (!plan.lines) return;
  return [
    "Freight controller review · Endurance AI Labs", basis,
    "Reporting period ______   Sponsor ______   Decision date ______",
    "Use read-only copies in an approved workspace. Keep payments, messages and invoice posting disabled.",
    ...workflows.flatMap(key => {
      const detail = reviewNotes[key];
      return ["", workflowNames[key] + " · " + detail.owner, detail.sample, detail.test, detail.benefit,
        "Baseline and volume ______   Evidence ______   Exceptions ______   Owner sign-off ______"];
    }),
    "", ...plan.lines, ...(workflows.includes("payroll") ? [creditTerms] : []),
    "", "1. Operations and IT confirm the closed period, minimum access, retention and stop conditions.",
    "2. Run the same records through the current process and pilot. Log minutes, false holds, misses and corrections.",
    "3. Finance checks the cash evidence and independent written quote for each scope. Keep optional work separate.",
    "4. Procurement and legal confirm costs, data handling, approval rights, support and exit. Agree on dates before signature.",
    "Decision ______   Committed first-year fees ______   Optional scope ______   Authorized signer ______",
    "Review the starting workflow · https://endurancelabs.ai" + booking,
  ].join("\n");
}

export const meetings = {
  billing: {
    title: "Review a month of freight billing",
    report: "controller-report.csv",
    output: "List missing fees, waivers and existing drafts by owner. Track approval, invoice and payment separately.",
  },
  payroll: {
    title: "Review a closed pay run",
    report: "payroll-key.csv",
    output: "Reconcile the original statement to each proposed adjustment. List possible repeats and unresolved agent codes.",
  },
};

export function meetingAgenda(key: Entry, booking: string) {
  const meeting = meetings[key];
  const note = reviewNotes[key];
  return [
    "Endurance AI Labs · " + meeting.title, "Proposed agenda for one brokerage",
    "Controller ______   " + note.owner + " ______   Systems owner ______   Date ______",
    "", "Before the call", "Bring counts and exceptions. Use fictional examples in the discussion.",
    "Keep all financial records out of public forms. Agree on access, retention and deletion before sharing records.",
    "", "1. Define the closed period and current process", note.sample,
    "Baseline volume ______   Review minutes ______   Current exceptions ______",
    "", "2. Walk through the sample and agree on a test", note.test,
    "Fictional report · https://endurancelabs.ai/resources/freight-audit/" + meeting.report,
    "", "3. Agree on what the controller needs", meeting.output, note.benefit,
    "Confirm that the test is read-only. Identify who can release a payment or invoice.",
    "", "4. Decide whether to proceed", "Request a written scope, first-year price, exclusions and approval dates.",
    "Decision ______   Owner ______   Target date ______   Signer ______",
    "https://endurancelabs.ai" + booking,
  ].join("\n");
}

import type { Comparison, ComparisonPath } from "./types";
import { BANDS, PRICE } from "@/components/margins/pricing-content";

const marginCost = BANDS[0].monthly + " a month for 25 to 40 weekly payees, plus " +
  PRICE.implementation + " implementation. Check credit terms in the written quote.";

export const comparisons: Record<ComparisonPath, Comparison> = {
  "/compare/brain-os-vs-workflow-automation": {
    kind: "comparison",
    label: "brainOS vs. workflow automation",
    alternative: "Rules-based automation",
    headline: "When are fixed rules enough for freight billing?",
    answer: "Use a rules-based workflow when the fields are reliable and the next action is predictable. Consider brainOS when the person handling an exception needs to compare an invoice with changing customer instructions, emails and shipment records.",
    example: "Take ten delivered loads. Include one missing a signature, one with a receipt on a different shipment and one already billed in the ledger. Give each approach the same records. Count incorrect releases, missed invoices and minutes spent resolving each exception.",
    rows: [
      ["Trigger", "Run a saved query when a delivery status changes or on a schedule.", "Ask for the evidence behind a specific hold, or review a scheduled missing-paperwork digest."],
      ["Setup", "Define fields, branches, exceptions and who maintains each rule.", "Connect the records, supply written billing terms and test the review steps with billing staff."],
      ["Changes", "Update and retest the affected rule when customer terms change.", "Update the source instructions and retest the answer against known exceptions. Keep hard payment limits in code."],
      ["Cost", "Count software fees, execution volume and the time to maintain branches.", "Request a quote for usage, workflow apps, integrations and onboarding. Include staff review time."],
    ],
    decision: ["Can the team keep its existing automation?", "Yes. A reliable delivered-load filter can still produce the queue. Trial brainOS on the cases that need a person to find evidence across documents. Keep the existing process if it resolves those cases accurately at lower cost."],
    sources: [["Work a billing queue", "/guides/unbilled-loads"], ["See the scheduled jobs", "/brain-os/technical#jobs"], ["Review invoice differences", "/workflows/carrier-invoice-audit"]],
  },
  "/compare/brain-os-vs-in-house": {
    kind: "comparison",
    label: "brainOS vs. an internal build",
    alternative: "Build in-house",
    headline: "Should you build freight AI in-house?",
    answer: "An internal build makes sense when the brokerage has engineers who can own the connector, access controls, testing and support for the life of the workflow. Evaluate brainOS when you want an implementation partner and can define a first task with a clear approval step.",
    example: "Start with a dispatcher changing one pickup appointment. Ask both teams to show the current order, preview a changed time, reject an unauthorized request and recover from a failed save. Assign a person to investigate each failure.",
    rows: [
      ["Ownership", "Your team owns the code, release process, monitoring and incident response.", "Agree in writing on who owns the connector, support, changes and data exports."],
      ["Setup", "Map the TMS interface, identity provider and test environment. Build a replay set of past requests.", "Bring representative load sheets, roles and TMS access. Scope the connector and review flow with Endurance."],
      ["Control", "Choose the model and implement authorization, confirmation and audit records.", "Review the proposed tool permissions. Verify which actions rely on instructions and which the connector enforces."],
      ["Cost", "Count engineering time, infrastructure, model usage, maintenance and on-call coverage over twelve months.", "Add the custom subscription, apps, integration work, onboarding and internal oversight over the same period."],
    ],
    decision: ["What if the TMS lacks a usable interface?", "Start with questions that use approved documents. Test access to a representative order before promising a live update. A working knowledge search alone cannot prove that either approach can save a change."],
    sources: [["Examine the architecture", "/brain-os/technical"], ["Check McLeod write controls", "/integrations/mcleod"], ["Review one team’s order activity", "/brain-os/use-cases#order-counts"]],
  },
  "/compare/brain-os-vs-ai-assistants": {
    kind: "comparison",
    label: "brainOS vs. general AI assistants",
    alternative: "General AI assistant",
    headline: "When does dispatch need an AI agent?",
    answer: "An AI assistant can summarize a load sheet or draft a customer reply. Test a connected AI agent such as brainOS by Endurance AI Labs when dispatch needs to check a live order, review a change and save it in the transportation management system. Ask each vendor to show the saved order in your system.",
    example: "Ask both tools to explain a late load using a morning email and a newer stop update. Then ask for a customer reply with carrier pay omitted. Score whether the answer identifies the newer source and keeps restricted information out of the draft.",
    rows: [
      ["Sources", "Check which files, inboxes and live connectors your plan can access. Verify the time of the newest record.", "In the documented deployment, brainOS checks McLeod for transactional data and uses company instructions for context."],
      ["Setup", "Select approved sources, configure available connectors and test sharing settings.", "Map dispatch roles to tools, connect the TMS and test both direct and shared Teams conversations."],
      ["Actions", "Ask for a demonstration of preview, authorization and recovery in the configuration you would buy.", "The documented McLeod tool requires a confirmation call. Waiting for a human reply also depends on model instructions."],
      ["Recovery", "Interrupt a test save. Ask the operator to show whether the change reached the order.", "Check the order ID and audit log before retrying. Verify the approved change appears exactly once."],
      ["Cost", "Check existing seats, usage limits, connector fees and any custom development.", "Include usage, integrations, apps and onboarding. Compare cost per completed order after review and rework."],
    ],
    decision: ["What if the current assistant passes the test?", "Keep it for that job. A separate workflow is worth testing when the team still switches systems to verify a source, enforce a permission or complete an approved change. Repeat the test with a restricted user."],
    sources: [["Replay four saved-order checks", "/guides/mcleod-order-entry#replay"], ["Inspect the confirmation step", "/brain-os/technical#guard"], ["Follow a Teams request", "/integrations/microsoft-teams"], ["Compare Endurance subscriptions", "/pricing#compare"], ["Measure cost per verified task", "/tools/ai-agent-roi"]],
  },
  "/compare/margins-vs-spreadsheets": {
    kind: "comparison",
    label: "Margins vs. spreadsheets",
    alternative: "Spreadsheet",
    headline: "When should a brokerage move beyond spreadsheets?",
    answer: "Keep a commission workbook if the rules are simple and a second person can reproduce each payout. Margins is worth testing when brokers share loads, split rates change during the year or a corrected bill can appear in more than one weekly file.",
    example: "Take two closed weeks and copy one paid load into the second week. Then change its carrier cost by $130. Ask a second reviewer to identify the duplicate, isolate the correction and trace the original statement without asking its author.",
    rows: [
      ["Setup", "Document formulas, protect source cells and assign a backup reviewer.", "Connect the TMS, encode the compensation rules and reconcile closed weeks against prior statements."],
      ["Duplicates", "Match each load and earner against earlier files. Give changed amounts their own review queue.", "Exact repeats block the pay step. Changed financials go to review so payroll can distinguish corrections."],
      ["History", "Keep dated copies of the rules and lock the files used for each closed run.", "Effective dates preserve earlier rules. A proposed rule change shows its dollar impact for a second approval."],
      ["Cost", "Count existing licenses, weekly review time, backup coverage and rework.", marginCost],
    ],
    decision: ["Is there a minimum team size?", "Endurance suggests that a spreadsheet can still suit teams under about fifteen payees. The first published Margins price band starts at 25 weekly payees. Ask for a written quote outside the listed bands and compare the cost with the work a pilot actually uncovers."],
    sources: [["Download the commission audit template", "/guides/freight-commission-audit#worksheet"], ["Read the 20-run study", "/margins/proof#counting"], ["Try a corrected load", "/workflows/commission-reconciliation"]],
  },
  "/compare/margins-vs-tms": {
    kind: "comparison",
    label: "Margins vs. TMS reports",
    alternative: "Native TMS report",
    headline: "Freight broker commission software or a TMS report?",
    answer: "Use the existing TMS report if payroll can reproduce every split, review exceptions and retrieve a closed statement after a rule changes. Compare Margins when those steps depend on separate files or manual checks. Margins works alongside the TMS.",
    example: "Choose a load shared by two earners and change one split with a future effective date. Reopen the old week, then run the new week. Check both statements and verify the original payout is unchanged. Repeat with a duplicate row.",
    rows: [
      ["Setup", "Confirm which compensation rules and approval roles your installed edition supports.", "Connect the source records and map each compensation rule to the correct earners and effective dates."],
      ["Exceptions", "Test how your report distinguishes a rebill from a duplicate and where the reviewer records the decision.", "A repeated load with changed financials waits for review. An exact duplicate blocks the pay step."],
      ["Payment", "Trace the approved report through your current payroll export and reconciliation process.", "Margins calculates commissions and locks statements. The brokerage keeps its payment process."],
      ["Cost", "Check module fees, report customization and time spent reconciling exports.", marginCost],
    ],
    decision: ["How can payroll verify the difference?", "Run the same closed week through both systems. The Margins pilot is free and takes two to three days using your own loads. Compare the reasons behind different totals and ask the reviewer to find each source line."],
    sources: [["See how a parallel pilot works", "/margins#pilot"], ["Trace the audit lines", "/margins/proof#ledger"], ["Rebuild a statement from loads", "/guides/freight-commission-audit"]],
  },
};

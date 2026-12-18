// Lightweight inventory shared by metadata, sitemap generation and referral validation.
export const buyerPages = {
  "/workflows": {
    title: "Freight Brokerage Workflows and Demos | Endurance AI Labs",
    description: "Try five freight workflows with sample records. Review carrier invoices, calculate detention, collect proof of delivery, check rates and reconcile commissions.",
  },
  "/workflows/carrier-invoice-audit": {
    title: "AI Carrier Invoice Audit for Freight Brokers | Brain OS",
    description: "Compare a carrier invoice with a signed rate confirmation and a receipt. Try a $130 exception and see which charges a reviewer can support.",
    type: "article",
  },
  "/workflows/detention-recovery": {
    title: "Freight Detention Calculator and Claim Review | Brain OS",
    description: "Calculate detention from gate times, free minutes, an hourly rate and a contract cap. Test how a missing timestamp changes a freight claim.",
    type: "article",
  },
  "/workflows/proof-of-delivery": {
    title: "Proof of Delivery Collection for Freight Brokers | Brain OS",
    description: "Find delivered loads missing signed proof of delivery. Check a returned document against the shipment and decide who needs to follow up.",
    type: "article",
  },
  "/workflows/rate-confirmation": {
    title: "Freight Rate Confirmation Checks | Brain OS by Endurance",
    description: "Compare a signed carrier rate confirmation with a TMS record before dispatch. Test a revised rate and decide which document supports the change.",
    type: "article",
  },
  "/workflows/commission-reconciliation": {
    title: "Freight Broker Commission Reconciliation | Margins",
    description: "Reconcile a weekly broker statement to one load. Check the effective split, a prior payment and a revised carrier cost before approving a pay run.",
    type: "article",
  },
  "/integrations": {
    title: "Brain OS Integrations for Freight Brokerages | Endurance",
    description: "See which systems one freight deployment connected, what each connector could read or change and which connections appear only in sample screens.",
  },
  "/integrations/mcleod": {
    title: "McLeod TMS Integration for Freight Dispatch | Brain OS",
    description: "Trace a live McLeod lookup and a proposed order change from Teams. Check how the dispatcher reviews a draft and how the connector confirms it.",
    type: "article",
  },
  "/integrations/microsoft-teams": {
    title: "Microsoft Teams for Freight Dispatch | Brain OS",
    description: "Follow a shipment question from a Teams chat to a freight record. Compare private requests, shared replies and actions that need confirmation.",
    type: "article",
  },
  "/integrations/truckstop": {
    title: "Truckstop Load Board Integration | Brain OS by Endurance",
    description: "See how brokers post, update and remove Truckstop loads with individual accounts. Review an example where the assigned broker has no linked login.",
    type: "article",
  },
  "/integrations/highway": {
    title: "Highway Carrier Screening Integration | Brain OS",
    description: "See how a freight desk uses Highway to screen a carrier from an email address and build a call list without changing the carrier record.",
    type: "article",
  },
  "/integrations/microsoft-365": {
    title: "Microsoft 365 Mail for Freight Workflows | Brain OS",
    description: "Compare the Brain OS mailbox with a connected personal inbox. Follow an emailed load sheet into review and check whose mail the team can see.",
    type: "article",
  },
  "/compare": {
    title: "Compare Freight Automation and Commission Tools | Endurance",
    description: "Compare Brain OS with rules, internal builds and AI assistants. Evaluate Margins alongside spreadsheets and TMS commission reports using sample work.",
  },
  "/compare/brain-os-vs-workflow-automation": {
    title: "Brain OS vs. Rules-Based Workflow Automation | Endurance",
    description: "Choose between fixed rules and Brain OS for freight exceptions. Compare setup, invoice checks, approvals and the cost of changing a workflow.",
    type: "article",
  },
  "/compare/brain-os-vs-in-house": {
    title: "Build Freight AI In-House or Use Brain OS? | Endurance",
    description: "Compare a custom internal build with a Brain OS rollout. Identify ownership, integration work, ongoing support and costs for a dispatch pilot.",
    type: "article",
  },
  "/compare/brain-os-vs-ai-assistants": {
    title: "Brain OS vs. General AI Assistants for Freight | Endurance",
    description: "Test a general assistant and Brain OS on the same dispatch request. Check source records, role permissions, write access and ongoing costs.",
    type: "article",
  },
  "/compare/margins-vs-spreadsheets": {
    title: "Margins vs. Spreadsheets for Freight Commissions | Endurance",
    description: "Compare a broker commission workbook and Margins using a corrected load. Check pricing, approvals, duplicate handling and historical statements.",
    type: "article",
  },
  "/compare/margins-vs-tms": {
    title: "Margins vs. TMS Commission Reports | Endurance",
    description: "Evaluate native TMS commission reporting against Margins. Test split changes, blocked exceptions and statement history using a closed pay run.",
    type: "article",
  },
} as const;

export type BuyerPath = keyof typeof buyerPages;
export type Directory = "/workflows" | "/integrations" | "/compare";
export type Detail = Exclude<BuyerPath, Directory>;
export const buyerPaths = Object.keys(buyerPages) as BuyerPath[];

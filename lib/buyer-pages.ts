// Lightweight inventory shared by metadata, sitemap generation and referral validation.
export const buyerPages = {
  "/workflows": {
    title: "AI Workflows by Industry | Endurance AI Labs",
    description: "Try sample workflows by industry. Audit a freight invoice, trace a production shortage, review a change order or check a restaurant payout.",
  },
  "/workflows/carrier-invoice-audit": {
    title: "Carrier Invoice Audit and Freight Dispute Template | brainOS",
    description: "Audit a freight bill against the signed rate confirmation. Try a $130 unloading charge, check prior payments and download a carrier invoice dispute template.",
    type: "article",
  },
  "/workflows/detention-recovery": {
    title: "Freight Detention Calculator and Claim Review | brainOS",
    description: "Calculate detention from gate times, free minutes, an hourly rate and a contract cap. Test how a missing timestamp changes a freight claim.",
    type: "article",
  },
  "/workflows/proof-of-delivery": {
    title: "Proof of Delivery Collection for Freight Brokers | brainOS",
    description: "Automate the missing POD list, check signatures by stop and approve each carrier request. Try the report and download a missing POD email template.",
    type: "article",
  },
  "/workflows/rate-confirmation": {
    title: "Freight Rate Confirmation Checks | brainOS by Endurance",
    description: "Compare a signed carrier rate confirmation with a TMS record before dispatch. Test a revised rate and decide which document supports the change.",
    type: "article",
  },
  "/workflows/commission-reconciliation": {
    title: "Freight Broker Commission Calculator and Reconciliation",
    description: "Calculate two brokers’ shares of a freight load, subtract prior payments and check a rebill. Try the free calculator or reconcile a week in Excel.",
    type: "article",
  },
  "/integrations": {
    title: "brainOS Software Integrations by Industry | Endurance",
    description: "Explore proposed read-only integration tests, find API and MCP documentation for your software and see how one brokerage connected brainOS to its tools.",
  },
  "/integrations/mcleod": {
    title: "McLeod TMS Integration for Freight Dispatch | brainOS",
    description: "Trace a live McLeod lookup and a proposed order change from Teams. Check how the dispatcher reviews a draft and how the connector confirms it.",
    type: "article",
  },
  "/integrations/microsoft-teams": {
    title: "Microsoft Teams for Freight Dispatch | brainOS",
    description: "Follow a shipment question from a Teams chat to a freight record. Compare private requests, shared replies and actions that need confirmation.",
    type: "article",
  },
  "/integrations/truckstop": {
    title: "Truckstop Load Board Integration | brainOS by Endurance",
    description: "See how brokers post, update and remove Truckstop loads with individual accounts. Review an example where the assigned broker has no linked login.",
    type: "article",
  },
  "/integrations/highway": {
    title: "Highway Carrier Screening Integration | brainOS",
    description: "See how a freight desk uses Highway to screen a carrier from an email address and build a call list without changing the carrier record.",
    type: "article",
  },
  "/integrations/microsoft-365": {
    title: "Microsoft 365 Mail for Freight Workflows | brainOS",
    description: "Compare the brainOS mailbox with a connected personal inbox. Follow an emailed load sheet into review and check whose mail the team can see.",
    type: "article",
  },
  "/compare": {
    title: "Compare Software Options by Industry | Endurance AI Labs",
    description: "Compare brainOS with the tools you use today. Test a correction, estimate staff time and see what a pilot would have to save to cover its fees.",
  },
  "/compare/brain-os-vs-workflow-automation": {
    title: "brainOS vs. Rules-Based Workflow Automation | Endurance",
    description: "Choose between fixed rules and brainOS for freight exceptions. Compare setup, invoice checks, approvals and the cost of changing a workflow.",
    type: "article",
  },
  "/compare/brain-os-vs-in-house": {
    title: "Build Freight AI In-House or Use brainOS? | Endurance",
    description: "Compare a custom internal build with a brainOS rollout. Identify ownership, integration work, ongoing support and costs for a dispatch pilot.",
    type: "article",
  },
  "/compare/brain-os-vs-ai-assistants": {
    title: "AI Agents vs. AI Assistants for Freight Dispatch | brainOS",
    description: "Compare a chat assistant with a connected AI agent on one load. Test record freshness, approval steps, failed saves and cost per completed order.",
    type: "article",
  },
  "/compare/margins-vs-spreadsheets": {
    title: "Margins vs. Spreadsheets for Freight Commissions | Endurance",
    description: "Compare a broker commission workbook and Margins using a corrected load. Check pricing, approvals, duplicate handling and historical statements.",
    type: "article",
  },
  "/compare/margins-vs-tms": {
    title: "Freight Broker Commission Software vs. TMS Reports",
    description: "Compare Margins, Core Commissions, Revenova PayIQ, Strong Tower CheckPoint, Excel and TMS reports. Download the same closed payroll test for each.",
    type: "article",
  },
} as const;

export type BuyerPath = keyof typeof buyerPages;
export type Directory = "/workflows" | "/integrations" | "/compare";
export type Detail = Exclude<BuyerPath, Directory>;
export const buyerPaths = Object.keys(buyerPages) as BuyerPath[];

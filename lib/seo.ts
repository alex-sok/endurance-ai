import type { Metadata } from "next";
import { buyerPages } from "./buyer-pages.ts";
import { financePages } from "./finance-guides.ts";
import { founderNames } from "./founders.ts";
import { toolPages } from "./operations-tools.ts";
import { guideIndustries, industryPages } from "./industry-pages.ts";
import { walkthroughPages } from "./walkthroughs.ts";
import { releaseDates } from "./release-history.ts";
import { pilotPages } from "./pilots.ts";

export const SITE_URL = "https://endurancelabs.ai";
export const SITE_NAME = "Endurance AI Labs";

const port = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Endurance and a crane lifting an orange container at the port.",
};

const margins = {
  url: "/margins/opengraph-image",
  width: 1200,
  height: 630,
  alt: "One person knows the spreadsheet. Everyone is paid from it.",
};

type Page = {
  title: string;
  description: string;
  image?: typeof port;
  type?: "article" | "website";
};

// These are the public landing pages. The sitemap and each page's metadata
// use the same paths, independent of the deployment URL or tracking parameters.
export const publicPages = {
  "/": {
    title: "brainOS by Endurance | AI for the Way Your Business Runs",
    description: "Endurance connects AI to your systems and teaches it the rules your team works by. See how brainOS helps your team know what needs attention.",
  },
  "/use-cases": {
    title: "AI Workflow Examples by Industry | brainOS",
    description: `Try brainOS workflows across ${guideIndustries.length} industries. Check a freight receipt, a construction draw or a restaurant payout and see how a correction changes the result.`,
  },
  "/use-cases/freight-brokerage": {
    title: "Freight Broker, 3PL and 4PL Workflows | Endurance AI Labs",
    description: "Explore commission reconciliation, unbilled loads, carrier invoices, delivery proof and dispatch. Compare freight broker, 3PL and 4PL responsibilities.",
  },
  "/compatibility": {
    title: "AI Agent Integrations and Software Compatibility | brainOS",
    description: "Check how to connect AI agents to an existing ERP or TMS. See what brainOS could read or change in McLeod, Microsoft Teams and Truckstop at one brokerage.",
  },
  "/demos": {
    title: "Interactive brainOS Demos | Endurance AI Labs",
    description: "Try brainOS with sample freight, construction, real estate and dealership records. Trace a shipment or check job costs without creating an account.",
  },
  "/brain-os": {
    title: "AI Workflow Automation for Industrial Teams | brainOS",
    description: "Explore the brainOS console with sample records. Trace a shipment, verify a contract term and see how dispatchers review an order before it reaches McLeod.",
  },
  "/brain-os/technical": {
    title: "AI Agent Architecture, Integrations and Controls | brainOS",
    description: "Trace a Microsoft Teams request to a McLeod order. See how one brainOS deployment handled permissions, confirmation calls, audit logs and a pause on writes.",
    type: "article",
  },
  "/case-studies": {
    title: "Freight Brokerage Case Studies | Endurance AI Labs",
    description: "Compare a truckload plan with a planner’s count, trace 94 dispatch orders and see how one brokerage caught duplicate commissions across 20 weekly pay runs.",
  },
  "/case-studies/freight-load-planning": {
    title: "Open-Deck Load Planning from a Packing List | brainOS",
    description: "See how a freight brokerage uses brainOS to draft a trailer plan from a packing list. Compare 16 trucks with a planner’s 14 and check a sample load by piece.",
    type: "article",
  },
  "/guides": {
    title: "Freight Brokerage Guides | Endurance AI Labs",
    description: "Follow a load from order entry to billing and broker commissions. Download a freight billing checklist and commission audit worksheet with sample records.",
  },
  "/guides/unbilled-loads": {
    title: "Delivered but Unbilled Loads Checklist and Excel Template",
    description: "Match delivered loads to invoices, credits and drafts. Run a free unbilled loads report, find missed fees on billed loads and download the Excel checklist.",
    type: "article",
  },
  "/guides/mcleod-order-entry": {
    title: "McLeod Order Entry Automation from Microsoft Teams",
    description: "Follow a dispatcher from a Teams draft to a saved McLeod order. Download the checklist for duplicate orders, appointment changes and retries after a timeout.",
    type: "article",
  },
  "/guides/freight-commission-audit": {
    title: "Freight Broker Commission Spreadsheet and Excel Formulas",
    description: "Audit freight broker splits, adjustments and rebills. Use free Excel formulas and a Power Query example to compare payments against two agreements.",
    type: "article",
  },
  "/learn": {
    title: "Learn | Endurance AI Labs",
    description: "You already have AI. The question is where it sits.",
  },
  "/learn/what-is-ai": {
    title: "You already have AI. The question is where it sits. | Endurance AI Labs",
    description: "A chat window is one surface. It is not the work.",
    type: "article",
  },
  "/learn/what-happens-to-my-data": {
    title: "If you cannot show the source, you do not have AI. | Endurance AI Labs",
    description: "The model is not a warehouse. Friday still needs a trail.",
    type: "article",
  },
  "/learn/build-vs-buy": {
    title: "Buy the system that settles commissions, not a chat window · Freight brokers",
    description: "Freight brokers already have a calculator. ChatGPT is not commissions software.",
    type: "article",
  },
  "/learn/what-ai-can-and-cannot-do": {
    title: "ChatGPT can draft the email. It cannot move the money. | Endurance AI Labs",
    description: "Put AI on the week: splits, exceptions, payday. Not on model trivia.",
    type: "article",
  },
  "/learn/what-plugs-into-your-tms": {
    title: "Plug commissions into the TMS you already run. Do not replace it | Endurance AI Labs",
    description: "Headless means the intelligence sits behind the system the operator already lives in.",
    type: "article",
  },
  "/brain-os/use-cases": {
    title: "Freight Dispatch Automation Case Study | brainOS",
    description: "See how one brokerage uses brainOS in Teams. Check a McLeod order against a new pickup time, review dispatch records and find missing proof of delivery.",
    type: "article",
  },
  "/pricing": {
    title: "brainOS Pricing and AI Workflow Costs | Endurance AI Labs",
    description: "See how usage and integrations affect brainOS pricing. Compare product costs, scope a quote and download a 90-day implementation plan for one workflow.",
  },
  "/financial-ops": {
    title: "AI Invoice Matching and Reconciliation | Financial Ops",
    description: "Trace a deposit to its source, check a $200 difference across two locations and download a first-year scope for a read-only reconciliation pilot.",
    image: {
      url: "/assets/financial-ops.webp",
      width: 1920,
      height: 960,
      alt: "Financial Ops by Endurance AI Labs",
    },
  },
  "/crm": {
    title: "AI-Native CRM for Sales Follow-Ups | Endurance CRM",
    description: "See how Endurance CRM suggests deal updates from call notes and email, drafts follow-ups for review, and helps sales teams find deals that have gone quiet.",
    image: {
      url: "/assets/crm-hero.webp",
      width: 1920,
      height: 960,
      alt: "Endurance CRM shows the Up next queue and a suggested deal update from a call with Alder Works.",
    },
  },
  "/looking-glass": {
    title: "Looking Glass | Outer-Loop IDE for Coding Agents",
    description: "Track Codex and Claude Code across repositories in Looking Glass, an outer-loop IDE. Plan with Scout, spot unpushed commits, and review pull request checks.",
    image: {
      url: "/assets/looking-glass-hero.webp",
      width: 1920,
      height: 960,
      alt: "The Looking Glass shift brief shows coding agents across repositories and a local branch two commits ahead of pull request #184.",
    },
  },
  "/margins": {
    title: "Freight Broker Commission Software | Margins by Endurance",
    description: "Check freight broker splits, rebills and prior pay runs with Margins. Compare pricing and a 20-week study. Try a free two-to-three-day pilot.",
    image: margins,
  },
  "/margins/pricing": {
    title: "Freight Broker Commission Software Pricing | Margins",
    description: "Compare Margins pricing by weekly payee count. Review monthly and annual costs, implementation credits and the free pilot for freight brokerages.",
    image: margins,
  },
  "/margins/proof": {
    title: "Duplicate Freight Broker Commissions | Margins Case Study",
    description: "One brokerage stopped 20 duplicate loads across 24,299 priced loads. See how Margins checked prior commissions, valid splits and rebills over 20 pay runs.",
    type: "article",
    image: margins,
  },
  "/about": {
    title: "About Endurance AI Labs | Our Founders and the Story of brainOS",
    description: `Meet ${founderNames}, the founders of Endurance AI Labs. See how a prototype at a real estate firm shaped the way we build brainOS.`,
  },
  "/values": {
    title: "Our Values | Endurance AI Labs",
    description: "Be less dumb. Be of service. Get the job done. Read the three core values that guide our team at Endurance AI Labs.",
  },
  "/book": {
    title: "Book a 30-Minute brainOS Walkthrough | Endurance AI Labs",
    description: "Walk through a pay run, freight bill, dispatch order or pilot budget with Alex or Ramzy. In 30 minutes, agree on one test and who should check the result.",
  },
  ...buyerPages,
  ...industryPages,
  "/enterprise": {
    title: "Enterprise AI buying guide and RFP templates | Endurance",
    description: "Price an AI rollout across locations, score vendors and review a 90-day implementation plan. Download sample tests, first-year scopes and approval briefs.",
    type: "article",
  },
  "/research/workflow-costs": {
    title: "What changes the amount under review? | Endurance Research",
    description: "Reproduce 12 fictional invoice, WIP, warranty and design fee calculations. See how a single changed input affects each result. Download the four datasets.",
    type: "article",
  },
  "/research/freight-operations": {
    title: "Freight dispatch and commission benchmarks | Endurance",
    description: "Reproduce ten freight calculations from dispatch logs, usage and 20 commission runs. Download results from 29 separate tests with fictional records.",
    type: "article",
  },
  "/trust": {
    title: "AI Agent Governance, Audit Logs and Approvals | Endurance",
    description: "See which actions a brainOS operator can pause, how McLeod saves an order and where human review matters. Download the checklist for testing your AI pilot.",
  },
  "/tools": {
    title: "Free operations calculators and Excel worksheets | Endurance",
    description: `Estimate AI agent ROI or try ${guideIndustries.length} industry calculators for billing, invoices and payments. Download the Excel workbook with sample industry records.`,
  },
  "/tools/ai-agent-roi": {
    title: "Free AI Agent ROI Calculator | Cost per Verified Task | Endurance",
    description: "Model AI cost per verified task, missed errors and first-year ROI across locations. Compare a downside case and download a business case for your CFO.",
  },
  ...financePages,
  "/products": {
    title: "Compare Products and Pricing | Endurance AI Labs",
    description: "Compare brainOS, Financial Ops, Margins, Endurance CRM and Looking Glass by task, approval process and pricing. Try an example for your team.",
  },
  ...toolPages,
  ...walkthroughPages,
  "/pilots": {
    title: `${guideIndustries.length} AI Workflow Pilot Kits by Industry | brainOS`,
    description: "Run an AI workflow pilot with fictional records, an answer key and a checklist. Test how your team handles missing data and corrections before connecting systems.",
  },
  ...pilotPages,
} satisfies Record<string, Page>;

export function shareImage(path: keyof typeof publicPages) {
  const page: Page = publicPages[path];
  return page.image ?? port;
}

export function pageMetadata(path: keyof typeof publicPages): Metadata {
  const { title, description, type = "website" }: Page = publicPages[path];
  const image = shareImage(path);
  const url = SITE_URL + path;
  const images = [{ ...image, url: SITE_URL + image.url }];
  const dates = type === "article" ? releaseDates(path) : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type, siteName: SITE_NAME, locale: "en_US", images,
      ...(dates && { publishedTime: dates.published, modifiedTime: dates.modified }) },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

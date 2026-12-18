import type { Metadata } from "next";
import { buyerPages } from "./buyer-pages.ts";
import { financePages } from "./finance-guides.ts";
import { toolPages } from "./operations-tools.ts";
import { industryPages } from "./industry-pages.ts";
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
    title: "Brain OS by Endurance | AI Workflow Automation",
    description: "Brain OS connects the tools your operations team already uses. Find answers in company records, check invoices and prepare orders for review.",
  },
  "/use-cases": {
    title: "AI Workflow Examples by Industry | Brain OS",
    description: "Try Brain OS workflows for twelve industries, from freight billing to construction job costing. Review integration plans and compare ways to handle the work.",
  },
  "/use-cases/freight-brokerage": {
    title: "AI for Freight Brokers | Dispatch and Billing with Brain OS",
    description: "Use Brain OS with your TMS to draft orders, find unbilled loads and match delivery paperwork. Try a freight billing example and see one brokerage’s results.",
  },
  "/compatibility": {
    title: "Brain OS Software Compatibility and Integration Directory",
    description: "Check the permissions used at a freight brokerage, distinguish demo software from documented connections and find a read-only pilot for your industry.",
  },
  "/demos": {
    title: "Interactive Brain OS Demos | Endurance AI Labs",
    description: "Try Brain OS with sample freight, construction, real estate and dealership records. Trace a shipment or check job costs without creating an account.",
  },
  "/brain-os": {
    title: "Brain OS Industry Console | Endurance AI Labs",
    description: "Switch between industries in the Brain OS console. Explore sample orders, invoices and operating reports to see what each team can review.",
  },
  "/brain-os/technical": {
    title: "Brain OS Architecture, Integrations and Access Controls",
    description: "Follow a request from Microsoft Teams to a freight system of record. See how Brain OS uses company knowledge, checks access and previews changes.",
    type: "article",
  },
  "/case-studies": {
    title: "Freight Brokerage Case Studies | Endurance AI Labs",
    description: "See how dispatchers created orders with Brain OS and how a brokerage used Margins to trace commissions across 20 weekly pay runs.",
  },
  "/guides": {
    title: "Freight Brokerage Guides | Endurance AI Labs",
    description: "Follow a load from order entry to billing and broker commissions. Download a freight billing checklist and commission audit worksheet with sample records.",
  },
  "/guides/unbilled-loads": {
    title: "Delivered but Unbilled Loads Checklist and Excel Template",
    description: "Find delivered loads missing a bill date. Use a free Excel checklist with four sample loads to check invoices, signed delivery records and lumper receipts.",
    type: "article",
  },
  "/guides/mcleod-order-entry": {
    title: "McLeod Order Entry from Microsoft Teams with Brain OS",
    description: "Follow one brokerage’s dispatch process from a load sheet in Microsoft Teams to a saved McLeod order. Check appointment changes, permissions and approvals.",
    type: "article",
  },
  "/guides/freight-commission-audit": {
    title: "Freight Broker Commission Audit Template for Excel",
    description: "Download a free Excel worksheet to audit broker splits, adjustments and rebills. Check a shared load against two pay agreements and spot duplicate payments.",
    type: "article",
  },
  "/brain-os/use-cases": {
    title: "Freight Dispatch Automation Case Study | Brain OS",
    description: "Follow one brokerage through a week of load planning, order entry and billing. See what dispatchers approved and estimate time savings for your team.",
    type: "article",
  },
  "/pricing": {
    title: "Brain OS Pricing and Plans | Endurance AI Labs",
    description: "Compare Brain OS quotes with Brain knowledge base and Margins commission pricing. See how team size, weekly payees and integrations affect cost.",
  },
  "/brain": {
    title: "Brain | AI Knowledge Base with Source Citations",
    description: "Ask questions across company documents, messages, meetings and code. Brain links answers to the original records so your team can check the details.",
  },
  "/brain/pricing": {
    title: "Brain Knowledge Base Pricing | Endurance AI Labs",
    description: "Compare monthly and annual Brain pricing by team size. See what’s included in your company knowledge base and how access affects your quote.",
  },
  "/financial-ops": {
    title: "AI Invoice Matching and Reconciliation | Financial Ops",
    description: "See how Brain OS matches invoices, checks deposits against the ledger and prepares payment reminders for your finance team.",
    image: {
      url: "/assets/financial-ops.webp",
      width: 1920,
      height: 960,
      alt: "Financial Ops by Endurance AI Labs",
    },
  },
  "/margins": {
    title: "Freight Broker Commission Software | Margins by Endurance",
    description: "Calculate broker splits from your TMS, flag duplicate loads before payday and trace each commission statement back to the loads behind it.",
    image: margins,
  },
  "/margins/pricing": {
    title: "Freight Commission Software Pricing | Margins",
    description: "Compare Margins pricing by weekly payee count. Review monthly and annual costs, implementation credits and the free pilot for freight brokerages.",
    image: margins,
  },
  "/margins/proof": {
    title: "Freight Commission Case Study | 20 Pay Runs with Margins",
    description: "See how one brokerage applied pay rules across 24,299 loads. Follow exceptions, approvals and commission statements through 20 weekly pay runs.",
    type: "article",
    image: margins,
  },
  "/about": {
    title: "About Endurance AI Labs | The Team Behind Brain OS",
    description: "Meet the San Francisco research and engineering team behind Brain OS. Learn how Endurance works with operators to connect their systems and automate tasks.",
  },
  "/values": {
    title: "Our Values | Endurance AI Labs",
    description: "How the Endurance team learns from operators, supports the people who use Brain OS and follows a workflow from the first conversation into daily use.",
  },
  "/book": {
    title: "Book a 30-Minute Brain OS Demo | Endurance AI Labs",
    description: "Book a live Brain OS demo with an Endurance co-founder. Walk through one task, the tools you use and which steps your team needs to approve.",
  },
  ...buyerPages,
  ...industryPages,
  "/research/freight-operations": {
    title: "Freight dispatch and commission benchmarks | Endurance",
    description: "Reproduce ten freight calculations from dispatch logs, weekly usage and 20 commission runs. Check source records, periods and limits. Download the data.",
    type: "article",
  },
  "/trust": {
    title: "Buyer trust center | Brain OS and Margins | Endurance",
    description: "Review Endurance access controls, approvals, data handling questions and implementation evidence. Prepare a pilot and download a buyer checklist.",
  },
  "/tools": {
    title: "Free operations calculators and Excel worksheets | Endurance",
    description: "Try 12 industry calculators for billing, payments, fees and coverage. Review the math in your browser or download the Excel workbook with sample records.",
  },
  ...financePages,
  "/products": {
    title: "Brain, Brain OS, Financial Ops and Margins | Endurance",
    description: "Compare Endurance products by task, source records, approval steps and pricing. See what to include when requesting a quote or planning a pilot.",
  },
  ...toolPages,
  ...walkthroughPages,
  "/pilots": {
    title: "12 industry pilot kits | Brain OS",
    description: "Try a read-only workflow with fictional records, a separate answer key and an implementation checklist. Download a free pilot kit for your industry.",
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

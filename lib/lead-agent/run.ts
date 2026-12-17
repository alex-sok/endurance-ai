import { emptyPage, fetchPublicPage } from "./enrich.ts";
import { evaluateLead, PUBLIC_BOOKING_URL } from "./evaluate.ts";
import { buildSlackPayload, leadAgentEnabled, postSlackPayload, slackDestination, type LeadEnv } from "./slack.ts";
import type { Evaluation, IndustryId, LeadInput, PageFacts, RevenueBandId, SlackPayload } from "./types.ts";

const PERSONAL_OR_FREE = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "gmx.com",
  "mail.com",
]);

export type RunResult = {
  status: "skipped" | "posted" | "error";
  reason?: string;
  evaluation?: Evaluation;
  payload?: SlackPayload;
};

function customerDomains(env: LeadEnv): string[] {
  return (env.LEAD_AGENT_KNOWN_CUSTOMER_DOMAINS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function researchUrl(lead: LeadInput): string | null {
  if (lead.website) return lead.website;
  const domain = lead.email.split("@")[1]?.trim().toLowerCase() ?? "";
  if (!domain || PERSONAL_OR_FREE.has(domain) || domain.endsWith(".edu")) return null;
  return `https://${domain}`;
}

export async function runLeadAgent(
  lead: LeadInput,
  options: {
    env?: LeadEnv;
    fetchImpl?: typeof fetch;
    bookingUrl?: string;
    /** Test hook. When set, the real fetch and DNS check are not used. */
    loadPage?: (url: string) => Promise<PageFacts>;
  } = {},
): Promise<RunResult> {
  const env = options.env ?? process.env;
  if (!leadAgentEnabled(env)) {
    return { status: "skipped", reason: "LEAD_AGENT_ENABLED is off" };
  }
  const destination = slackDestination(env);
  if (!destination) {
    return {
      status: "skipped",
      reason: "No Ramzy Slack destination. Set LEAD_AGENT_SLACK_WEBHOOK_URL, or SLACK_BOT_TOKEN plus LEAD_AGENT_SLACK_CHANNEL.",
    };
  }

  const withCustomers: LeadInput = {
    ...lead,
    knownCustomerDomains: lead.knownCustomerDomains.length ? lead.knownCustomerDomains : customerDomains(env),
  };

  let page = emptyPage();
  const url = researchUrl(withCustomers);
  if (url) {
    try {
      page = options.loadPage
        ? await options.loadPage(url)
        : await fetchPublicPage(url, options.fetchImpl ?? fetch);
    } catch (err) {
      page = emptyPage(err instanceof Error ? err.message : "fetch failed");
    }
  }

  const evaluation = evaluateLead(withCustomers, page, options.bookingUrl ?? PUBLIC_BOOKING_URL);
  const payload = buildSlackPayload(withCustomers, evaluation);
  try {
    await postSlackPayload(payload, destination, options.fetchImpl ?? fetch);
  } catch (err) {
    return {
      status: "error",
      reason: err instanceof Error ? err.message : "slack post failed",
      evaluation,
      payload,
    };
  }
  return { status: "posted", evaluation, payload };
}

export const INDUSTRY_IDS: IndustryId[] = [
  "auto-dealerships",
  "logistics-carrier",
  "logistics-broker",
  "construction",
  "manufacturing",
  "real-estate",
  "energy",
  "facilities",
  "architecture",
  "golf",
  "other",
  "unknown",
];

export const REVENUE_IDS: RevenueBandId[] = ["under-10", "10-50", "50-150", "150-300", "over-300", "unknown"];

export function asIndustry(value: string): IndustryId {
  return INDUSTRY_IDS.includes(value as IndustryId) ? (value as IndustryId) : "unknown";
}

export function asRevenue(value: string): RevenueBandId {
  return REVENUE_IDS.includes(value as RevenueBandId) ? (value as RevenueBandId) : "unknown";
}

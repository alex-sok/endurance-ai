// Types for the Strategy Call lead agent. Scoring stays in code.
// Nothing in this module sends email.

export type IndustryId =
  | "auto-dealerships"
  | "logistics-carrier"
  | "logistics-broker"
  | "construction"
  | "manufacturing"
  | "real-estate"
  | "energy"
  | "facilities"
  | "architecture"
  | "golf"
  | "other"
  | "unknown";

export type RevenueBandId =
  | "under-10"
  | "10-50"
  | "50-150"
  | "150-300"
  | "over-300"
  | "unknown";

export type Tier = "A" | "B" | "C" | "disqualify";

export type LeadInput = {
  name: string;
  email: string;
  company: string;
  website: string;
  role: string;
  industry: IndustryId;
  revenueBand: RevenueBandId;
  work: string;
  /** Email domains or website hosts already customers. Empty means not checked. */
  knownCustomerDomains: string[];
};

export type PageFacts = {
  fetched: boolean;
  url: string | null;
  title: string | null;
  description: string | null;
  excerpt: string;
  error: string | null;
};

export type FiredRule = {
  id: string;
  points: number;
  detail: string;
};

export type ReasonNotToSend = {
  id: string;
  detail: string;
};

export type Evaluation = {
  score: number;
  tier: Tier;
  rules: FiredRule[];
  reasonsNotToSend: ReasonNotToSend[];
  who: string;
  revenue: string;
  industry: string;
  systems: string;
  pains: string;
  workflows: string[];
  apps: string;
  questions: string[];
  unknowns: string[];
  email: { subject: string; body: string };
};

export type SlackPayload = {
  text: string;
  blocks: Record<string, unknown>[];
};

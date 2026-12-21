import type { Section, Topic } from "@/lib/industry-pages";

export type Guide = {
  review?: Partial<Record<Section, { question: string; answer: string }>>;
  access: [scenario: string, failure: string, response: string];
  mapping: [source: string, related: string, expected: string];
  costCheck: string;
  manual: string;
  // Fictional inputs for comparing staff time, never a product quote or measured result.
  workload: [monthlyCount: number, unit: string, currentMinutes: number, pilotMinutes: number];
  app: string;
  finding: string;
  answer: string;
  limit?: string;
  example?: string;
  change: string;
  revised: string;
  keys: string;
  matchRule: string;
  recommendation: string;
  related: { slug: Topic["slug"]; reason: string };
  test: string;
  reviewer: string;
  sufficient: string;
  pilotWhen: string;
  trial: string;
};

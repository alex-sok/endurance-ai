import type { Detail } from "@/lib/buyer-pages";
import type { publicPages } from "@/lib/seo";

export type WorkflowPath = Extract<Detail, `/workflows/${string}`>;
export type IntegrationPath = Extract<Detail, `/integrations/${string}`>;
export type ComparisonPath = Extract<Detail, `/compare/${string}`>;
type Page = keyof typeof publicPages;
type Note = [title: string, copy: string];
type Source = [label: string, href: Page | `${Page}#${string}`];

type Resource = {
  label: string;
  headline: string;
  answer: string;
  decision: Note;
  sources: [Source, Source, ...Source[]];
};

export type Workflow = Resource & {
  kind: "workflow";
  record: string;
  example: string;
  steps: Note[];
};

export type Integration = Resource & {
  kind: "integration";
  access: string;
  system: string;
  example: string;
  steps: Note[];
};

export type Comparison = Resource & {
  kind: "comparison";
  alternative: string;
  example: string;
  rows: [topic: string, other: string, product: string][];
};

export type Entry = Workflow | Integration | Comparison;

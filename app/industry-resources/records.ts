import { apps } from "@/public/assets/catalog.js";
import type { Topic } from "@/lib/industry-pages";
import type { Guide } from "./content/types";
import { guides as construction } from "./content/construction";
import { guides as manufacturing } from "./content/manufacturing";
import { guides as realEstate } from "./content/real-estate";
import { guides as autoDealerships } from "./content/auto-dealerships";
import { guides as architectureFirms } from "./content/architecture-firms";
import { guides as energy } from "./content/energy";
import { guides as facilities } from "./content/facilities";
import { guides as golfCourses } from "./content/golf-courses";
import { guides as wealthManagement } from "./content/wealth-management";
import { guides as hospitality } from "./content/hospitality";
import { guides as legalServices } from "./content/legal-services";

const guides: Record<Topic["slug"], Guide> = {
  ...construction,
  ...manufacturing,
  ...realEstate,
  ...autoDealerships,
  ...architectureFirms,
  ...energy,
  ...facilities,
  ...golfCourses,
  ...wealthManagement,
  ...hospitality,
  ...legalServices,
};

type Demo = { id: string; name: string; systems: string; example: string; steps: string[] };
const catalog = new Map((apps as Demo[]).map(app => [app.id, app]));

export function recordFor(topic: Topic) {
  const guide = guides[topic.slug];
  const demo = catalog.get(guide.app);
  if (!demo?.steps.length || !demo.systems || !demo.example) {
    throw new Error("Missing App Store example for " + guide.app);
  }
  return { ...guide, demo, example: guide.example ?? demo.example };
}

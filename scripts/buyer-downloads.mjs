// Run after editing the pilot plans, quote briefs or sensitivity studies.
// Generates only public, static material. No browser state or real quotes.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { allPlans } from "../app/pilots/plan.ts";
import { scopeText } from "../app/pilots/buying.ts";
import { studies, studyCsv, studyFile } from "../app/research/workflow-costs/experiments.ts";

function write(path, content) {
  const target = fileURLToPath(new URL("../public" + path, import.meta.url));
  mkdirSync(dirname(target), {recursive: true});
  writeFileSync(target, content, "utf8");
}
for (const plan of allPlans()) {
  write("/resources/quote-briefs/" + plan.slug + "-quote-brief.txt",
    scopeText(plan.slug, plan.title, plan.owner, plan.inputs));
}
for (const study of studies) write(studyFile(study.tool), studyCsv(study));

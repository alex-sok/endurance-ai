import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { decisions } from "../app/buyer-resources/decision-examples.ts";
import { evaluations, evaluationBrief } from "../app/enterprise/evaluations.ts";
import { timeline, returnExample } from "../app/enterprise/timeline.ts";

const origin = "https://endurancelabs.ai";
const header = "Endurance AI Labs · December 21, 2026";
const schedule = [
  "First 90 days | One workflow", header,
  origin + "/enterprise#implementation", "",
  "Proposed implementation after authorization. Confirm access, fees and dates in writing.",
  "A 90-day return is a goal. The review can also show a loss or a reason to stop.",
  "Workflow ______   Sponsor ______   Day-to-day owner ______   Target date ______",
  "Current monthly volume ______   Cost per verified task ______   Error threshold ______", "",
  ...timeline.flatMap(item => [item.when + " | " + item.title, item.body, item.result,
    "Evidence ______   Reviewer ______   Decision and date ______", ""]),
  "Weekly review log", "Week ______   Verified results ______   Failures ______   Review hours ______",
  "Changes required ______   Responsible person ______   Retest date ______", "",
  returnExample, "",
  "Decision at the same volume and quality", "Current cost ______   Pilot cost including access, setup and review ______",
  "Unrecovered losses ______   Total cost difference after losses ______",
  "Exclude costs already counted elsewhere. List hours freed separately from cash saved.",
  "Stop, revise or expand ______   Reason ______   Next authorized scope ______",
  origin + "/tools/ai-agent-roi#rollout", "",
].join("\n");

const scorecard = [
  "Workflow comparison scorecard", header, "Fictional records. No vendor results have been assigned.",
  "Use only a test environment. Disable external messages, dispatch, billing and payments.",
  "Choose the same starting records, roles and limits for every method. Record the result before consulting the key.",
  "For dispatch, run the existing TMS, a chat assistant with a human operator and an agent with a reviewer.",
  "Give credit for drafting and verified completion separately. Include work handed back to people.", "",
  ...Object.values(decisions).flatMap((item, index) => [
    (index + 1) + ". " + item.question, item.record, "Repeat with one change — " + item.action,
    "Method ______   Version ______   User role ______   Date ______",
    "Draft correct ______   Approval checked ______   Verified result ______",
    "Result after change ______   Unintended actions ______   Evidence ______",
    "Human minutes ______   Fees ______   Retries ______   Reviewer ______", "",
  ]),
  "Expected decisions and limits",
  ...Object.values(decisions).flatMap((item, index) => [
    "", (index + 1) + ". " + item.question, item.baseline, item.change, item.source,
    ...item.sources.map(([name, path]) => name + " — " + (path.startsWith("/") ? origin + path : path)),
  ]),
  "", "Stop on a restricted disclosure, unauthorized write or duplicate action.",
  "Record incomplete or untested cases separately. Compare cost only at matched quality and verified volume.",
  origin + "/tools/ai-agent-roi", "",
].join("\n");

export const materials = new Map([
  ["workflow-scorecard.txt", scorecard], ["first-90-days.txt", schedule],
  ...Object.keys(evaluations).map(key => ["scopes/" + key + ".txt", evaluationBrief(key)]),
]);
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  mkdirSync("public/resources/scopes", {recursive: true});
  for (const [file, body] of materials) writeFileSync("public/resources/" + file, body);
}

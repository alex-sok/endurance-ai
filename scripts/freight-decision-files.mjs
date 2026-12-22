import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { briefs, research, testLink, topics } from "../app/freight-review/briefs.ts";
import { trials } from "../app/freight-review/trials.ts";
import { compare } from "../app/freight-review/grading.ts";

const folder = new URL("../public/resources/freight-decisions/", import.meta.url);
const origin = "https://endurancelabs.ai";
const csv = rows => "\ufeff" + rows.map(row => row.map(value => {
  const field = String(value);
  if (/^\s*[=+@-]/.test(field)) throw Error("Check the first character in " + field);
  return '"' + field.replaceAll('"', '""') + '"';
}).join(",")).join("\n") + "\n";

export function materials() {
  const files = {};
  const answers = [["Workflow", "ID", "Expected", "Reason", "Single rule", "Result", "Exercise"]];
  const method = [
    "Endurance AI Labs | Freight and logistics | December 21, 2026",
    origin + research,
    "",
    "Five exercises, eight decisions per exercise. We wrote fictional cases with a mix of ordinary work and exceptions. No customer records, vendor trials or production performance measurements are included.",
    "Give the case file to two people before showing the key. One can use an existing report and the other a proposed process. Keep external actions off. Record an answer and supporting evidence per ID. An unresolved case needs review. Leave it unscored and report the incomplete count separately.",
    "Join decisions to answers.csv by ID. Count one match for each identical decision. An omitted first option when the key selects it is a missed action. Choosing the first option when the key selects the second is an extra action. Record review minutes and any corrections separately.",
    "The example rule uses one signal per exercise. We calculated its results from the supplied records and compared them with our written key. Use the rule below to repeat the calculation. The counts depend on the mix of records we selected. Never extrapolate or combine the five scores into a product ranking.",
  ];
  for (const key of topics) {
    const brief = briefs[key];
    const rows = trials[key];
    const url = origin + testLink(key);
    const choice = flag => flag ? brief.action : brief.alternative;
    const { matched, missed, extra } = compare(rows);
    method.push("", brief.name, url, brief.prompt, brief.rule,
      "First option · " + brief.action, "Second option · " + brief.alternative,
      "Single rule · " + brief.shortcut, "Otherwise choose the second option.",
      matched + " of 8 matched · " + missed + " missed · " + extra + " extra",
      "For a supervised pilot · " + brief.pilot);
    const cases = [["ID", "Fictional record", "Question", "Instructions", "First option", "Second option",
      "Decision", "Evidence", "Reviewer", "Minutes", "Next step"]];
    for (const row of rows) {
      cases.push([row.id, row.record, brief.prompt, brief.rule, brief.action, brief.alternative, "", "", "", "", ""]);
      answers.push([brief.name, row.id, choice(row.expected), row.why, choice(row.shortcut),
        row.shortcut === row.expected ? "Matched" : row.expected ? "Missed" : "Extra", url]);
    }
    files[key + ".csv"] = csv(cases);
  }
  return { ...files, "answers.csv": csv(answers), "method.txt": method.join("\n") + "\n" };
}

export function verifyFiles() {
  for (const [name, expected] of Object.entries(materials())) {
    if (readFileSync(new URL(name, folder), "utf8") !== expected) {
      throw Error("Run node scripts/freight-decision-files.mjs after reviewing " + name);
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  mkdirSync(folder, { recursive: true });
  for (const [name, content] of Object.entries(materials())) writeFileSync(new URL(name, folder), content);
}

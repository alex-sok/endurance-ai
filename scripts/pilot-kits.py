"""Write or verify deterministic ZIPs. No customer records or external requests."""
import argparse
import csv
import io
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
folder = root / "public/resources/pilots"


def csv_file(rows):
    output = io.StringIO(newline="")
    csv.writer(output).writerows(rows)
    return output.getvalue().encode("utf-8-sig")


def package(plan):
    records = [["Record ID", *plan["fields"]]]
    answers = [["Record ID", "Expected result", "Review action"]]
    for row in plan["cases"]:
        records.append([row["id"], *row["values"]])
        answers.append([row["id"], row["decision"], row["action"]])
    notes = [plan["title"] + " · Endurance AI Labs", "Fictional exercise · Read only",
             plan["goal"], "Review owner · " + plan["owner"], "Records to request · " + plan["inputs"],
             "Use 01-records.csv first. Percentages use whole percent units (62.5 means 62.5%). A blank means missing.",
             plan["method"], "Compare each decision with 02-answer-key.csv. Work only in your approved test environment.",
             "Reviewer ____________    Cutoff ____________    Run ____________"]
    for title, text in plan["checks"]:
        notes.extend(["[ ] " + title + "\n" + text, "Evidence and result ______________________________________________"])
    notes.extend([plan["rule"], "Decision ____________    Owner ____________    Retest ____________"])
    buf = io.BytesIO()
    with ZipFile(buf, "w") as archive:
        for name, data in (("01-records.csv", csv_file(records)), ("02-answer-key.csv", csv_file(answers)),
                           ("03-checklist.txt", "\n\n".join(notes).encode("utf-8"))):
            # Fixed metadata and stored entries make tiny archives reproducible across platforms.
            entry = ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)
    return buf.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Rebuild the tracked kits")
    args = parser.parse_args()
    plans = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {allPlans} from './app/pilots/plan.ts'; console.log(JSON.stringify(allPlans()))",
    ], cwd=root))
    if args.write:
        folder.mkdir(parents=True, exist_ok=True)
    for plan in plans:
        output = folder / (plan["slug"] + ".zip")
        payload = package(plan)
        if args.write:
            output.write_bytes(payload)
        assert output.read_bytes() == payload, f"Regenerate {output.name} with --write"
    assert len(plans) == len(list(folder.glob("*.zip"))) == 12
    print("Verified all 12 pilot kits against their on-page records, answers and checklists.")

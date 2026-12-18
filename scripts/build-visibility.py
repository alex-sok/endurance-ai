"""Generate a private offline report from aggregate data. Never write it into the website."""
import argparse
import csv
import json
from pathlib import Path

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--requests", nargs="+", required=True, type=Path, help="ai-search-report.mjs JSON snapshots")
parser.add_argument("--reports", required=True, type=Path, help="Search Console and Bing status snapshot")
parser.add_argument("--daily", type=Path, help="Optional daily Google referrals CSV for first snapshot")
parser.add_argument("--answers", type=Path, required=True, help="Offline answer-challenges.py result")
parser.add_argument("--before", type=Path, help="Optional earlier result with identical questions")
parser.add_argument("--variations", type=Path, help="Optional separate answer run for alternate phrasings")
parser.add_argument("--variations-before", type=Path)
parser.add_argument("--discovery", type=Path, help="Private 36-question industry run")
parser.add_argument("--discovery-before", type=Path)
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
target = args.output.resolve()
if target.suffix != ".html" or here.parent in target.parents:
    parser.error("Choose an .html output outside the website checkout")


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


snapshots = [read(path) for path in args.requests]
reviews = read(args.answers)
previous = read(args.before) if args.before else []
bank = read(here.parent / "docs/answer-challenges.json")
for answers in [reviews, *([previous] if previous else [])]:
    if len(bank) != len(answers) or any(r["question"] != q["question"] or r["key"] != q["key"]
                                       for r, q in zip(answers, bank)):
        parser.error("Mismatched answer runs")
variations = read(args.variations) if args.variations else []
prior_variations = read(args.variations_before) if args.variations_before else []
for run in (variations, prior_variations):
    if run:
        cases = read(here.parent / "docs/answer-variations.json")
        if len(run) != len(cases) or any(r["question"] != q["question"] or r["key"] != q["key"]
                                        for r, q in zip(run, cases)):
            parser.error("Mismatched alternate questions")
        for row in run:
            row["scope"] = next(q["scope"] for q in bank if (q["key"], q["path"]) == (row["key"], row["path"]))
discovery = read(args.discovery) if args.discovery else []
prior_discovery = read(args.discovery_before) if args.discovery_before else []
for run in (discovery, prior_discovery):
    if run:
        if len(run) != 36 or len(discovery) != 36 or any(
                any(row[k] != expected[k] for k in ("question", "key", "industry", "group", "path"))
                or row["top3"][0] != row["top"] or row["position"] < 1
                for row, expected in zip(run, discovery)):
            parser.error("Mismatched discovery results")
if args.daily:
    with args.daily.open(encoding="utf-8-sig", newline="") as stream:
        snapshots[0]["daily"] = [[r["date_pacific"], int(r["google_referred_html_requests"])]
                                 for r in csv.DictReader(stream)]
data = {"requests": snapshots, "reports": read(args.reports), "current": reviews, "previous": previous,
        "imports": {}, "variations": variations, "priorVariations": prior_variations,
        "discovery": discovery, "priorDiscovery": prior_discovery}
template = (here / "visibility.html").read_text(encoding="utf-8")
payload = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
target.write_text(template.replace("<!--SNAPSHOTS-->", payload), encoding="utf-8")
print("Saved private dashboard to", target)

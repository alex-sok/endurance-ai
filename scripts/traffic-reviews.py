"""Reduce one private review to counts. Never emit prompts, URLs or free text."""

import csv
import json
import sys
from datetime import date
from itertools import product
from pathlib import Path


CITATIONS = {
    "ChatGPT Temporary Chat": "chatgpt",
    "Perplexity Incognito Search": "perplexity",
    "Bing Copilot Search": "copilot",
}
TOPICS = {"planning": "freight", "commissions": "freight", "pod": "freight", "roi": "roi"}


def aggregate(path, kind):
    visibility = kind == "citations"
    day = date.fromisoformat(path.name[:10]).isoformat()
    if visibility:
        pairs = set(product(CITATIONS, map(str, range(1, 11))))
        groups = {key: {"total": 0, "hits": 0} for key in CITATIONS.values()}
    else:
        pairs = set(product(("ChatGPT", "Grok", "Perplexity"), TOPICS))
        groups = {key: {"total": 0, "hits": 0, "ranks": {}} for key in TOPICS.values()}
    with path.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle, strict=True):
            if None in row or None in row.values() or row["date_pacific"] != day or not row["status"]:
                raise ValueError
            service, question = row["service"], row["question_id"]
            pairs.remove((service, question))  # Reject duplicates and unexpected questions.
            if row["status"] != ("completed with web sources" if visibility else "complete"):
                continue
            score = row["citation" if visibility else "recommendation"]
            if score not in ("0", "1"):
                raise ValueError
            group = groups[CITATIONS[service] if visibility else TOPICS[question]]
            group["total"] += 1
            group["hits"] += int(score)
            if not visibility and row["rank"]:
                rank = row["rank"]
                if score != "1" or not rank.isdecimal() or int(rank) < 1:
                    raise ValueError
                ranks = group["ranks"]
                ranks[rank] = ranks.get(rank, 0) + 1
    if pairs or not any(group["total"] for group in groups.values()):
        raise ValueError
    return {"kind": kind, "asOf": day, **groups}


if __name__ == "__main__":
    root = Path(sys.argv[1])
    results = []
    for source, pattern in (
        ("citations", "seo/production/live-discovery/????-??-??-visibility.csv"),
        ("recommendations", "workflow-proof/recommendations/????-??-??.csv"),
    ):
        try:
            results.append(aggregate(max(root.glob(pattern)), source))
        except (csv.Error, KeyError, ValueError, OSError):
            # Preserve the last good cached review if this one isn't ready.
            continue
    print(json.dumps(results))

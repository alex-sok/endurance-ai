#!/usr/bin/env python3
"""Package verified SEC EDGAR ABS-EE web files into compact browser JSON."""

from __future__ import annotations

import gzip
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data"
DEFAULT_SRC = Path(
    "/cursor/stores/bot/grok-bot/agents/6ba97c3a-f4c8-4e1d-a654-04e41c7ad56b/assets/edgar-multifamily"
)
SHARD_SIZE = 420


def load_gz(path: Path):
    with gzip.open(path, "rt", encoding="utf-8") as handle:
        return json.load(handle)


def strip(value):
    if isinstance(value, dict):
        out = {}
        for key, item in value.items():
            if key == "source_file":
                continue
            item = strip(item)
            if item is None or item == "" or item == [] or item == {}:
                continue
            out[key] = item
        return out
    if isinstance(value, list):
        return [strip(item) for item in value]
    return value


def index_row(record, shard: int):
    prop = record.get("property") or {}
    loan = record.get("loan") or {}
    dscr = record.get("dscr") or {}
    occ = record.get("occupancy") or {}
    distress = record.get("distress") or {}
    trust = record.get("trust") or {}
    noi = dscr.get("most_recent_noi_dscr")
    ncf = dscr.get("most_recent_ncf_dscr")
    return {
        "id": record["property_id"],
        "name": prop.get("name"),
        "address": prop.get("street_address"),
        "city": prop.get("city"),
        "state": prop.get("state"),
        "zip": prop.get("zip"),
        "county": prop.get("county"),
        "trust": trust.get("trust_name"),
        "loan": loan.get("loan_id"),
        "servicer": loan.get("primary_servicer"),
        "upb": loan.get("combined_current_actual_balance", loan.get("current_actual_balance")),
        "dscr": noi if noi is not None else ncf,
        "units": prop.get("units"),
        "occ": occ.get("most_recent_occupancy"),
        "maturity": loan.get("maturity_date"),
        "flags": distress.get("distress_flags") or [],
        "shard": shard,
    }


def write_json(path: Path, payload) -> None:
    path.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"{path.relative_to(ROOT)} {path.stat().st_size} bytes")


def main() -> int:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    properties = load_gz(src / "web_properties.json.gz")
    distressed = load_gz(src / "web_distressed_properties.json.gz")
    if len(properties) != 3318 or len(distressed) != 411:
        raise SystemExit(f"Unexpected counts: {len(properties)} properties, {len(distressed)} distressed")
    ids = {row["property_id"] for row in properties}
    distressed_ids = {row["property_id"] for row in distressed}
    if len(ids) != 3318 or not distressed_ids <= ids:
        raise SystemExit("Property IDs failed the uniqueness or distressed-subset check")
    if any(not (row.get("property") or {}).get("street_address") for row in properties):
        raise SystemExit("A web row is missing a street address")
    if any(not str((row.get("trust") or {}).get("edgar_filing_url", "")).startswith("https://www.sec.gov/") for row in properties):
        raise SystemExit("A web row is missing a SEC EDGAR filing URL")

    OUT.mkdir(parents=True, exist_ok=True)
    stripped = [strip(row) for row in properties]
    shards = [stripped[i : i + SHARD_SIZE] for i in range(0, len(stripped), SHARD_SIZE)]
    shard_for = {}
    for index, shard in enumerate(shards):
        write_json(OUT / f"cmbs-mf-shard-{index:02d}.json", shard)
        for row in shard:
            shard_for[row["property_id"]] = index

    write_json(OUT / "cmbs-mf-index.json", [strip(index_row(row, shard_for[row["property_id"]])) for row in properties])
    write_json(OUT / "cmbs-mf-distressed.json", [strip(row) for row in distressed])
    write_json(
        OUT / "cmbs-mf-manifest.json",
        {
            "properties": 3318,
            "distressed": 411,
            "shards": len(shards),
            "source": "SEC EDGAR Form ABS-EE Exhibit 102",
            "built": "2026-12-23",
        },
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

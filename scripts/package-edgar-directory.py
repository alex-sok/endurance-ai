#!/usr/bin/env python3
"""Copy the verified all-CRE SEC EDGAR web files into public/data/edgar-all-cre."""

from __future__ import annotations

import gzip
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data" / "edgar-all-cre"
DEFAULT_SRC = Path(
    "/cursor/stores/store-9c7e3d83-a40a-4961-8aec-ddf139797693/grok-bot/agents/6ba97c3a-f4c8-4e1d-a654-04e41c7ad56b/assets/edgar-all-cre"
)


def main() -> int:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SRC
    with gzip.open(src / "all_cre_index.json.gz", "rt", encoding="utf-8") as handle:
        index = json.load(handle)
    with gzip.open(src / "all_cre_distressed.json.gz", "rt", encoding="utf-8") as handle:
        distressed = json.load(handle)
    if len(index) != 21822 or len(distressed) != 2913:
        raise SystemExit(f"Unexpected counts: {len(index)} properties, {len(distressed)} distressed")

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "shards").mkdir(parents=True)
    shutil.copy2(src / "all_cre_index.json.gz", OUT / "all_cre_index.json.gz")
    shutil.copy2(src / "all_cre_distressed.json.gz", OUT / "all_cre_distressed.json.gz")
    shutil.copy2(src / "manifest.json", OUT / "manifest.json")
    shard_rows = 0
    for path in sorted((src / "shards").glob("all_cre_shard_*.json")):
        rows = json.loads(path.read_text(encoding="utf-8"))
        shard_rows += len(rows)
        with gzip.open(OUT / "shards" / f"{path.name}.gz", "wt", encoding="utf-8") as handle:
            json.dump(rows, handle, separators=(",", ":"), ensure_ascii=False)
    if shard_rows != 21822:
        raise SystemExit(f"Shard rows {shard_rows} did not match 21822")
    print(f"Packaged {len(index)} properties and {len(distressed)} distressed records")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

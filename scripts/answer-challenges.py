"""Offline diagnostic. Provide a local SQuAD DistilBERT ONNX model and its tokenizer."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path
import re

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer


def terms(text):
    stop = set(("our can my do what is i they their was from the a an to by at this of on which in as or for "
                "after if one does how are when that still its who did about it us has and with there example "
                "where which are was need scenario who before these those should many during only").split())
    return [s[:-1] if len(s) > 4 and s.endswith("s") else s
            for s in re.findall("[a-z0-9]+", text.lower()) if s not in stop]


def retrieve(docs):
    index = {p: Counter(terms(f"{title} {title} {body}")) for p, (title, body) in docs.items()}
    counts = Counter(word for page in index.values() for word in page)
    lengths = {p: sum(words.values()) for p, words in index.items()}
    avg = sum(lengths.values()) / len(index)

    def ranked(question):
        query = sorted(set(terms(question)))

        def score(p):
            page = index[p]
            k = 1.2 * (0.25 + 0.75 * lengths[p] / avg)
            return sum(math.log(1 + (len(index) - counts[t] + .5) / (counts[t] + .5)) *
                       page[t] * 2.2 / (page[t] + k) for t in query if t in page)
        return sorted(index, key=score, reverse=True)
    return ranked


def reader(folder):
    tokenizer = Tokenizer.from_file(str(folder / "tokenizer.json"))
    tokenizer.enable_truncation(max_length=448, stride=96, strategy="only_second")
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    model = ort.InferenceSession(str(folder / "model_quantized.onnx"), options, providers=["CPUExecutionProvider"])

    def ask(question, body):
        first = tokenizer.encode(question, body)
        candidates = []
        for chunk in [first, *first.overflowing]:
            start, end = model.run(None, {"input_ids": np.array([chunk.ids], dtype=np.int64),
                                         "attention_mask": np.array([chunk.attention_mask], dtype=np.int64)})
            for i in np.argsort(-start[0])[:12]:
                if chunk.sequence_ids[i] != 1:
                    continue
                for j in np.argsort(-end[0])[:12]:
                    if chunk.sequence_ids[j] == 1 and i <= j <= i + 26:
                        snippet = body[chunk.offsets[i][0]:chunk.offsets[j][1]]
                        candidates.append((start[0, i] + end[0, j], snippet))
        return max(candidates, default=(0, ""))[1]
    return ask


def contains(key, excerpt):
    # Brain OS is a different product. A shared prefix does not count.
    if key == "Brain":
        return excerpt.strip().rstrip(".") == key
    return bool(re.search(r"(?<![a-z0-9])" + re.escape(key) + r"(?![a-z0-9])", excerpt, re.I))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("corpus", type=Path)
    parser.add_argument("model_folder", type=Path)
    parser.add_argument("output", type=Path)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--variations", action="store_true", help="Use the 18 alternate phrasings for the six original misses")
    source.add_argument("--discovery", type=Path, help="Private JSON with one fact, record and product question per industry")
    args = parser.parse_args()
    docs = json.loads(args.corpus.read_text(encoding="utf-8"))
    prompts = Path(__file__).resolve().parents[1] / "docs" / ("answer-variations.json" if args.variations else "answer-challenges.json")
    rows = json.loads((args.discovery or prompts).read_text(encoding="utf-8"))
    if args.discovery:
        industries = {row["industry"] for row in rows}
        pairs = {(row["industry"], row["group"]) for row in rows}
        if len(industries) != 12 or len(rows) != 36 or len({row["question"] for row in rows}) != 36 or (
                pairs != {(s, g) for s in industries for g in ("Fact", "Record", "Product")}):
            parser.error("Expected 36 unique questions covering three checks in each of 12 industries")
        if any(re.search(r"\b(Endurance|Brain|Margins)\b", r["question"], re.I) for r in rows):
            parser.error("Discovery prompts should omit Endurance and product names")
    rank, ask = retrieve(docs), reader(args.model_folder)
    for row in rows:
        page, q, key = row["path"], row["question"], row["key"]
        if not contains(key, docs[page][1]) and key != "Brain":
            raise ValueError(f"Missing evidence on {page} for {key}")
        results = rank(q)
        top = results[0]
        if args.discovery:
            row.update(position=results.index(page) + 1, top3=results[:3])
        excerpt = ask(q, docs[page][1])
        first = excerpt if top == page else ask(q, docs[top][1])
        row.update(top=top, excerpt=excerpt, match=contains(key, excerpt),
                   first=first, first_match=contains(key, first))
    args.output.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    for k in ("match", "first_match"):
        print(k, sum(row[k] for row in rows), "of", len(rows))


if __name__ == "__main__":
    main()

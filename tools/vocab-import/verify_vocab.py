#!/usr/bin/env python3
"""Validate audit accounting, source locations, runtime integrity and stable ordering."""
import argparse
import csv
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

from import_vocab import GARBLED, SEEDS, SOURCES, valid_head, shuffled


def verify(runtime, reports):
    if not __debug__:
        raise RuntimeError("Run this integrity verifier with Python assertions enabled")
    manifest = json.loads((reports / "VOCAB_MANIFEST.json").read_text())
    pages = list(csv.DictReader((reports / "VOCAB_PAGE_AUDIT.csv").open(encoding="utf-8-sig")))
    duplicates = list(csv.DictReader((reports / "VOCAB_DUPLICATES.csv").open(encoding="utf-8-sig")))
    uncertainties = list(csv.DictReader((reports / "VOCAB_UNCERTAIN.csv").open(encoding="utf-8-sig")))
    checksums = (reports / "SHA256SUMS.txt").read_text().splitlines()
    assert len(checksums) == len(SOURCES)
    assert len(set(SEEDS.values())) == len(SOURCES)
    for key, (filename, digest) in SOURCES.items():
        summary = manifest["exams"][key]
        raw = (runtime / f"{key}.json").read_bytes()
        runtime_hash = hashlib.sha256(raw).hexdigest()
        assert summary["runtimeSha256"] == runtime_hash
        assert f"{runtime_hash}  {key}.json" in checksums
        assert summary["sourceFile"] == filename and summary["sourceSha256"] == digest
        records = json.loads(raw)
        occurrences = json.loads((reports / f"{key}.occurrences.json").read_text())
        ids_by_page = Counter(r["sourcePage"] for r in occurrences)
        locations = {(r["sourcePage"], r["sourceLocation"]) for r in occurrences}
        assert len(locations) == len(occurrences) == summary["observed"]
        page_set = [p for p in pages if p["examSet"] == key]
        assert [int(p["page"]) for p in page_set] == list(range(1, summary["pages"] + 1))
        for p in page_set:
            assert int(p["observed"]) == ids_by_page[int(p["page"])]
            assert int(p["observed"]) or p["method"] == "cover"
        assert len(records) == summary["usableHeadwords"]
        seen = set()
        for i, (head, normalized, order, pos, meaning, other, ipa, word, sense) in enumerate(records, 1):
            assert valid_head(head) and head.casefold() == normalized
            assert normalized not in seen and i == order
            seen.add(normalized)
            assert re.fullmatch(r"w_[a-z0-9_]+", word) and re.fullmatch(re.escape(word) + r"\.s[1-9]\d*", sense)
            assert isinstance(pos, str)
            assert re.search(r"[\u3400-\u9fff]", meaning) and not GARBLED.search(meaning)
            assert all(len(x) == 2 and x[1].strip() and not GARBLED.search(x[1]) for x in other)
            assert len(ipa) == 3 and all(not GARBLED.search(p) for group in ipa for p in group)
        assert [r[1] for r in records] == shuffled(seen, summary["seed"])
        assert [r[1] for r in records] != sorted(seen)
        assert {r["normalizedWord"] for r in occurrences if r["qualityStatus"] != "excluded"} == seen
        assert summary["excluded"] == sum(r["qualityStatus"] == "excluded" for r in occurrences)
        quarantined = {(r["sourcePage"], r["sourceLocation"]) for r in occurrences if r["qualityStatus"] == "excluded"}
        assert quarantined == {(int(r["sourcePage"]), r["sourceLocation"]) for r in uncertainties
                               if r["examSet"] == key and r["qualityStatus"] == "excluded"}
        present = [r["normalizedWord"] for r in occurrences if r["qualityStatus"] != "excluded"]
        assert len(present) - len(records) == summary["mergedOccurrences"]
        assert sum(int(row["merged"]) for row in duplicates if row["examSet"] == key) == summary["mergedOccurrences"]
        assert list(dict.fromkeys(present)) != [r[1] for r in records]
        for row in occurrences:
            assert row["rawText"].strip() and row["sourceFile"] == filename
            if row["qualityStatus"] != "excluded":
                product = records[row["displayOrder"]-1]
                assert row["normalizedWord"] == product[1]
                assert row["wordId"] == product[7] and row["senseId"] == product[8]
                assert set(map(tuple, row["definitions"])) <= {(product[3], product[4]), *map(tuple, product[5])}
                for values, runtime_values in zip(row["pronunciation"], product[6]):
                    assert not values or values in runtime_values
        print(f"{key}: {len(records)} runtime headwords, {len(occurrences)} source rows, {len(page_set)} pages verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", type=Path, default=Path("data/editions/full/imported"))
    parser.add_argument("--reports", type=Path, default=Path("reports/vocab-import-r5"))
    options = parser.parse_args()
    verify(options.runtime, options.reports)

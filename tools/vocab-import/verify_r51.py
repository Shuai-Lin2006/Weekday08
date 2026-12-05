#!/usr/bin/env python3
"""Verify source-to-runtime accounting and optionally require release approval."""
import argparse
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

from review_r51 import BASE_REPORT, KEYS, REPORT, RUNTIME, base_bytes, digest, j, loc, norm, GARBLED, valid_head


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as fp:
        return list(csv.DictReader(fp))


def table(report, filename, *keys):
    records = rows(report / filename)
    keyed = {tuple(r[k] for k in keys): r for r in records}
    assert len(keyed) == len(records), f"Duplicate identities in {filename}"
    return keyed


def verify(runtime, report):
    if not __debug__:
        raise RuntimeError("Run with Python assertions enabled")
    package = json.loads((report / "VOCAB_QUALITY_MANIFEST.json").read_bytes())
    listed = {}
    for line in (report / "SHA256SUMS.txt").read_text().splitlines():
        expected, key = line.split("  ", 1)
        path = runtime / Path(key).name if key.startswith("../../data/") else report / key
        assert digest(path) == expected, f"SHA-256 mismatch: {key}"
        if key != "VOCAB_QUALITY_MANIFEST.json":
            listed[key] = expected
    assert listed == package["sha256"]
    heads = table(report, "HEADWORD_AUDIT.csv", "exam", "wordId")
    core = table(report, "CORE_MEANING_AUDIT.csv", "exam", "wordId")
    occurrences = table(report, "OCCURRENCE_MAPPING.csv", "exam", "location")
    fixes = rows(report / "CORRECTIONS.csv")
    assert all(row["evidence"].strip() and row["previous"] != row["current"]
               and json.loads(row["sourceLocations"]) for row in fixes)
    assert len(fixes) == package["confirmedRepairEvents"]
    assert len({(r["exam"], r["wordId"]) for r in fixes}) == package["correctedHeadwords"]
    isolated = {(r["exam"], r["location"]) for r in rows(report / "QUARANTINE.csv")}
    all_runtime, all_sources = set(), set()
    total_editorial = 0
    for exam in KEYS:
        summary = package["exams"][exam]
        runtime_path = runtime / f"{exam}.json"
        assert digest(runtime_path) == summary["runtimeSha256"]
        records = json.loads(runtime_path.read_bytes())
        assert len(records) == summary["runtimeHeadwords"]
        assert len({r[1] for r in records}) == len({r[7] for r in records}) == len(records)
        runtime_ids = {r[7]: r for r in records}
        covered = Counter(o["wordId"] for (k, _), o in occurrences.items() if k == exam and o["status"] == "mapped")
        assert set(covered) == set(runtime_ids)
        prior_order = json.loads(base_bytes(f"data/editions/full/imported/{exam}.json"))
        assert list(runtime_ids) == [r[7] for r in prior_order if r[7] in runtime_ids]
        verified = 0
        for i, record in enumerate(records, 1):
            word, normalized, order, pos, meaning, expansion, phones, word_id, sense_id, *previous = record
            assert valid_head(word) and norm(word) == normalized and order == i
            assert re.fullmatch(r"w_[a-z0-9_]+", word_id)
            assert re.fullmatch(re.escape(word_id) + r"\.s[1-9]\d*", sense_id)
            assert len(phones) == 3 and all(p and not GARBLED.search(p) for group in phones for p in group)
            assert re.search(r"[\u3400-\u9fff]", meaning) and not GARBLED.search(meaning)
            assert all(g and not GARBLED.search(g) for _, g in expansion)
            assert len({tuple(v) for v in expansion}) == len(expansion)
            check = heads[exam, word_id]
            meaning_check = core[exam, word_id]
            assert (check["word"], check["normalizedWord"], check["pos"], check["displayOrder"]) == (
                word, normalized, pos, str(order))
            assert (meaning_check["pos"], meaning_check["coreMeaning"], meaning_check["otherMeanings"]) == (
                pos, meaning, j(expansion))
            assert check["pronunciations"] == j(phones)
            assert check["senseId"] == meaning_check["senseId"] == sense_id
            assert meaning_check["basis"].strip() and check["reviewStatus"] == meaning_check["reviewStatus"]
            assert check["reviewStatus"] in {"editorial_verified", "machine_corroborated", "pending_editorial"}
            verified += check["reviewStatus"] == "editorial_verified"
            assert json.loads(check["sourceLocations"])
            if previous:
                assert len(previous) == 1
                for prior_pos, prior_gloss, prior_id in previous[0]:
                    assert (prior_pos, prior_gloss) != (pos, meaning) and prior_id != sense_id
                    assert re.fullmatch(re.escape(word_id) + r"\.s[1-9]\d*", prior_id)
        assert verified == summary["editorialCompleted"]
        total_editorial += verified
        for item in json.loads((BASE_REPORT / f"{exam}.occurrences.json").read_bytes()):
            identity = (exam, loc(item))
            entry = occurrences[identity]
            all_sources.add(identity)
            assert entry["rawText"] == j(item["rawText"])
            assert entry["originalDefinitions"] == j(item["definitions"])
            assert (entry["file"], entry["page"], entry["index"]) == (
                item["sourceFile"], str(item["sourcePage"]), str(item["sourceIndex"]) if item["sourceIndex"] is not None else "")
            if entry["status"] == "mapped":
                record = runtime_ids[entry["wordId"]]
                assert entry["senseId"] == record[8] and entry["displayOrder"] == str(record[2])
                assert int(entry["groupSize"]) == covered[entry["wordId"]]
            else:
                assert entry["status"] == "quarantined" and not entry["wordId"] and identity in isolated
        all_runtime.update((exam, identifier) for identifier in runtime_ids)
        print(f'{exam}: {len(records)} runtime / {summary["originalRows"]} source / {verified} editorial verified')
    assert set(occurrences) == all_sources and len(all_sources) == package["sourceRowsChecked"]
    assert all_runtime <= set(heads) == set(core)
    assert package["runtimeHeadwordsChecked"] == len(heads)
    assert all(heads[key]["reviewStatus"] == "quarantined" for key in set(heads) - all_runtime)
    if package["releaseReady"]:
        assert not package["blockers"] and total_editorial == len(all_runtime)
    return package


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", type=Path, default=RUNTIME)
    parser.add_argument("--reports", type=Path, default=REPORT)
    parser.add_argument("--release", action="store_true")
    args = parser.parse_args()
    status = verify(args.runtime, args.reports)
    if args.release and not status["releaseReady"]:
        print("Release blocked: " + ", ".join(status["blockers"]), file=sys.stderr)
        raise SystemExit(1)

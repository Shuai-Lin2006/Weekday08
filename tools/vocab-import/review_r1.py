#!/usr/bin/env python3
"""Build R1 evidence ledgers and fail-closed content and commercial gates."""
import argparse
import csv
from collections import Counter, defaultdict
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unicodedata
import zipfile

ROOT = Path(__file__).resolve().parents[2]
BASE = "62cae50"
EXAMS = ("zhongkao", "gaokao", "cet4", "cet6", "kaoyan")
R51 = ROOT / "reports/vocab-quality-r5-1"
R5 = ROOT / "reports/vocab-import-r5"
RUNTIME = ROOT / "data/editions/full/imported"
OUT = ROOT / "reports/vocab-release-r1"
DECISIONS = Path(__file__).with_name("r1_corrections.json")
SEED = "r1-independent-sample-2026-12-05"
RAW_SHA = "598706276adf366fbabe3c7057f2b180aa806d9060dc87b4c3504101ee86a619"
GARBLED = re.compile(r"\(cid:\d+\)|\ufffd|[\ue000-\uf8ff]|#VALUE!", re.I)
ALLOWED_COLUMNS = {"pos": 3, "core": 4, "expanded": 5, "ipa": 6}


def json_text(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def hash_data(value):
    return sha256(value).hexdigest()


def data(path):
    return json.loads(path.read_bytes())


def csv_read(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def csv_write(path, columns, items):
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(columns)
        writer.writerows(items)


def baseline(book):
    path = f"data/editions/full/imported/{book}.json"
    return subprocess.check_output(["git", "show", f"{BASE}:{path}"], cwd=ROOT)


def verify_sources(archive):
    raw = archive.read_bytes()
    if hash_data(raw) != RAW_SHA:
        raise ValueError("Unexpected original source ZIP hash")
    source = data(R5 / "VOCAB_MANIFEST.json")["exams"]
    with zipfile.ZipFile(archive) as bundle:
        for key in EXAMS:
            entry = source[key]
            if hash_data(bundle.read("sources/" + entry["sourceFile"])) != entry["sourceSha256"]:
                raise ValueError(f"Source hash changed: {key}")
    return {key: source[key]["sourceSha256"] for key in EXAMS}


def stable_sense(word_id, pos, core):
    digest = hash_data(json_text([pos, core]).encode())
    return f"{word_id}.s{int(digest[:16], 16) + 100}"


def apply_changes(before, updates):
    result = before[:]
    for field, columns in updates.items():
        column = ALLOWED_COLUMNS[field]
        if set(columns) != {"old", "new"} or columns["old"] != before[column] or columns["old"] == columns["new"]:
            raise ValueError(f"Stale or empty patch: {before[7]} {field}")
        result[column] = columns["new"]
    if before[3:5] != result[3:5]:
        result[8] = stable_sense(result[7], result[3], result[4])
        old = [before[3], before[4], before[8]]
        prior = [*(before[9] if len(before) == 10 else []), old]
        distinct = {row[2]: row for row in prior if row[2] != result[8]}
        result = result[:9] + [list(distinct.values())]
    return result


def sample_ids(book, eligible):
    return sorted(eligible, key=lambda word: hash_data(f"{SEED}:{book}:{word}".encode()))[:math.ceil(len(eligible) / 20)]


def runtime_bytes(items):
    return ("[\n" + ",\n".join("  " + json_text(item) for item in items) + "\n]\n").encode()


def structure(card):
    head, normalized, order, pos, core, extra, phones, word_id, sense_id, *history = card
    if (not head or GARBLED.search(head) or not re.match(r"[^\W\d_]", head)
            or normalized != " ".join(unicodedata.normalize("NFC", head).replace("’", "'").split()).casefold()):
        raise ValueError(f"Malformed or inconsistent headword: {word_id}")
    if not re.fullmatch(r"w_[a-z0-9_]+", word_id) or order < 1:
        raise ValueError(f"Invalid order or word ID: {word_id}")
    pattern = re.escape(word_id) + r"\.s[1-9]\d*"
    if not re.fullmatch(pattern, sense_id) or not core.strip() or GARBLED.search(core):
        raise ValueError(f"Invalid primary sense: {word_id}")
    if len(phones) != 3 or any(not isinstance(g, list) or any(not s.strip() or GARBLED.search(s) for s in g) for g in phones):
        raise ValueError(f"Broken runtime phone field: {word_id}")
    if not isinstance(pos, str) or any(not m.strip() or GARBLED.search(m) for _, m in extra):
        raise ValueError(f"Broken definitions: {word_id}")
    prior = history[0] if history else []
    if (len(history) > 1 or len({x[2] for x in prior}) != len(prior)
            or any(row[2] == sense_id or not re.fullmatch(pattern, row[2]) for row in prior)):
        raise ValueError(f"Invalid prior sense: {word_id}")


def audit(archive, out, write_runtime):
    source_hashes = verify_sources(archive)
    baseline_manifest = data(R51 / "VOCAB_QUALITY_MANIFEST.json")
    patches = data(DECISIONS)
    patch_by_id = {(v["exam"], v["wordId"]): v for v in patches}
    if len(patches) != len(patch_by_id):
        raise ValueError("Duplicate patch")
    if any(not p["reviewer"] or p["reviewer"] == p["proposer"] or not p["evidence"] or not p["sourceLocations"]
           for p in patches):
        raise ValueError("Missing independent field correction review or evidence")

    heads = {(r["exam"], r["wordId"]): r for r in csv_read(R51 / "HEADWORD_AUDIT.csv") if r["reviewStatus"] != "quarantined"}
    core = {(r["exam"], r["wordId"]): r for r in csv_read(R51 / "CORE_MEANING_AUDIT.csv") if r["reviewStatus"] != "quarantined"}
    source_rows = csv_read(R51 / "OCCURRENCE_MAPPING.csv")
    prior_changes = csv_read(R51 / "CORRECTIONS.csv")
    prior_quarantine = csv_read(R51 / "QUARANTINE.csv")
    changed_before = {(r["exam"], r["wordId"]) for r in prior_changes}
    grouped = defaultdict(list)
    for row in source_rows:
        if row["status"] == "mapped":
            grouped[row["exam"], row["wordId"]].append(row)
    if set(grouped) != set(heads) or set(heads) != set(core):
        raise ValueError("R5.1 evidence or source coverage disagrees with runtime identities")

    out.mkdir(parents=True, exist_ok=True)
    changelog, quarantine, independent, summaries = [], [], [], {}
    projection = {}
    rights = data(Path(__file__).with_name("r1_rights.json"))
    if set(rights) != set(EXAMS):
        raise ValueError("Rights assessment must cover all books")
    remapped = {}
    seen_patches = set()
    audit_status = {}
    for book in EXAMS:
        evidence_path = OUT / book / "AGENT_EVIDENCE.json"
        agent_evidence = data(evidence_path) if evidence_path.exists() else []
        agent_by_word = defaultdict(list)
        for item in agent_evidence:
            agent_by_word[item["wordId"]].append(item)
        raw = baseline(book)
        if hash_data(raw) != baseline_manifest["exams"][book]["runtimeSha256"]:
            raise ValueError(f"R5.1 baseline hash mismatch: {book}")
        records = json.loads(raw)
        stats = Counter()
        result, review_rows = [], []
        ids = {card[7] for card in records}
        if len(ids) != len({card[1] for card in records}) or len(ids) != len(records):
            raise ValueError(f"Non-unique baseline: {book}")
        if list(range(1, len(records) + 1)) != [card[2] for card in records]:
            raise ValueError(f"Non-contiguous baseline order: {book}")
        unchanged = [word for word in ids if (book, word) not in changed_before and (book, word) not in patch_by_id]
        sampled = set(sample_ids(book, unchanged))
        for before in records:
            key = (book, before[7])
            h, c, occurrences = heads[key], core[key], grouped[key]
            if (not (before[8] == h["senseId"] == c["senseId"] and
                     before[3] == h["pos"] == c["pos"] and before[4] == c["coreMeaning"]) or
                    before[5] != json.loads(c["otherMeanings"]) or before[6] != json.loads(h["pronunciations"]) or
                    not all(row["senseId"] == before[8] and int(row["displayOrder"]) == before[2]
                            and int(row["groupSize"]) == len(occurrences) for row in occurrences)):
                raise ValueError(f"Source mapping disagrees with the R5.1 record: {key}")
            positions = [(r["page"], r["index"], r["location"]) for r in occurrences]
            patch = patch_by_id.get(key)
            after = apply_changes(before, patch["changes"]) if patch else before
            structure(after)
            result.append(after)
            remapped[key] = after[8]
            if patch:
                seen_patches.add(key)
                if not set(patch["sourceLocations"]) <= {r["location"] for r in occurrences}:
                    raise ValueError(f"Patch source does not map to word: {key}")
                for field, values in patch["changes"].items():
                    changelog.append((*key, field, json_text(values["old"]), json_text(values["new"]),
                                      patch["evidence"], json_text(patch["sourceLocations"]), patch["proposer"],
                                      patch["reviewer"], before[8], after[8]))
            inherited = h["reviewStatus"] == "editorial_verified"
            # A correction of one field or a previous-round verdict is not a fresh all-field signoff.
            status = "quarantined"
            corrected = set(patch["changes"]) if patch else set()
            fields = {
                "headword": "verified" if h["headwordCheck"] in {"manual_source_match", "reference_exact"} else "unavailable",
                "ipa": "corrected" if "ipa" in corrected else "unavailable",
                "ipaUs": "unavailable",
                "ipaUk": "unavailable",
                "pos": "corrected" if "pos" in corrected else "unavailable",
                "core": "corrected" if "core" in corrected else "unavailable",
                "expanded": "corrected" if "expanded" in corrected else "unavailable" if after[5] else "not_applicable",
                "examples": "unavailable",
                "inflections": "unavailable",
                "ocr": "unavailable",
                "deduplication": "verified",
                "specialTermsAndForms": "unavailable",
            }
            reasons = ["full_content_review_pending", *json.loads(h["pending"])]
            review_rows.append((book, after[7], after[8], after[0], after[2], status,
                                json_text(positions), json_text(fields), json_text(reasons),
                                h["reviewStatus"], h["posCheck"], c["meaningCheck"],
                                h["phoneticEvidence"], patch["evidence"] if patch else "",
                                json_text([item["status"] for item in agent_by_word.get(before[7], [])])))
            quarantine.append((book, after[7], "candidate_scope", json_text(positions),
                               "full_content_review_pending", "test_runtime_preserved"))
            audit_status[key] = status
            if before[7] in sampled or key in changed_before or patch:
                cohort = "r1_changes" if patch else "r51_changes" if key in changed_before else "unchanged_5pct"
                independent.append((*key, cohort, json_text(positions), "structure_checked",
                                    "field_reviewed" if patch else "pending_independent_content",
                                    patch["reviewer"] if patch else ""))
            stats.update(dict(headwords=1, firstRoundTriaged=1, verified=0,
                              agentReviewed=int(any(item["status"] == "verified" for item in agent_by_word.get(before[7], []))),
                              inheritedEditorial=int(inherited), changed=int(bool(patch)),
                              pending=1, examples=0, inflections=0, pos=int(bool(after[3])),
                              core=int(bool(after[4])), pronunciation=int(any(after[6])),
                              sourceOccurrences=len(occurrences), sampled=int(before[7] in sampled)))
        path = out / book
        path.mkdir(exist_ok=True)
        csv_write(path / "HEADWORD_AUDIT.csv",
                  "exam wordId senseId headword displayOrder contentStatus sourceLocations fields pending reasonsFromR51 posEvidence coreEvidence phoneticEvidence R1CorrectionEvidence agentObservationStatus".split(),
                  review_rows)
        content = runtime_bytes(result)
        projection[book] = (raw, content)
        summaries[book] = dict(stats, unchangedSampleEligible=len(unchanged),
                               sha256=hash_data(content), sourceSha256=source_hashes[book])
    if seen_patches != set(patch_by_id) or set(audit_status) != set(heads):
        raise ValueError("Corrections or audited rows left unmatched")
    for book, (raw, content) in projection.items():
        active = (RUNTIME / f"{book}.json").read_bytes()
        if active != content and (not write_runtime or active != raw):
            raise ValueError(f"Runtime differs from reviewed projection or its baseline: {book}")
    if write_runtime:
        for book, (_, content) in projection.items():
            active = RUNTIME / f"{book}.json"
            if active.read_bytes() != content:
                with tempfile.NamedTemporaryFile(dir=active.parent, delete=False) as tmp:
                    tmp.write(content)
                temporary = Path(tmp.name)
                temporary.chmod(active.stat().st_mode & 0o777)
                temporary.replace(active)

    for row in prior_quarantine:
        quarantine.append((row["exam"], "", "source_anomaly", row["location"], row["reason"], row["raw"]))
    csv_write(out / "CHANGELOG.csv", "exam wordId field old new evidence sourceLocations proposer reviewer oldSenseId newSenseId".split(), changelog)
    csv_write(out / "QUARANTINE.csv", "exam wordId scope sourceLocations reason disposition".split(), quarantine)
    csv_write(out / "INDEPENDENT_SAMPLE.csv",
              "exam wordId cohort sourceLocations automatedProof independentContentReview reviewer".split(), independent)
    output_map = [(*[r[field] for field in ("exam", "file", "page", "index", "location", "sourceHeadword", "wordId")],
                   remapped.get((r["exam"], r["wordId"]), ""), r["displayOrder"], r["groupSize"],
                   "test_runtime_preserved" if r["status"] == "mapped" else r["status"], r["originalDefinitions"], r["rawText"])
                  for r in source_rows]
    csv_write(out / "OCCURRENCE_MAPPING.csv",
              "exam file page index location sourceHeadword wordId senseId displayOrder groupSize status originalDefinitions rawText".split(), output_map)
    manifest = dict(
        baseline=BASE, sourceArchiveSha256=RAW_SHA, sourceRows=len(source_rows),
        selectionSeed=SEED, releaseReady=False, contentReady=False,
        commercialRightsReady=all(entry["commercialRedistribution"] == "verified" for entry in rights.values()),
        commercialRights=rights,
        blockers=["pending_all_field_editorial_signoff", "pending_independent_content_sample", "pending_redistribution_rights"],
        exams=summaries,
    )
    manifest["auditFiles"] = {str(path.relative_to(out)): hash_data(path.read_bytes())
                              for path in sorted(out.rglob("*.csv"))}
    (out / "MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    paths = {f"../../data/editions/full/imported/{book}.json": s["sha256"] for book, s in summaries.items()}
    paths.update(manifest["auditFiles"])
    paths["MANIFEST.json"] = hash_data((out / "MANIFEST.json").read_bytes())
    # Hash authored review notes and separate agent evidence alongside generated records.
    paths.update({str(path.relative_to(OUT)): hash_data(path.read_bytes())
                  for path in sorted(OUT.rglob("*"))
                  if path.is_file() and path.suffix in {".md", ".json"} and path.name != "MANIFEST.json"})
    (out / "SHA256SUMS.txt").write_text("".join(f"{sha}  {path}\n" for path, sha in sorted(paths.items())))
    return manifest


def check_release(manifest):
    if (not manifest["contentReady"] or not manifest["commercialRightsReady"] or not manifest["releaseReady"]
            or manifest["blockers"]
            or any(v["pending"] or v["verified"] != v["headwords"] for v in manifest["exams"].values())):
        raise SystemExit("Release blocked: " + ", ".join(manifest["blockers"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?",
                        default=os.environ.get("VOCAB_SOURCE_ARCHIVE"))
    flags = parser.add_mutually_exclusive_group()
    flags.add_argument("--apply-runtime", action="store_true")
    flags.add_argument("--check", action="store_true")
    flags.add_argument("--release", action="store_true")
    flags.add_argument("--content", action="store_true")
    flags.add_argument("--rights", action="store_true")
    args = parser.parse_args()
    if args.archive is None:
        parser.error("Specify the original ZIP or set VOCAB_SOURCE_ARCHIVE")
    if args.check or args.release or args.content or args.rights:
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp)
            manifest = audit(args.archive, output, False)
            for path in output.rglob("*"):
                if path.is_file() and path.read_bytes() != (OUT / path.relative_to(output)).read_bytes():
                    raise ValueError(f"Audit results differ: {path.relative_to(output)}")
        if args.content and not manifest["contentReady"]:
            raise SystemExit("Content approval blocked: independent all-field signoff is incomplete")
        if args.rights and not manifest["commercialRightsReady"]:
            raise SystemExit("Commercial approval blocked: source redistribution rights are unconfirmed")
        if args.release:
            check_release(manifest)
    else:
        manifest = audit(args.archive, OUT, args.apply_runtime)
    print(json_text(manifest))


if __name__ == "__main__":
    main()

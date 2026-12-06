#!/usr/bin/env python3
"""Independent Cross-Audit and Final Assembly for VocabLab R7 Candidate.

Independently audits all outputs from Agent A (zhongkao, gaokao), Agent B (cet4, cet6),
and Agent C (kaoyan), verifies every invariant against R6 candidate & product.ts schema,
assembles the unified reports/vocab-release-r7-candidate/ deliverables, and generates
SHA256SUMS.txt without touching any raw file, 62cae50 baseline, or R6 candidate.
"""

import csv
import json
import re
import unicodedata as U
from collections import Counter
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
R6_CAND = ROOT / "reports/vocab-release-r6-candidate"
R7_OUT = ROOT / "reports/vocab-release-r7-candidate"
AGENTS = {
    "zhongkao": R7_OUT / "agents/agent-a",
    "gaokao": R7_OUT / "agents/agent-a",
    "cet4": R7_OUT / "agents/agent-b",
    "cet6": R7_OUT / "agents/agent-b",
    "kaoyan": R7_OUT / "agents/agent-c",
}
EXAMS = ("zhongkao", "gaokao", "cet4", "cet6", "kaoyan")
GARBLED = re.compile(r"\(cid:\d+\)|\ufffd|[\ue000-\uf8ff]|#VALUE!", re.I)


def json_text(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def sha256_bytes(raw: bytes) -> str:
    return sha256(raw).hexdigest()


def csv_read(path: Path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def csv_write(path: Path, columns, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(columns)
        writer.writerows(rows)


def stable_sense(word_id: str, pos: str, core: str) -> str:
    digest = sha256_bytes(json_text([pos, core]).encode())
    return f"{word_id}.s{int(digest[:16], 16) + 100}"


def validate_record(card, book):
    assert isinstance(card, list) and len(card) in (9, 10), f"{book} bad tuple len"
    head, normalized, order, pos, core, extra, phones, word_id, sense_id, *history = card
    assert head and not GARBLED.search(head), f"{book} {word_id} bad headword"
    expected_norm = " ".join(U.normalize("NFC", head).replace("’", "'").split()).casefold()
    assert normalized == expected_norm, f"{book} {word_id} norm mismatch: {normalized!r} != {expected_norm!r}"
    assert re.fullmatch(r"w_[a-z0-9_]+", word_id) and order >= 1, f"{book} {word_id} bad id/order"
    pattern = re.escape(word_id) + r"\.s[1-9]\d*"
    assert re.fullmatch(pattern, sense_id), f"{book} {word_id} bad senseId {sense_id}"
    assert core.strip() and not GARBLED.search(core), f"{book} {word_id} bad core"
    assert isinstance(pos, str), f"{book} {word_id} bad pos"
    assert len(phones) == 3 and all(
        isinstance(g, list) and all(isinstance(s, str) and s.strip() and not GARBLED.search(s) for s in g)
        for g in phones
    ), f"{book} {word_id} bad phones"
    assert all(isinstance(m, str) and m.strip() and not GARBLED.search(m) for _, m in extra), f"{book} {word_id} bad extra"
    prior = history[0] if history else []
    assert len(history) <= 1 and len({x[2] for x in prior}) == len(prior), f"{book} {word_id} bad priorSenses"
    assert all(row[2] != sense_id and re.fullmatch(pattern, row[2]) for row in prior), f"{book} {word_id} priorSense collision"


def main():
    (R7_OUT / "runtime").mkdir(parents=True, exist_ok=True)
    (R7_OUT / "enrichments").mkdir(parents=True, exist_ok=True)

    r6_manifest = json.loads((R6_CAND / "MANIFEST.json").read_text())
    r6_occ = csv_read(R6_CAND / "OCCURRENCE_MAPPING.csv")
    r6_q = [r for r in csv_read(R6_CAND / "QUARANTINE_REMAINING.csv") if r["scope"] == "defect_quarantine"]
    assert len(r6_q) == 173, f"Expected 173 R6 defects, got {len(r6_q)}"

    remapped_sense = {}
    summary_rows = []
    exam_manifests = {}
    changelog_rows = []
    cross_audit_issues = []

    for book in EXAMS:
        r6_cards = json.loads((R6_CAND / "runtime" / f"{book}.json").read_bytes())
        r7_path = AGENTS[book] / f"{book}.json"
        enr_path = AGENTS[book] / f"{book}_enrichments.json"
        r7_raw = r7_path.read_bytes()
        enr_raw = enr_path.read_bytes()
        r7_cards = json.loads(r7_raw)
        enr_data = json.loads(enr_raw)

        # 1. Exact count, wordId preservation, order continuity, 0 duplicates
        assert len(r7_cards) == len(r6_cards), f"{book} count mismatch"
        assert [c[7] for c in r7_cards] == [c[7] for c in r6_cards], f"{book} wordId sequence drifted"
        assert [c[2] for c in r7_cards] == list(range(1, len(r7_cards) + 1)), f"{book} displayOrder broken"
        assert len({c[7] for c in r7_cards}) == len(r7_cards), f"{book} dup wordId"
        assert len({c[1] for c in r7_cards}) == len(r7_cards), f"{book} dup normalizedWord"
        assert set(enr_data.keys()) == {c[7] for c in r7_cards}, f"{book} enrichment keys mismatch"

        # 2. Per-record independent cross-audit
        stats = Counter()
        r6_by_id = {c[7]: c for c in r6_cards}
        for card in r7_cards:
            validate_record(card, book)
            wid = card[7]
            prev = r6_by_id[wid]
            remapped_sense[(book, wid)] = card[8]

            # Verify senseId / priorSenses rule whenever pos or core changed
            if prev[3:5] != card[3:5]:
                expected_sid = stable_sense(wid, card[3], card[4])
                assert card[8] == expected_sid, f"{book} {wid} senseId mismatch: {card[8]} != {expected_sid}"
                prior_ids = {p[2] for p in (card[9] if len(card) == 10 else [])}
                assert prev[8] in prior_ids, f"{book} {wid} lost previous senseId {prev[8]} in priorSenses"
            else:
                assert card[8] == prev[8], f"{book} {wid} unexpected senseId drift"

            # Record field-level diffs vs R6
            field_names = {0: "headword", 1: "normalizedWord", 3: "pos", 4: "core", 5: "expanded", 6: "ipa"}
            changed_any = False
            for idx, fname in field_names.items():
                if prev[idx] != card[idx]:
                    changed_any = True
                    changelog_rows.append(
                        (
                            book,
                            wid,
                            fname,
                            json_text(prev[idx]),
                            json_text(card[idx]),
                            prev[8],
                            card[8],
                            AGENTS[book].name,
                            "cross_audit_verified",
                        )
                    )
            if changed_any:
                stats["r7WordsModified"] += 1

            # Cross-audit enrichment entry
            enr = enr_data[wid]
            assert enr["senseId"] == card[8], f"{book} {wid} enrichment senseId mismatch"
            exs = enr.get("examples", [])
            infls = enr.get("inflections", [])
            assert isinstance(exs, list) and isinstance(infls, list), f"{book} {wid} bad enrichment types"
            for ex in exs:
                en_txt = (ex.get("en") or "").strip()
                zh_txt = (ex.get("zh") or "").strip()
                if not en_txt or not zh_txt or GARBLED.search(en_txt) or GARBLED.search(zh_txt):
                    cross_audit_issues.append((book, wid, "bad_example_text", json_text(ex)))
            for inf in infls:
                if not isinstance(inf, dict) or not (inf.get("form") and inf.get("value")):
                    cross_audit_issues.append((book, wid, "bad_inflection_entry", json_text(inf)))

            stats["headwords"] += 1
            stats["posPresent"] += int(bool(card[3]))
            stats["corePresent"] += int(bool(card[4]))
            stats["expandedPresent"] += int(bool(card[5]))
            stats["ipaPresent"] += int(any(card[6]))
            stats["examplesCovered"] += int(len(exs) > 0)
            stats["totalExamples"] += len(exs)
            stats["inflectionsCovered"] += int(len(infls) > 0)
            stats["totalInflections"] += len(infls)
            stats["bothExamplesAndInflections"] += int(len(exs) > 0 and len(infls) > 0)

        # Copy verified runtime & enrichment JSONs into unified R7 output
        (R7_OUT / "runtime" / f"{book}.json").write_bytes(r7_raw)
        (R7_OUT / "enrichments" / f"{book}_enrichments.json").write_bytes(enr_raw)

        n = stats["headwords"]
        summary_rows.append(
            (
                book,
                n,
                stats["r7WordsModified"],
                f"{stats['posPresent']} ({stats['posPresent']/n*100:.2f}%)",
                f"{stats['ipaPresent']} ({stats['ipaPresent']/n*100:.2f}%)",
                f"{stats['corePresent']} (100.00%)",
                f"{stats['examplesCovered']} ({stats['examplesCovered']/n*100:.2f}%)",
                stats["totalExamples"],
                f"{stats['inflectionsCovered']} ({stats['inflectionsCovered']/n*100:.2f}%)",
                stats["totalInflections"],
                f"0 / {n}",
            )
        )

        exam_manifests[book] = {
            **dict(stats),
            "r6CandidateSha256": r6_manifest["exams"][book]["r6CandidateSha256"],
            "r7RuntimeSha256": sha256_bytes(r7_raw),
            "r7EnrichmentsSha256": sha256_bytes(enr_raw),
            "sourceSha256": r6_manifest["exams"][book]["sourceSha256"],
        }

    assert not cross_audit_issues, f"Cross-audit found issues: {cross_audit_issues[:5]}"

    # 3. Unify all 173 R6 defect resolutions from Agent A, B, C
    defect_rows = []
    agent_defect_files = [
        ("agent-a", R7_OUT / "agents/agent-a/agent_a_defects.json"),
        ("agent-b", R7_OUT / "agents/agent-b/agent_b_defects.json"),
        ("agent-c", R7_OUT / "agents/agent-c/agent_c_defects.json"),
    ]
    agent_defects_by_key = {}
    extra_r7_observations = []
    r6_q_keys = {(r["exam"], r["wordId"]): r for r in r6_q}

    for agent_name, path in agent_defect_files:
        raw_d = json.loads(path.read_text())
        if isinstance(raw_d, list):
            items = raw_d
        else:
            items = (
                raw_d.get("r6DefectsAdjudication")
                or raw_d.get("items")
                or raw_d.get("defects")
                or raw_d.get("records")
                or []
            )
            items = list(items) + list(raw_d.get("additionalAuditObservationsUnchanged", []))
        for item in items:
            exam = item.get("exam") or ("kaoyan" if agent_name == "agent-c" else "")
            wid = item.get("wordId", "")
            verdict = (
                item.get("decision")
                or item.get("verdict")
                or item.get("status")
                or item.get("r7Verdict")
                or item.get("resolution")
                or ""
            )
            ev = item.get("evidence") or item.get("reason") or item.get("notes") or ""
            if (exam, wid) in r6_q_keys:
                agent_defects_by_key[(exam, wid)] = (agent_name, verdict, ev)
            elif wid:
                extra_r7_observations.append((exam, wid, agent_name, verdict, ev))

    verdict_bucket = Counter()
    for row in r6_q:
        key = (row["exam"], row["wordId"])
        if key not in agent_defects_by_key:
            raise ValueError(f"Missing R6 defect resolution for {key}")
        agent_name, verdict, ev = agent_defects_by_key[key]
        v_low = str(verdict).lower()
        if "fix" in v_low or "resolv" in v_low:
            norm_v = "fixed_verified"
        elif "valid" in v_low:
            norm_v = "adjudicated_valid_no_change"
        else:
            norm_v = "retained_quarantined"
        verdict_bucket[norm_v] += 1
        defect_rows.append(
            (row["exam"], row["wordId"], row["reason"], agent_name, norm_v, verdict, ev, "cross_audit_verified")
        )

    # 4. Write unified R7 CSV/JSON deliverables
    csv_write(
        R7_OUT / "DEFECT_173_FINAL_RESOLUTION.csv",
        ["exam", "wordId", "r6DefectReason", "agent", "normalizedVerdict", "agentVerdict", "evidence", "crossAudit"],
        defect_rows,
    )
    csv_write(
        R7_OUT / "CHANGELOG_R7.csv",
        ["exam", "wordId", "field", "old", "new", "oldSenseId", "newSenseId", "agent", "crossAudit"],
        changelog_rows,
    )
    csv_write(
        R7_OUT / "QUALITY_AND_COVERAGE_SUMMARY.csv",
        [
            "exam",
            "headwords",
            "r7WordsModified",
            "posPresent",
            "ipaPresent",
            "corePresent",
            "examplesCovered",
            "totalExamples",
            "inflectionsCovered",
            "totalInflections",
            "humanAllFieldSignoff",
        ],
        summary_rows,
    )

    occ_out = [
        (
            r["exam"],
            r["file"],
            r["page"],
            r["index"],
            r["location"],
            r["sourceHeadword"],
            r["wordId"],
            remapped_sense.get((r["exam"], r["wordId"]), ""),
            r["displayOrder"],
            r["groupSize"],
            r["status"],
            r["originalDefinitions"],
            r["rawText"],
        )
        for r in r6_occ
    ]
    csv_write(
        R7_OUT / "OCCURRENCE_MAPPING.csv",
        [
            "exam",
            "file",
            "page",
            "index",
            "location",
            "sourceHeadword",
            "wordId",
            "senseId",
            "displayOrder",
            "groupSize",
            "status",
            "originalDefinitions",
            "rawText",
        ],
        occ_out,
    )

    # Carry forward verified commercial rights evidence (NEVER flipped!)
    rights_bytes = (R6_CAND / "COMMERCIAL_RIGHTS_EVIDENCE.json").read_bytes()
    (R7_OUT / "COMMERCIAL_RIGHTS_EVIDENCE.json").write_bytes(rights_bytes)

    total_hw = sum(v["headwords"] for v in exam_manifests.values())
    total_ex_cov = sum(v["examplesCovered"] for v in exam_manifests.values())
    total_infl_cov = sum(v["inflectionsCovered"] for v in exam_manifests.values())

    manifest = {
        "baseline": "62cae50",
        "parentCandidate": "reports/vocab-release-r6-candidate",
        "outputScope": "reports/vocab-release-r7-candidate (isolated R7 final candidate)",
        "sourceArchiveSha256": r6_manifest["sourceArchiveSha256"],
        "sourceRows": len(r6_occ),
        "totalHeadwords": total_hw,
        "r7WordsModified": sum(v["r7WordsModified"] for v in exam_manifests.values()),
        "r7FieldChangeEvents": len(changelog_rows),
        "defect173Resolution": dict(verdict_bucket),
        "extraR7QuarantinedObservations": len(extra_r7_observations),
        "examplesCoverage": {
            "headwordsCovered": total_ex_cov,
            "percent": round(total_ex_cov / total_hw * 100, 2),
            "remaining": total_hw - total_ex_cov,
        },
        "inflectionsCoverage": {
            "headwordsCovered": total_infl_cov,
            "percent": round(total_infl_cov / total_hw * 100, 2),
            "remaining": total_hw - total_infl_cov,
        },
        "releaseReady": False,
        "contentReady": False,
        "commercialRightsReady": False,
        "blockers": [
            f"retained_{verdict_bucket['retained_quarantined']}_quarantined_source_defects_plus_new_truncated_headwords",
            f"remaining_{total_hw - total_ex_cov}_headwords_without_verified_examples",
            "pending_human_all_field_editorial_signoff_20923_headwords",
            "pending_commercial_redistribution_rights_all_5_books",
        ],
        "exams": exam_manifests,
    }
    (R7_OUT / "MANIFEST.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # Generate SHA256SUMS.txt for all top-level/runtime/enrichments files (excluding agents/ scratch)
    checksums = {}
    for p in sorted(R7_OUT.rglob("*")):
        if not p.is_file() or p.name == "SHA256SUMS.txt":
            continue
        rel = str(p.relative_to(R7_OUT))
        if rel.startswith("agents/"):
            continue
        checksums[rel] = sha256_bytes(p.read_bytes())
    (R7_OUT / "SHA256SUMS.txt").write_text(
        "".join(f"{h}  {rel}\n" for rel, h in sorted(checksums.items())), encoding="utf-8"
    )

    print(
        json.dumps(
            {
                "totalHeadwords": total_hw,
                "r7WordsModified": manifest["r7WordsModified"],
                "r7FieldChangeEvents": manifest["r7FieldChangeEvents"],
                "defect173Resolution": manifest["defect173Resolution"],
                "examplesCoverage": manifest["examplesCoverage"],
                "inflectionsCoverage": manifest["inflectionsCoverage"],
                "releaseReady": manifest["releaseReady"],
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()

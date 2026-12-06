#!/usr/bin/env python3
"""Freeze verified R8 candidate lexicons into R9 runtime JSONs for VocabLab.

- Verifies R8 SHA256SUMS.txt before reading.
- Excludes the 3 confirmed source-corrupted quarantined entries from active learning decks.
- Embeds verified basicExample ([en, zh]) and non-empty inflections (Record<string, string>)
  with zero audit metadata strings.
- Leaves data/editions/full/imported/ (R5.1 baseline) completely untouched for instant rollback.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
R8_DIR = ROOT / "reports" / "vocab-release-r8-candidate"
R9_RUNTIME_DIR = ROOT / "data" / "editions" / "full" / "r9"
R9_REPORT_DIR = ROOT / "reports" / "vocab-release-r9-final"

EXAMS = ["zhongkao", "gaokao", "cet4", "cet6", "kaoyan"]
QUARANTINED = {
    ("gaokao", "w_import_84299c39260dd60296c9"),
    ("gaokao", "w_shuttle"),
    ("cet6", "w_reasonable"),
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_r8_checksums() -> None:
    sums_path = R8_DIR / "SHA256SUMS.txt"
    for line in sums_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        expected, rel = line.split("  ", 1)
        actual = sha256_file(R8_DIR / rel)
        if actual != expected:
            raise RuntimeError(f"R8 SHA-256 mismatch for {rel}: {actual} != {expected}")


def main() -> None:
    verify_r8_checksums()
    R9_RUNTIME_DIR.mkdir(parents=True, exist_ok=True)
    R9_REPORT_DIR.mkdir(parents=True, exist_ok=True)

    summary = {}
    quarantined_records = []

    for exam in EXAMS:
        rt = json.loads((R8_DIR / "runtime" / f"{exam}.json").read_text(encoding="utf-8"))
        enr = json.loads(
            (R8_DIR / "enrichments" / f"{exam}_enrichments.json").read_text(encoding="utf-8")
        )

        out_rows = []
        examples_present = 0
        inflections_present = 0
        total_inflection_forms = 0
        prior_senses_count = 0

        for row in rt:
            hw, norm, _old_order, pos, core, expanded, pron, wid, sid = row[:9]
            previous = row[9] if len(row) > 9 and row[9] else []

            if (exam, wid) in QUARANTINED:
                quarantined_records.append(
                    {
                        "exam": exam,
                        "wordId": wid,
                        "senseId": sid,
                        "headword": hw,
                        "pos": pos,
                        "coreMeaningZh": core,
                        "action": "excluded_from_active_learning_deck",
                    }
                )
                continue

            e = enr.get(wid)
            if not e or e.get("senseId") != sid:
                raise RuntimeError(f"Enrichment mismatch: {exam} {wid} {sid}")
            exs = e.get("examples") or []
            if not exs:
                raise RuntimeError(f"Missing example: {exam} {wid}")
            basic_ex = [exs[0]["en"].strip(), exs[0]["zh"].strip()]
            examples_present += 1

            inf_list = e.get("inflections") or []
            inf_map: dict[str, str] = {}
            for item in inf_list:
                form = str(item.get("form", "")).strip()
                val = str(item.get("value", "")).strip()
                if form and val:
                    inf_map[form] = val
            if inf_map:
                inflections_present += 1
                total_inflection_forms += len(inf_map)

            if previous:
                prior_senses_count += len(previous)

            new_order = len(out_rows) + 1
            out_rows.append(
                [
                    hw,
                    norm,
                    new_order,
                    pos,
                    core,
                    expanded,
                    pron,
                    wid,
                    sid,
                    previous,
                    basic_ex,
                    inf_map if inf_map else None,
                ]
            )

        out_path = R9_RUNTIME_DIR / f"{exam}.json"
        out_path.write_text(
            json.dumps(out_rows, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        summary[exam] = {
            "r8Headwords": len(rt),
            "activeHeadwords": len(out_rows),
            "quarantinedExcluded": len(rt) - len(out_rows),
            "examplesCovered": examples_present,
            "inflectionsCovered": inflections_present,
            "totalInflectionForms": total_inflection_forms,
            "priorSensesRetained": prior_senses_count,
            "runtimeBytes": out_path.stat().st_size,
            "runtimeSha256": sha256_file(out_path),
        }

    (R9_REPORT_DIR / "QUARANTINED_EXCLUDED.json").write_text(
        json.dumps(quarantined_records, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (R9_REPORT_DIR / "RUNTIME_FREEZE_SUMMARY.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

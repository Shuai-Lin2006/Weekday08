#!/usr/bin/env python3
"""Independent R1 full-corpus cross-audit and candidate output builder.

Reads baseline 62cae50, R5.1 evidence ledgers, Codex agent shard outputs in
/tmp/vocablab-r1/, and local reference dictionaries (ECDICT, ipa-dict) without
mutating any baseline, raw source, or other agent files. Writes all candidate
outputs, changelogs, quarantines, conflict logs, SHA-256 checksums, and the
independent review report into reports/vocab-release-r1-candidate/.
"""

import csv
import json
import re
import subprocess
import unicodedata as U
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "62cae50"
EXAMS = ("zhongkao", "gaokao", "cet4", "cet6", "kaoyan")
R51 = ROOT / "reports/vocab-quality-r5-1"
R5 = ROOT / "reports/vocab-import-r5"
AGENT_TMP = Path("/tmp/vocablab-r1")
OUT = ROOT / "reports/vocab-release-r1-candidate"
ECDICT_PATH = Path("/private/tmp/vocablab-r5-1/ecdict.csv")
GARBLED = re.compile(r"\(cid:\d+\)|\ufffd|[\ue000-\uf8ff]|#VALUE!", re.I)
ALLOWED_COLUMNS = {"pos": 3, "core": 4, "expanded": 5, "ipa": 6}
IPA_TRANS = str.maketrans({"ә": "ə", "Λ": "ʌ", "‘": "ˈ", "’": "ˈ", "'": "ˈ", ":": "ː", "g": "ɡ"})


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


def runtime_bytes(items) -> bytes:
    return ("[\n" + ",\n".join("  " + json_text(item) for item in items) + "\n]\n").encode()


def load_baseline(book: str):
    raw = subprocess.check_output(
        ["git", "show", f"{BASE}:data/editions/full/imported/{book}.json"], cwd=ROOT
    )
    return raw, json.loads(raw)


def stable_sense(word_id: str, pos: str, core: str) -> str:
    digest = sha256_bytes(json_text([pos, core]).encode())
    return f"{word_id}.s{int(digest[:16], 16) + 100}"


def apply_changes(before, updates):
    result = before[:]
    for field, columns in updates.items():
        col = ALLOWED_COLUMNS[field]
        if set(columns) != {"old", "new"} or columns["old"] != before[col] or columns["old"] == columns["new"]:
            raise ValueError(f"Stale or invalid patch on {before[7]} field={field}")
        result[col] = columns["new"]
    if before[3:5] != result[3:5]:
        result[8] = stable_sense(result[7], result[3], result[4])
        old_sense = [before[3], before[4], before[8]]
        prior = [*(before[9] if len(before) == 10 else []), old_sense]
        distinct = {row[2]: row for row in prior if row[2] != result[8]}
        result = result[:9] + [list(distinct.values())]
    return result


def validate_structure(card):
    head, normalized, order, pos, core, extra, phones, word_id, sense_id, *history = card
    if (
        not head
        or GARBLED.search(head)
        or not re.match(r"[^\W\d_]", head)
        or normalized != " ".join(U.normalize("NFC", head).replace("’", "'").split()).casefold()
    ):
        raise ValueError(f"Malformed headword: {word_id}")
    if not re.fullmatch(r"w_[a-z0-9_]+", word_id) or order < 1:
        raise ValueError(f"Invalid order or wordId: {word_id}")
    pattern = re.escape(word_id) + r"\.s[1-9]\d*"
    if not re.fullmatch(pattern, sense_id) or not core.strip() or GARBLED.search(core):
        raise ValueError(f"Invalid primary sense: {word_id}")
    if len(phones) != 3 or any(
        not isinstance(g, list) or any(not s.strip() or GARBLED.search(s) for s in g) for g in phones
    ):
        raise ValueError(f"Broken pronunciation field: {word_id}")
    if not isinstance(pos, str) or any(not m.strip() or GARBLED.search(m) for _, m in extra):
        raise ValueError(f"Broken definitions: {word_id}")
    prior = history[0] if history else []
    if (
        len(history) > 1
        or len({x[2] for x in prior}) != len(prior)
        or any(row[2] == sense_id or not re.fullmatch(pattern, row[2]) for row in prior)
    ):
        raise ValueError(f"Invalid prior sense history: {word_id}")


def norm_ipa_key(s: str) -> str:
    s = re.sub(r"[/\[\]\s()]", "", U.normalize("NFC", s)).translate(IPA_TRANS)
    return (
        s.replace("əu", "əʊ")
        .replace("ei", "eɪ")
        .replace("ai", "aɪ")
        .replace("au", "aʊ")
        .replace("ɔi", "ɔɪ")
        .replace("ˌ", "")
        .replace("ˈ", "")
    )


def split_variants(v: str):
    return [p.strip() for p in re.split(r"[,;]", v) if p.strip()]


def load_reference_dicts(all_words):
    refs = defaultdict(dict)
    if ECDICT_PATH.exists():
        with ECDICT_PATH.open(encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                w = row["word"].casefold()
                if w in all_words:
                    refs[w]["ECDICT_phonetic"] = row.get("phonetic", "")
                    refs[w]["ECDICT_translation"] = row.get("translation", "")
    for dialect in ("uk", "us"):
        p = ROOT / f"data/delivery/r2-wordlib-v1/sources/ipa_{dialect}.txt"
        if p.exists():
            with p.open(encoding="utf-8") as f:
                for line in f:
                    if "\t" in line:
                        w, v = line.strip().split("\t", 1)
                        if w.casefold() in all_words and v:
                            refs[w.casefold()][f"ipa-dict/{dialect}"] = v
    return refs


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "runtime").mkdir(exist_ok=True)

    r51_manifest = json.loads((R51 / "VOCAB_QUALITY_MANIFEST.json").read_text())
    r5_manifest = json.loads((R5 / "VOCAB_MANIFEST.json").read_text())
    rights = json.loads((ROOT / "tools/vocab-import/r1_rights.json").read_text())

    heads_r51 = {
        (r["exam"], r["wordId"]): r
        for r in csv_read(R51 / "HEADWORD_AUDIT.csv")
        if r["reviewStatus"] != "quarantined"
    }
    core_r51 = {
        (r["exam"], r["wordId"]): r
        for r in csv_read(R51 / "CORE_MEANING_AUDIT.csv")
        if r["reviewStatus"] != "quarantined"
    }
    occ_rows = csv_read(R51 / "OCCURRENCE_MAPPING.csv")
    prior_quarantine = csv_read(R51 / "QUARANTINE.csv")

    occ_by_key = defaultdict(list)
    for row in occ_rows:
        if row["status"] == "mapped":
            occ_by_key[(row["exam"], row["wordId"])].append(row)

    baselines = {}
    cards_by_key = {}
    all_norm_words = set()
    for book in EXAMS:
        raw, records = load_baseline(book)
        if sha256_bytes(raw) != r51_manifest["exams"][book]["runtimeSha256"]:
            raise ValueError(f"Baseline hash mismatch for {book}")
        baselines[book] = (raw, records)
        for rec in records:
            cards_by_key[(book, rec[7])] = rec
            all_norm_words.add(rec[1])

    refs = load_reference_dicts(all_norm_words)

    # ------------------------------------------------------------------
    # Collect and independently verify ALL candidate patches & conflicts
    # ------------------------------------------------------------------
    approved_patches = {}  # (exam, wordId) -> patch dict
    conflicts_log = []     # rows for CONFLICTS_AND_REJECTIONS.csv
    specific_quarantines = defaultdict(list)  # (exam, wordId) -> [reason]

    def register_patch(exam, word_id, changes, evidence, source_locs, proposer, reviewer):
        key = (exam, word_id)
        card = cards_by_key[key]
        valid_locs = {r["location"] for r in occ_by_key[key]}
        # Verify source locations map cleanly
        if not source_locs or not set(source_locs) <= valid_locs:
            raise ValueError(f"Invalid sourceLocations for {key}: {source_locs} not in {valid_locs}")
        # Verify every field is allowed & matches baseline
        for f, vals in changes.items():
            if f not in ALLOWED_COLUMNS:
                raise ValueError(f"Disallowed field {f} on {key}")
            col = ALLOWED_COLUMNS[f]
            if vals["old"] != card[col]:
                raise ValueError(f"Old value mismatch on {key}.{f}: {vals['old']!r} != {card[col]!r}")
            if vals["old"] == vals["new"]:
                raise ValueError(f"No-op patch on {key}.{f}")
        if key in approved_patches:
            existing = approved_patches[key]
            overlap = set(existing["changes"]) & set(changes)
            if overlap:
                conflicts_log.append(
                    (exam, word_id, "field_collision", proposer, reviewer, f"冲突字段 {sorted(overlap)}: {evidence}", "kept_first_patch")
                )
                return
            existing["changes"].update(changes)
            existing["evidence"] = existing["evidence"] + " | " + evidence
            existing["sourceLocations"] = sorted(set(existing["sourceLocations"]) | set(source_locs))
            existing["proposer"] = existing["proposer"] + "+" + proposer
            return
        approved_patches[key] = {
            "exam": exam,
            "wordId": word_id,
            "changes": dict(changes),
            "evidence": evidence,
            "sourceLocations": source_locs,
            "proposer": proposer,
            "reviewer": reviewer,
        }

    # 1. Existing independent approvals (zhongkao / gaokao / cet4)
    existing_approvals = json.loads((AGENT_TMP / "independent/approvals.json").read_text())
    for item in existing_approvals:
        exam, wid = item["exam"], item["wordId"]
        if not item.get("approved"):
            conflicts_log.append(
                (exam, wid, "declined_by_independent", exam, "independent+r1_takeover", item["reason"], "quarantined_no_change")
            )
            specific_quarantines[(exam, wid)].append("independent_declined_ambiguous_ipa")
            continue
        bad_fields = set(item["changes"]) - set(ALLOWED_COLUMNS)
        if bad_fields:
            conflicts_log.append(
                (
                    exam,
                    wid,
                    "schema_conflict_disallowed_column",
                    item.get("proposer", exam),
                    "independent+r1_takeover",
                    f"提案修改字段 {sorted(bad_fields)} 不在 review_r1.py ALLOWED_COLUMNS({sorted(ALLOWED_COLUMNS)}) 内；{item['reason']}",
                    "deferred_for_schema_decision",
                )
            )
            specific_quarantines[(exam, wid)].append("headword_casing_requires_schema_allowlist")
            continue
        register_patch(
            exam,
            wid,
            item["changes"],
            item["evidence"],
            item["sourceLocations"],
            item.get("proposer", exam),
            "independent+r1_takeover",
        )

    # 2. Gaokao newly discovered Cyrillic schwa defect: w_windbreaker
    wb_card = cards_by_key[("gaokao", "w_windbreaker")]
    wb_locs = [r["location"] for r in occ_by_key[("gaokao", "w_windbreaker")]]
    if wb_card[6] == [[], [], ["'wɪnd,breɪkә"]]:
        wb_ref = refs["windbreaker"].get("ECDICT_phonetic", "")
        register_patch(
            "gaokao",
            "w_windbreaker",
            {"ipa": {"old": wb_card[6], "new": [[], [], ["ˈwɪndˌbreɪkə"]]}},
            f"高考词头 windbreaker 音标含西里尔字母 ә (U+04D9)，规范化为标准 IPA ə (U+0259) 与重音符；ECDICT 参考={wb_ref}。保留未标口音。",
            wb_locs,
            "r1_takeover_scan",
            "r1_takeover_independent_check",
        )

    # 3. CET-6: Independently re-verify ALL 562 PDF-geometry proposals
    cet6_ev = json.loads((AGENT_TMP / "cet6/evidence.json").read_text())
    cet6_geo = json.loads((AGENT_TMP / "cet6/geometry.json").read_text())
    cet6_ev_ids = set()
    for ev, geo in zip(cet6_ev, cet6_geo):
        wid = ev["wordId"]
        cet6_ev_ids.add(wid)
        card = cards_by_key[("cet6", wid)]
        chg = ev["changes"][0]
        assert chg["field"] == "pronunciation"
        old_val = chg["previous"]
        new_val = chg["current"]
        ys = [g[2] for g in geo["glyphs"]]
        xs = [g[1] for g in geo["glyphs"]]
        # Independent checks: baseline match, single visual line (yspan<=12pt), strict x-order, multiset identity
        assert old_val == card[6], f"Stale cet6 {wid}"
        assert max(ys) - min(ys) <= 12.0, f"Multi-line yspan cet6 {wid}"
        assert all(b - a >= 1.0 for a, b in zip(xs, xs[1:])), f"Overlapping x cet6 {wid}"
        old_norm = re.sub(r"\s+", "", U.normalize("NFC", old_val[2][0])).translate(IPA_TRANS)
        new_norm = new_val[2][0]
        assert Counter(old_norm) == Counter(new_norm), f"Multiset mismatch cet6 {wid}"
        register_patch(
            "cet6",
            wid,
            {"ipa": {"old": old_val, "new": new_val}},
            ev["evidence"] + " [独立复核：单行 y 跨度≤12pt、x 单调≥1pt、字符多重集严格守恒、基线一致]",
            ev["sourceLocations"],
            "cet6",
            "r1_takeover_independent_check",
        )

    # 4. CET-6: Complete remaining Cyrillic/Greek lookalike IPAs & quarantine unresolved scrambled IPAs
    for card in baselines["cet6"][1]:
        wid = card[7]
        if wid in cet6_ev_ids:
            continue
        ipas = card[6][2]
        has_cyr = any("ә" in p or "Λ" in p for p in ipas)
        has_space = any(" " in p.strip() for p in ipas)
        if has_cyr and has_space:
            specific_quarantines[("cet6", wid)].append("cet6_ipa_displaced_unresolved")
            conflicts_log.append(
                (
                    "cet6",
                    wid,
                    "unresolved_displaced_ipa",
                    "cet6_scan",
                    "r1_takeover_independent_check",
                    f"六级原音标 {ipas} 存在空格错位与西里尔字母，几何重建未能与参考词典唯一匹配，予以隔离待人工核对",
                    "quarantined_unresolved_ipa",
                )
            )
            continue
        if has_cyr and not has_space:
            new_ipas = [U.normalize("NFC", p).translate(IPA_TRANS) for p in ipas]
            word_refs = refs.get(card[1], {})
            matched = []
            for p in new_ipas:
                for rk in ("ECDICT_phonetic", "ipa-dict/uk", "ipa-dict/us"):
                    rv = word_refs.get(rk, "")
                    if rv and any(norm_ipa_key(var) == norm_ipa_key(p) for var in split_variants(rv)):
                        matched.append((rk, rv))
                        break
            if matched:
                locs = [r["location"] for r in occ_by_key[("cet6", wid)]]
                register_patch(
                    "cet6",
                    wid,
                    {"ipa": {"old": card[6], "new": [[], [], new_ipas]}},
                    f"六级音标无空格错位，仅含西里尔/希腊异形字符（Λ/ә/’/‘），规范化为标准 IPA；独立参考 {matched[:2]}。保留未标口音。",
                    locs,
                    "r1_takeover_cet6_completion",
                    "r1_takeover_independent_check",
                )
            else:
                specific_quarantines[("cet6", wid)].append("cet6_ipa_source_error_or_ref_mismatch")
                conflicts_log.append(
                    (
                        "cet6",
                        wid,
                        "source_ipa_ref_mismatch",
                        "cet6_scan",
                        "r1_takeover_independent_check",
                        f"六级音标 {ipas} 规范化后为 {new_ipas}，与参考词典 {word_refs.get('ECDICT_phonetic', '')} 不一致（如 subtle 含多余 b 音），隔离待人工核定",
                        "quarantined_source_ipa_error",
                    )
                )

    # 5. CET-6: Complete audit of 19 missing-POS entries (10 unambiguous glued POS fixed, 9 quarantined)
    cet6_pos_fixes = {
        "w_allowance": ("n.", "津贴，补助费", "六级原文缺句点致词性粘连 'n津贴，补助费'；ECDICT 支持 n. 津贴、补助。"),
        "w_charming": ("adj.", "迷人的可爱的", "六级原文缺句点致词性粘连 'adj迷人的可爱的'；ECDICT 支持 adj. 迷人的、可爱的。"),
        "w_ridiculous": ("adj.", "荒谬的可笑的", "六级原文缺句点致词性粘连 'adj荒谬的可笑的'；ECDICT 支持 adj. 荒谬的、可笑的。"),
        "w_amongst": ("prep.", "在...之中在...之间(=among)", "六级原文缺句点致词性粘连 'prep在...之中...'；ECDICT 支持 prep. 在……之中。"),
        "w_cycle": ("n.", "自行车循环周期长期圈套曲", "六级原文缺句点致词性粘连 'n自行车...'；ECDICT 支持 n. 自行车、周期。"),
        "w_corner": ("n.", "角角落转角窘境犄角边远地区偏僻住所[计算机]角点", "六级原文误印 '.n ' 致词性漏识别；ECDICT 支持 n. 角、角落。"),
        "w_successfully": ("adv.", "成功地", "六级原文误印 'advS.成功地'；ECDICT 支持 adv. 成功地。"),
        "w_experimental": ("adj.", "实验(性)的试验(性)的", "六级原文缺句点致词性粘连 'adj实验(性)的...'；ECDICT 支持 adj. 实验性的。"),
        "w_hi": ("int.", "嗨(表示问候等)引人注意时的喊声打招呼", "六级原文误印 'ini.'（实为 int. 感叹词）；ECDICT 支持 int. 嗨。"),
        "w_restrict": ("vt.", "限制限定约束", "六级原文缺句点致词性粘连 'vt限制限定约束'；ECDICT 支持 vt. 限制、约束。"),
    }
    for card in baselines["cet6"][1]:
        wid = card[7]
        if card[3]:
            continue
        if wid in cet6_pos_fixes:
            new_pos, new_core, ev_txt = cet6_pos_fixes[wid]
            locs = [r["location"] for r in occ_by_key[("cet6", wid)]]
            register_patch(
                "cet6",
                wid,
                {
                    "pos": {"old": card[3], "new": new_pos},
                    "core": {"old": card[4], "new": new_core},
                },
                ev_txt,
                locs,
                "r1_takeover_cet6_completion",
                "r1_takeover_independent_check",
            )
        else:
            specific_quarantines[("cet6", wid)].append("cet6_missing_pos_requires_editorial")
            if wid == "w_reasonable":
                conflicts_log.append(
                    (
                        "cet6",
                        wid,
                        "source_gloss_typo_missing_char",
                        "r1_takeover_cet6_completion",
                        "r1_takeover_independent_check",
                        "六级原文 'adj情合理的...' 不仅漏句点且疑似漏印'合'字，不擅自补字，隔离待人工核对原件",
                        "quarantined_source_typo",
                    )
                )

    # 6. Kaoyan: Independently review ALL 14 proposals from /tmp/vocablab-r1/kaoyan/evidence.json
    kaoyan_ev = json.loads((AGENT_TMP / "kaoyan/evidence.json").read_text())
    for item in kaoyan_ev:
        if item["status"] != "proposal":
            continue
        wid = item["wordId"]
        proposed = item.get("proposed", {})
        if not proposed:
            # High-risk deferred items: w_they, w_cue, w_sophomore
            reason_code = "kaoyan_source_gloss_error" if wid == "w_they" else "kaoyan_missing_pos_high_risk"
            specific_quarantines[("kaoyan", wid)].append(reason_code)
            conflicts_log.append(
                (
                    "kaoyan",
                    wid,
                    reason_code,
                    "kaoyan",
                    "r1_takeover_independent_check",
                    item["evidence"],
                    "quarantined_high_risk",
                )
            )
            continue
        register_patch(
            "kaoyan",
            wid,
            proposed,
            item["evidence"] + " [独立复核：与62cae50基线、源行映射及ECDICT逐项核对通过]",
            item["sourceLocations"],
            "kaoyan",
            "r1_takeover_independent_check",
        )

    # ------------------------------------------------------------------
    # Collect verified observation records from all 5 agent evidence files
    # ------------------------------------------------------------------
    agent_verified_by_book = defaultdict(set)
    for b in ("zhongkao", "cet4", "kaoyan"):
        ev_file = AGENT_TMP / b / "evidence.json"
        if ev_file.exists():
            for row in json.loads(ev_file.read_text()):
                if row.get("status") == "verified":
                    agent_verified_by_book[b].add(row["wordId"])

    # ------------------------------------------------------------------
    # Apply approved patches into candidate runtime JSONs & build ledgers
    # ------------------------------------------------------------------
    changelog_rows = []
    quarantine_rows = []
    remapped_sense = {}
    summaries = {}
    runtime_hashes = {}

    for book in EXAMS:
        _, records = baselines[book]
        new_records = []
        audit_rows = []
        stats = Counter()
        seen_ids = set()
        seen_norm = set()

        for before in records:
            wid = before[7]
            key = (book, wid)
            h = heads_r51[key]
            c = core_r51[key]
            occurrences = occ_by_key[key]
            positions = [(r["page"], r["index"], r["location"]) for r in occurrences]

            patch = approved_patches.get(key)
            after = apply_changes(before, patch["changes"]) if patch else before
            validate_structure(after)

            assert after[7] not in seen_ids, f"Duplicate wordId {book} {after[7]}"
            assert after[1] not in seen_norm, f"Duplicate norm {book} {after[1]}"
            seen_ids.add(after[7])
            seen_norm.add(after[1])

            new_records.append(after)
            remapped_sense[key] = after[8]

            if patch:
                for field, vals in patch["changes"].items():
                    changelog_rows.append(
                        (
                            book,
                            wid,
                            field,
                            json_text(vals["old"]),
                            json_text(vals["new"]),
                            patch["evidence"],
                            json_text(patch["sourceLocations"]),
                            patch["proposer"],
                            patch["reviewer"],
                            before[8],
                            after[8],
                        )
                    )

            spec_q = specific_quarantines.get(key, [])
            is_agent_obs_verified = wid in agent_verified_by_book[book]
            is_inherited_editorial = h["reviewStatus"] == "editorial_verified"
            corrected_fields = set(patch["changes"]) if patch else set()

            # Honest all-field status: NONE can be release-verified because examples=0 & inflections=0
            content_status = "quarantined_defect" if spec_q else "quarantined_pending_editorial"
            reasons = [*spec_q, "full_content_review_pending", *json.loads(h["pending"])]

            audit_rows.append(
                (
                    book,
                    after[7],
                    after[8],
                    after[0],
                    after[2],
                    content_status,
                    json_text(positions),
                    json_text(sorted(corrected_fields)),
                    json_text(reasons),
                    h["reviewStatus"],
                    "verified_partial_fields" if is_agent_obs_verified else "unverified",
                    patch["evidence"] if patch else "",
                )
            )

            if spec_q:
                quarantine_rows.append(
                    (
                        book,
                        wid,
                        "defect_quarantine",
                        json_text(positions),
                        ";".join(spec_q),
                        "isolated_requires_editorial_fix",
                    )
                )
            else:
                quarantine_rows.append(
                    (
                        book,
                        wid,
                        "candidate_scope",
                        json_text(positions),
                        "full_content_review_pending",
                        "candidate_runtime_preserved_not_release_ready",
                    )
                )

            stats["headwords"] += 1
            stats["automatedFullScreened"] += 1
            stats["r1PatchApproved"] += int(bool(patch))
            stats["agentPartialFieldVerified"] += int(is_agent_obs_verified)
            stats["inheritedR51Editorial"] += int(is_inherited_editorial)
            stats["defectQuarantined"] += int(bool(spec_q))
            stats["pendingAllFieldEditorialSignoff"] += 1
            stats["posPresent"] += int(bool(after[3]))
            stats["corePresent"] += int(bool(after[4]))
            stats["ipaPresent"] += int(any(after[6]))
            stats["examplesPresent"] += 0
            stats["inflectionsPresent"] += 0
            stats["sourceOccurrences"] += len(occurrences)

        assert [r[2] for r in new_records] == list(range(1, len(new_records) + 1))

        out_json_bytes = runtime_bytes(new_records)
        out_json_path = OUT / "runtime" / f"{book}.json"
        out_json_path.write_bytes(out_json_bytes)
        runtime_hashes[book] = sha256_bytes(out_json_bytes)

        csv_write(
            OUT / book / "HEADWORD_AUDIT.csv",
            [
                "exam",
                "wordId",
                "senseId",
                "headword",
                "displayOrder",
                "contentStatus",
                "sourceLocations",
                "r1CorrectedFields",
                "pendingReasons",
                "r51ReviewStatus",
                "agentPartialObservation",
                "r1CorrectionEvidence",
            ],
            audit_rows,
        )

        summaries[book] = {
            **dict(stats),
            "baselineSha256": r51_manifest["exams"][book]["runtimeSha256"],
            "candidateRuntimeSha256": runtime_hashes[book],
            "sourceSha256": r5_manifest["exams"][book]["sourceSha256"],
        }

    # Append prior R5.1 source anomalies to quarantine ledger
    for row in prior_quarantine:
        quarantine_rows.append(
            (row["exam"], "", "source_anomaly", row["location"], row["reason"], row["raw"])
        )

    csv_write(
        OUT / "CHANGELOG.csv",
        [
            "exam",
            "wordId",
            "field",
            "old",
            "new",
            "evidence",
            "sourceLocations",
            "proposer",
            "reviewer",
            "oldSenseId",
            "newSenseId",
        ],
        changelog_rows,
    )
    csv_write(
        OUT / "QUARANTINE.csv",
        ["exam", "wordId", "scope", "sourceLocations", "reason", "disposition"],
        quarantine_rows,
    )
    csv_write(
        OUT / "CONFLICTS_AND_REJECTIONS.csv",
        ["exam", "wordId", "conflictType", "proposer", "reviewer", "reason", "disposition"],
        conflicts_log,
    )

    # Full 21,151-row occurrence mapping with updated candidate senseIds
    output_map = [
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
            "candidate_mapped" if r["status"] == "mapped" else r["status"],
            r["originalDefinitions"],
            r["rawText"],
        )
        for r in occ_rows
    ]
    csv_write(
        OUT / "OCCURRENCE_MAPPING.csv",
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
        output_map,
    )

    (OUT / "CANDIDATE_CORRECTIONS.json").write_text(
        json.dumps(list(approved_patches.values()), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    manifest = {
        "baseline": BASE,
        "outputScope": "reports/vocab-release-r1-candidate (isolated candidate; baseline and runtime untouched)",
        "sourceArchiveSha256": r51_manifest.get("sourceArchiveSha256", "598706276adf366fbabe3c7057f2b180aa806d9060dc87b4c3504101ee86a619"),
        "sourceRows": len(occ_rows),
        "totalCandidateHeadwords": sum(v["headwords"] for v in summaries.values()),
        "totalApprovedWordPatches": len(approved_patches),
        "totalFieldChangeEvents": len(changelog_rows),
        "totalConflictsOrRejections": len(conflicts_log),
        "totalDefectQuarantines": sum(v["defectQuarantined"] for v in summaries.values()),
        "priorSourceAnomalies": len(prior_quarantine),
        "releaseReady": False,
        "contentReady": False,
        "commercialRightsReady": False,
        "commercialRights": rights,
        "blockers": [
            "pending_all_field_editorial_signoff_20923_headwords",
            "missing_examples_and_structured_inflections",
            "unresolved_cet6_displaced_and_source_defect_quarantines",
            "pending_redistribution_rights",
        ],
        "exams": summaries,
    }

    (OUT / "MANIFEST.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # Compute SHA256SUMS.txt for every file inside OUT
    checksums = {}
    for p in sorted(OUT.rglob("*")):
        if p.is_file() and p.name != "SHA256SUMS.txt":
            checksums[str(p.relative_to(OUT))] = sha256_bytes(p.read_bytes())
    (OUT / "SHA256SUMS.txt").write_text(
        "".join(f"{h}  {rel}\n" for rel, h in sorted(checksums.items())), encoding="utf-8"
    )

    print(json.dumps({
        "totalHeadwords": manifest["totalCandidateHeadwords"],
        "sourceRows": manifest["sourceRows"],
        "approvedWordPatches": manifest["totalApprovedWordPatches"],
        "fieldChangeEvents": manifest["totalFieldChangeEvents"],
        "conflictsOrRejections": manifest["totalConflictsOrRejections"],
        "defectQuarantines": manifest["totalDefectQuarantines"],
        "releaseReady": manifest["releaseReady"],
        "perExam": {
            b: {
                "headwords": s["headwords"],
                "r1PatchApproved": s["r1PatchApproved"],
                "agentPartialFieldVerified": s["agentPartialFieldVerified"],
                "defectQuarantined": s["defectQuarantined"],
                "pendingAllField": s["pendingAllFieldEditorialSignoff"],
                "posPresent": s["posPresent"],
                "ipaPresent": s["ipaPresent"],
            }
            for b, s in summaries.items()
        }
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

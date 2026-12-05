#!/usr/bin/env python3
"""Audit every released R5 headword and source occurrence against pinned references."""
import argparse
import csv
import hashlib
import json
import re
import subprocess
import unicodedata
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

from import_vocab import GARBLED, valid_head, POS_MAP, first_gloss, write_json

ROOT = Path(__file__).resolve().parents[2]
BASE = "6761622"
KEYS = ("zhongkao", "gaokao", "cet4", "cet6", "kaoyan")
BASE_REPORT = ROOT / "reports/vocab-import-r5"
REPORT = ROOT / "reports/vocab-quality-r5-1"
RUNTIME = ROOT / "data/editions/full/imported"
PINNED = {
    "ECDICT": {
        "revision": "39cfb9672c0906b63569e0453c2e6abfb9ab182a",
        "sha256": "d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc",
        "license": "MIT",
    },
    "CMUdict": {
        "revision": "VocabLab local R2 snapshot",
        "sha256": "81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22",
        "license": "BSD-2-Clause",
    },
}
HAZARDS = ("source_spelling_or_annotation_review", "suspect_spelling_in_source")
MANUAL = json.loads(Path(__file__).with_name("r51_evidence.json").read_text())
CJK = re.compile(r"[\u3400-\u9fff]")
POS = re.compile(r"^((?:[A-Za-z]+\.)+)\s*")
SPECIALTY = re.compile(r"^\s*[（(【\[](?:人名|姓氏|地名|解剖|化学|物理|医学|生物|植物|动物|计算机|天文|地质)[）)】\]]")
ARPABET = dict(zip(
    "AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH".split(),
    "ɑ æ ə ɔ aʊ aɪ b tʃ d ð ɛ ər eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p r s ʃ t θ ʊ u v w j z ʒ".split(),
))


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def digest(path):
    return sha(path.read_bytes())


def base_bytes(path):
    return subprocess.check_output(["git", "show", f"{BASE}:{path}"], cwd=ROOT)


def stable_id(word_id, pos, meaning):
    serial = json.dumps([pos, meaning], ensure_ascii=False, separators=(",", ":"))
    return f"{word_id}.s{int(sha(serial.encode())[:16], 16) + 100}"


def norm(text):
    return " ".join(unicodedata.normalize("NFC", text).replace("’", "'").split()).casefold()


def compact(text):
    return re.sub(r"[\s-]", "", text)


def loc(row):
    return row["sourceLocation"] if row["sourceIndex"] is not None else f'{row["sourcePage"]}:{row["sourceLocation"]}'


def glyphs(text):
    text = unicodedata.normalize("NFKC", text).translate(str.maketrans(
        {"ɡ": "g", "ɹ": "r", "ɫ": "l", "ə": "ə", "є": "ɛ", "ә": "ə", "ε": "ɛ",
         "Λ": "ʌ", "'": "ˈ", "’": "ˈ", ":": "ː"}))
    return re.sub(r"[\s./\[\]()-]", "", text)


def segment_key(text):
    ipa = glyphs(text).translate(str.maketrans({"ˈ": "", "ˌ": "", "ː": ""}))
    for old, new in (("əʊ", "oʊ"), ("əu", "oʊ"), ("ei", "eɪ"), ("ai", "aɪ"), ("au", "aʊ"),
                     ("ɔi", "ɔɪ"), ("ɑi", "aɪ"), ("ɑu", "aʊ"), ("ɚ", "ər"), ("ɝ", "ər"),
                     ("ʌ", "ə"), ("ɒ", "ɑ"), ("ɛ", "e"), ("ɪ", "i"), ("iː", "i"), ("ʊ", "u")):
        ipa = ipa.replace(old, new)
    return ipa


def variants(text):
    return [v.strip() for v in re.split(r"[;,；，]", text) if v.strip()]


def is_fragment(value):
    return any(v.startswith(("-", "‐", "‑", "–", "—", "…")) or
               v.endswith(("-", "‐", "‑", "–", "—", "…")) for v in variants(value))


def gloss_parts(text):
    parts = []
    depth = 0
    start = 0
    for i, char in enumerate(text):
        if char in "([（【":
            depth += 1
        elif char in ")]）】":
            depth = max(0, depth - 1)
        elif char in "；;、，," and depth == 0:
            parts.append(text[start:i].strip())
            start = i + 1
    parts.append(text[start:].strip())
    return [item for item in parts if CJK.search(item) and not GARBLED.search(item)]


def pos_codes(pos):
    tags = set(re.findall(r"[A-Za-z]+", pos))
    normalized = {POS_MAP.get(tag.casefold(), tag.casefold() + ".") for tag in tags}
    if "v." in normalized:
        normalized.update(("vi.", "vt."))
    if normalized.intersection(("vi.", "vt.")):
        normalized.add("v.")
    return normalized


def reference_glosses(row):
    result = []
    for line in row.get("translation", "").replace("\\n", "\n").splitlines():
        line = line.strip()
        if not line or line.startswith("["):
            continue
        match = POS.match(line)
        pos = match[1] if match else ""
        meaning = line[match.end():] if match else line
        result.extend((pos, item) for item in gloss_parts(meaning))
    return result


def compatible_pos(source, reference):
    return not reference or bool(pos_codes(source) & pos_codes(reference))


def source_definitions(key, row):
    """Split explicit source pairings. Keep ambiguous pairings as extracted."""
    if key == "zhongkao":
        tags = row["partOfSpeechRaw"].splitlines()
        meanings = row["meaningRaw"].splitlines()
        if len(tags) > 1 and len(tags) == len(meanings):
            normalized = [pos_codes(tag) for tag in tags]
            if all(len(re.findall("[A-Za-z]+", tag)) == 1 and values and CJK.search(gloss)
                   for tag, values, gloss in zip(tags, normalized, meanings)):
                return [(POS_MAP.get(re.search("[A-Za-z]+", tag)[0].lower(), tag.strip()), gloss.strip())
                        for tag, gloss in zip(tags, meanings)], "原 DOC 表格 XML 的词性和释义各行依次对应"
    pairs = []
    split = False
    for pos, gloss in row["definitions"]:
        tags = pos.split(" / ")
        glosses = gloss.split("&")
        if (key == "gaokao" and len(tags) > 1 and len(tags) == len(glosses)
                and all(tag and CJK.search(g) and not re.search(r"[（(【\[]", g) for tag, g in zip(tags, glosses))):
            pairs.extend((tag, g.strip()) for tag, g in zip(tags, glosses))
            split = True
        else:
            pairs.append((pos, gloss))
    return pairs, "原 PDF 词性和释义均用 & 标出同数、同序的配对" if split else ""


def build_references(ecd_path, cmu_path, words):
    if digest(ecd_path) != PINNED["ECDICT"]["sha256"] or digest(cmu_path) != PINNED["CMUdict"]["sha256"]:
        raise ValueError("Reference SHA-256 differs from pinned version")
    compact_keys = {compact(word) for word in words}
    ecd, forms = {}, defaultdict(set)
    with ecd_path.open(encoding="utf-8-sig", newline="") as f:
        for record in csv.DictReader(f):
            key = norm(record["word"])
            if key in words:
                ecd[key] = record
            if key and compact(key) in compact_keys and (" " in key or "-" in key):
                forms[compact(key)].add(record["word"])
    cmu = defaultdict(set)
    with cmu_path.open() as f:
        for line in f:
            word, space, phones = line.partition(" ")
            word = re.sub(r"\(\d+\)$", "", word)
            if not space or word not in words:
                continue
            tokens = [t.rstrip("012") for t in phones.partition("#")[0].split()]
            if tokens and all(t in ARPABET for t in tokens):
                cmu[word].add(segment_key("".join(ARPABET[t] for t in tokens)))
    return ecd, forms, cmu


def ipa_evidence(values, reference, cmu):
    ecdict_forms = {glyphs(v) for v in variants(reference)}
    segment_forms = {segment_key(v) for v in variants(reference)}
    result = []
    for i, group in enumerate(values):
        for entry in group:
            for variant in variants(entry):
                if glyphs(variant) in ecdict_forms:
                    evidence = "ecdict_form_match"
                elif segment_key(variant) in segment_forms:
                    evidence = "ecdict_segment_match"
                elif i != 1 and segment_key(variant) in cmu:
                    evidence = "cmu_us_segment_match"
                else:
                    evidence = "unconfirmed_by_comparator" if ecdict_forms or cmu else "no_reference_form"
                result.append((["US", "UK", "unspecified"][i], variant, evidence))
    return result


def csv_file(path, fields, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as fp:
        writer = csv.writer(fp, lineterminator="\n")
        writer.writerow(fields)
        writer.writerows(rows)


def j(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def source_inputs(archive, audit_zip):
    old = json.loads(base_bytes("reports/vocab-import-r5/VOCAB_MANIFEST.json"))
    archive_sha = digest(archive)
    if archive_sha != "598706276adf366fbabe3c7057f2b180aa806d9060dc87b4c3504101ee86a619":
        raise ValueError("Original ZIP does not match R5")
    with zipfile.ZipFile(archive) as z:
        for entry in old["exams"].values():
            if sha(z.read("sources/" + entry["sourceFile"])) != entry["sourceSha256"]:
                raise ValueError("Original source bytes changed")
    audited = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", BASE, "reports/vocab-import-r5"],
                                      cwd=ROOT, text=True).splitlines()
    for filename in audited:
        if digest(ROOT / filename) != sha(base_bytes(filename)):
            raise ValueError(f"Baseline audit changed: {filename}")
    if audit_zip:
        with zipfile.ZipFile(audit_zip) as z:
            for filename in audited:
                member = filename.removeprefix("reports/")
                if sha(z.read(member)) != digest(ROOT / filename):
                    raise ValueError(f"Audit ZIP differs: {member}")
    return old, {"archiveSha256": archive_sha, "R5AuditZip": "verified" if audit_zip else "absent_using_identical_git_tree",
                 "R5AuditFilesVerified": len(audited), "R5Commit": BASE}


def audit(args):
    manifest, inputs = source_inputs(args.archive, args.audit_zip)
    source = {key: json.loads((BASE_REPORT / f"{key}.occurrences.json").read_bytes()) for key in KEYS}
    original = {key: json.loads(base_bytes(f"data/editions/full/imported/{key}.json")) for key in KEYS}
    for key, records in original.items():
        assert sha(base_bytes(f"data/editions/full/imported/{key}.json")) == manifest["exams"][key]["runtimeSha256"]
    source_location = {(key, loc(row)): row for key, rows in source.items() for row in rows}
    selected = {record[1] for records in original.values() for record in records}
    selected.update(norm(fix["headword"]) for fix in MANUAL.values() if "headword" in fix)
    ecd, forms, cmu = build_references(args.ecdict, args.cmudict, selected)
    corrections, occurrences, heads, meanings, isolated = [], [], [], [], []
    by_index = defaultdict(list)
    edited_heads = set()
    source_fixes = set()
    summary = {}
    for key in KEYS:
        for row in source[key]:
            if row["qualityStatus"] != "excluded":
                by_index[key, row["displayOrder"]].append(row)
            else:
                isolated.append((key, row["sourcePage"], loc(row), "source_row_unrecoverable", row["rawText"]))
        for page in csv.DictReader((BASE_REPORT / "VOCAB_PAGE_AUDIT.csv").open(encoding="utf-8-sig")):
            if page["examSet"] == key:
                for gap in filter(None, page["numberGaps"].split(";")):
                    isolated.append((key, page["page"], "index:" + gap, "source_number_jump_no_visible_row", ""))

    def edit(key, word_id, field, old, new, evidence, at):
        if old != new:
            corrections.append((key, word_id, field, j(old), j(new), evidence, j(at)))
            edited_heads.add((key, word_id))

    args.runtime.mkdir(parents=True, exist_ok=True)
    args.reports.mkdir(parents=True, exist_ok=True)
    for key in KEYS:
        rows = []
        counts = Counter()
        for old in original[key]:
            head, normalized, order, pos, core, expanded, phones, word_id, sense_id = old
            source_rows = by_index[key, order]
            if not source_rows:
                raise ValueError(f"No source rows for {key} {word_id}")
            locations = [loc(row) for row in source_rows]
            proposed = [(loc(row), MANUAL.get(f"{key}:{loc(row)}")) for row in source_rows]
            manual = [(location, fix) for location, fix in proposed if fix]
            quarantines = [(location, fix) for location, fix in manual if fix.get("quarantine")]
            if quarantines:
                if len(quarantines) != len(source_rows):
                    raise ValueError("A whole-card quarantine cannot discard another usable occurrence")
                for location, fix in quarantines:
                    source_fixes.add(f"{key}:{location}")
                    item = source_location[key, location]
                    isolated.append((key, item["sourcePage"], location, "unresolved_headword_meaning_conflict", item["rawText"]))
                    occurrences.append((key, item["sourceFile"], item["sourcePage"], item["sourceIndex"],
                                        location, item["wordRaw"], "", "", "", 0, "quarantined",
                                        j(item["definitions"]), j(item["rawText"])))
                    edit(key, word_id, "quarantined_card", [head, pos, core], None, fix["evidence"], [location])
                heads.append((key, word_id, sense_id, head, normalized, "", j(locations),
                              "source_conflict", "", False, "[]", pos, "source_conflict",
                              j(phones), "[]", "quarantined", j(["unresolved_headword_meaning_conflict"])))
                meanings.append((key, word_id, sense_id, head, pos, core, j(expanded), "source_conflict",
                                 "；".join(fix["evidence"] for _, fix in quarantines), "[]", "", "", "quarantined"))
                counts["headwordCrossChecked"] += 1
                counts["quarantinedHeadwords"] += 1
                continue
            order = len(rows) + 1
            changes = []
            row_defs = []
            for row in source_rows:
                definitions, evidence = source_definitions(key, row)
                row_defs.extend(definitions)
                if evidence:
                    edit(key, word_id, "pos_meaning_pairing", row["definitions"], definitions, evidence, [loc(row)])
                    changes.append(evidence)
            unique_defs = list(dict.fromkeys(row_defs))
            if changes:
                pos, primary = unique_defs[0]
                core = first_gloss(primary)
                expanded = [[p, gloss] for p, gloss in unique_defs if (p, gloss) != (pos, core)]
            for location, fix in manual:
                evidence = fix["evidence"]
                changes.append(evidence)
                source_fixes.add(f"{key}:{location}")
                if "headword" in fix:
                    edit(key, word_id, "headword", head, fix["headword"], evidence, [location])
                    head, normalized = fix["headword"], norm(fix["headword"])
                if "pos" in fix:
                    edit(key, word_id, "part_of_speech", pos, fix["pos"], evidence, [location])
                    pos = fix["pos"]
                if "gloss" in fix:
                    expanded = [list(pair) for pair in
                                dict.fromkeys([tuple(pair) for pair in expanded] + [(old[3], old[4])])]
                    core = fix["gloss"]
                if "coreBasis" in fix:
                    changes.append(fix["coreBasis"])
                if "ipaFrom" in fix or "ipa" in fix:
                    reference = source_location[tuple(fix["ipaFrom"])]["pronunciation"][2] if "ipaFrom" in fix else fix["ipa"]
                    if not reference:
                        raise ValueError(f"Empty source correction: {location}")
                    before = next(r["phoneticRaw"] for r in source_rows if loc(r) == location)
                    edit(key, word_id, "source_ipa", before, reference, evidence, [location])
                    phones = [[], [], [reference]]
            revised = []
            for dialect, group in enumerate(phones):
                values = []
                for entry in group:
                    trustworthy_parts = [v for v in variants(entry) if not is_fragment(v)]
                    if len(trustworthy_parts) != len(variants(entry)):
                        isolated.append((key, "", j(locations), "incomplete_ipa_variant", entry))
                        edit(key, word_id, "ipa_fragment", entry, "；".join(trustworthy_parts),
                             "源注音为带缺位连字符的残片，无法作为独立完整读法", locations)
                        if trustworthy_parts:
                            values.append("；".join(trustworthy_parts))
                    else:
                        values.append(entry)
                revised.append(list(dict.fromkeys(values)))
            phones = revised
            match = ecd.get(normalized, {})
            entries = reference_glosses(match) if match else []
            supported = []
            candidates = list(dict.fromkeys(
                (p, gloss) for p, original_gloss in [(pos, core), *expanded] for gloss in gloss_parts(original_gloss)
            ))
            for priority, (ref_pos, ref_gloss) in enumerate(entries, 1):
                supported.extend((priority, p, gloss) for p, gloss in candidates
                                 if gloss == ref_gloss and compatible_pos(p, ref_pos))
            supported = list(dict.fromkeys(supported))
            if SPECIALTY.match(core) and not any(gloss == core for _, _, gloss in supported):
                general = next(((p, g) for _, p, g in supported
                                if p and compatible_pos(pos, p) and not SPECIALTY.match(g)), None)
                if general:
                    expanded = [list(pair) for pair in dict.fromkeys([(pos, core), *map(tuple, expanded)])]
                    pos, core = general
                    changes.append("原释义含前置领域标记；优先呈现字典同词性准确匹配的通用源义，频率未证实")
            order_under_review = any((p, gloss) != (pos, core) for p, gloss in candidates)
            core_status = "dictionary_supported" if any(p == pos and g in gloss_parts(core) for _, p, g in supported) else "manual_source_evidence" if manual else "needs_semantic_review"
            pos_status = ("source_and_dictionary_match" if any(compatible_pos(pos, ref_pos) and ref_pos for ref_pos, _ in entries)
                          else "source_pos_only" if pos else "missing_pos")
            word_status = ("manual_source_match" if manual else "reference_exact" if match or normalized in cmu else "source_only")
            spacing = sorted(v for v in forms.get(compact(normalized), ()) if norm(v) != normalized)
            phone_checks = ipa_evidence(phones, match.get("phonetic", ""), cmu.get(normalized, ()))
            unresolved = []
            if word_status == "source_only":
                unresolved.append("word_reference_not_exact")
            if spacing:
                unresolved.append("alternate_spacing_reference")
            if not manual and any(any(h in row["extractionIssues"] for h in HAZARDS) and "encoding_ligature_recovered" not in row["extractionIssues"]
                                  for row in source_rows):
                unresolved.append("raw_spelling_or_annotation_requires_review")
            if pos_status != "source_and_dictionary_match":
                unresolved.append(pos_status)
            if not phone_checks:
                unresolved.append("missing_pronunciation")
            elif any(v[2] in ("no_reference_form", "unconfirmed_by_comparator") for v in phone_checks):
                unresolved.append("phonetic_reference_difference")
            if core_status == "needs_semantic_review":
                unresolved.append(core_status)
            if order_under_review:
                unresolved.append("sense_priority_requires_editorial_judgment")
            # Only explicitly adjudicated records can claim an editorial result.
            adjudicated = any(fix.get("editorial") for _, fix in manual)
            if adjudicated and (not valid_head(head) or not pos or not core or not any(phones)):
                raise ValueError(f"Incomplete explicitly reviewed card: {key} {head}")
            corroborated = (not unresolved and len(candidates) == 1 and core_status == "dictionary_supported"
                            and bool(phone_checks) and all(v[2] == "ecdict_form_match" for v in phone_checks))
            review_status = ("editorial_verified" if adjudicated else
                             "machine_corroborated" if corroborated else "pending_editorial")
            counts["machineCorroborated"] += corroborated and not adjudicated
            counts["editorialCompleted"] += adjudicated
            if adjudicated:
                unresolved = []
            counts["headwordCrossChecked"] += 1
            counts["exactReference"] += bool(match or normalized in cmu)
            counts["manualSourceCases"] += bool(manual)
            counts["posConcordant"] += pos_status == "source_and_dictionary_match"
            counts["phoneticsAllComparedMatch"] += bool(phone_checks) and all(x[2].endswith("_match") for x in phone_checks)
            counts["coreDictionarySupported"] += core_status == "dictionary_supported"
            counts["headword"] += bool(head)
            counts["pos"] += bool(pos)
            counts["meaning"] += bool(core)
            counts["anyPhonetic"] += any(phones)
            counts["explicitUs"] += bool(phones[0])
            counts["explicitUk"] += bool(phones[1])
            counts.update("needs:" + value for value in unresolved)
            if (pos, core) != (old[3], old[4]):
                evidence = "；".join(dict.fromkeys(changes))
                edit(key, word_id, "selected_core", [old[3], old[4]], [pos, core], evidence, locations)
                sense_id = stable_id(word_id, pos, core)
            expanded = [list(pair) for pair in dict.fromkeys(map(tuple, expanded)) if pair != (pos, core)]
            prior = [[old[3], old[4], old[8]]] if sense_id != old[8] else []
            out = [head, normalized, order, pos, core, expanded, phones, word_id, sense_id]
            if prior:
                out.append(prior)
            rows.append(out)
            heads.append((key, word_id, sense_id, head, normalized, order, j(locations), word_status,
                          match.get("word", ""), bool(normalized in cmu), j(spacing), pos, pos_status,
                          j(phones), j(phone_checks), review_status, j(unresolved)))
            basis = ("原件复核有据" if manual else "来源＋ECDICT 同形义项确切比对" if supported else
                     "暂保留原资料释义，缺少可证明优先级的义项证据")
            if changes:
                basis += "；" + "；".join(dict.fromkeys(changes))
            meanings.append((key, word_id, sense_id, head, pos, core, j(expanded), core_status, basis,
                             j(supported), match.get("bnc", ""), match.get("frq", ""), review_status))
            for item in source_rows:
                occurrences.append((key, item["sourceFile"], item["sourcePage"], item["sourceIndex"],
                                    loc(item), item["headword"], word_id, sense_id, order, len(source_rows),
                                    "mapped", j(item["definitions"]), j(item["rawText"])))
        for item in source[key]:
            if item["qualityStatus"] == "excluded":
                occurrences.append((key, item["sourceFile"], item["sourcePage"], item["sourceIndex"],
                                    loc(item), item["wordRaw"], "", "", "", 0, "quarantined", j(item["definitions"]),
                                    j(item["rawText"])))
        output = args.runtime / f"{key}.json"
        write_json(output, rows, records=True)
        counts["originalRows"] = len(source[key])
        counts["runtimeHeadwords"] = len(rows)
        counts["editorialCompleted"] += 0
        counts["correctionEvents"] = sum(k == key for k, *_ in corrections)
        counts["correctedHeadwords"] = sum(k == key for k, _ in edited_heads)
        summary[key] = {**dict(sorted(counts.items())), "runtimeSha256": digest(output)}
    if source_fixes != set(MANUAL):
        raise ValueError(f"Unapplied evidence rows: {set(MANUAL) - source_fixes}")
    destination = args.reports
    csv_file(destination / "HEADWORD_AUDIT.csv", "exam wordId senseId word normalizedWord displayOrder sourceLocations headwordCheck ecdict cmu spellingVariants pos posCheck pronunciations phoneticEvidence reviewStatus pending".split(), heads)
    csv_file(destination / "CORE_MEANING_AUDIT.csv", "exam wordId senseId word pos coreMeaning otherMeanings meaningCheck basis dictionaryMatches bncWordRank frqWordRank reviewStatus".split(), meanings)
    csv_file(destination / "OCCURRENCE_MAPPING.csv", "exam file page index location sourceHeadword wordId senseId displayOrder groupSize status originalDefinitions rawText".split(), occurrences)
    csv_file(destination / "CORRECTIONS.csv", "exam wordId field previous current evidence sourceLocations".split(), corrections)
    csv_file(destination / "QUARANTINE.csv", "exam page location reason raw".split(), [(*row[:4], j(row[4])) for row in isolated])
    files = {f"../../data/editions/full/imported/{k}.json": digest(args.runtime / f"{k}.json") for k in KEYS}
    files.update({p.name: digest(p) for p in sorted(destination.iterdir())
                  if p.is_file() and p.name not in {"SHA256SUMS.txt", "VOCAB_QUALITY_MANIFEST.json"}})
    status = {"version": "r5.1-quality-2026-12-05", "releaseReady": False,
              "blockers": ["pending_full_editorial_review", "unresolved_field_conflicts", "sense_priority_not_fully_evidenced"],
              "inputs": inputs, "references": PINNED, "exams": summary,
              "confirmedRepairEvents": len(corrections), "correctedHeadwords": len(edited_heads),
              "sourceRowsChecked": len(occurrences), "runtimeHeadwordsChecked": len(heads),
              "manualSourceEvidenceRows": len(source_fixes), "sha256": files}
    write_json(destination / "VOCAB_QUALITY_MANIFEST.json", status)
    files["VOCAB_QUALITY_MANIFEST.json"] = digest(destination / "VOCAB_QUALITY_MANIFEST.json")
    (destination / "SHA256SUMS.txt").write_text("".join(f"{value}  {name}\n" for name, value in sorted(files.items())))
    print(j(status))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--audit-zip", type=Path)
    parser.add_argument("--ecdict", type=Path, required=True)
    parser.add_argument("--cmudict", type=Path, required=True)
    parser.add_argument("--runtime", type=Path, default=RUNTIME)
    parser.add_argument("--reports", type=Path, default=REPORT)
    audit(parser.parse_args())


if __name__ == "__main__":
    main()

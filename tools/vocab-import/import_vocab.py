#!/usr/bin/env python3
"""Rebuild traceable exam dictionaries and audit reports from the approved archive."""
import argparse
import csv
import hashlib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

from extract import SOURCES, extract_all, unpack

VERSION = "r5-source-2026-12-05"
# One Calibri subset uses ligature CIDs without ToUnicode mappings. Verified
# visually on CET4 pages 1 (ti), 2 (ft), 17 (fj) and 20 (tf), at 300 dpi.
CET4_LIGATURES = {"322": "fj", "332": "ft", "414": "tf", "415": "ti"}
SEEDS = dict(zhongkao=0xf851d2a3, gaokao=0x109afcf1, cet4=0x542bd203,
             cet6=0xc6e2445d, kaoyan=0xb2497ffd)
POS_MAP = {
    "a": "adj.", "adj": "adj.", "ad": "adv.", "adv": "adv.",
    "n": "n.", "v": "v.", "vi": "vi.", "vt": "vt.", "prep": "prep.",
    "conj": "conj.", "pron": "pron.", "num": "num.", "art": "art.",
    "int": "interj.", "interj": "interj.", "inter": "interj.", "aux": "aux.",
    "modal": "modal.", "abbr": "abbr.", "det": "det.", "phr": "phr.",
    "phrase": "phr.", "pl": "pl.", "pref": "pref.", "suf": "suf.", "symb": "symb.",
}
POS_TOKEN = re.compile(r"(?<![A-Za-z0-9])(" + "|".join(sorted(POS_MAP, key=lambda s: -len(s))) + r")\s*\.", re.I)
CJK = re.compile(r"[\u3400-\u9fff]")
GARBLED = re.compile(r"\(cid:\d+\)|\ufffd|[\ue000-\uf8ff]|#VALUE!", re.I)
# Image/source comparisons only. Keep the source values in the audit; suppress mismatched IPA in UI.
SUPPRESS_IPA = {("gaokao", 0), ("gaokao", 23), ("gaokao", 588)}
WORD = re.compile(r"[^\W\d_][^\W_]*(?:(?:[.\-’' /+&]+)[^\W_]+)*[.]?\Z", re.UNICODE)


def clean(text):
    return " ".join(text.split())


def headword(raw):
    """Remove source annotations; leave separate word-form entries independent."""
    text = unicodedata.normalize("NFC", raw).translate(str.maketrans(
        {"（": "(", "）": ")", "ａ": "a", "Ａ": "A", "＝": "=", "’": "'", "－": "-"}))
    text = re.sub(r"\s*\n\s*", "", text).strip()
    text = re.split(r'[=“”*]', text, maxsplit=1)[0].strip()
    if "(" in text:
        if text.startswith(("a(an)", "A(AN)")):
            return "a / an"
        if re.fullmatch(r"[A-Za-z]+\([a-z]\)", text):
            return text
        text = text.partition("(")[0].strip()
    return re.sub(r"\s*/\s*", " / ", clean(text))


def valid_head(word):
    simple = word.replace("(s)", "").replace("(e)", "")
    return bool(WORD.fullmatch(simple) and not CJK.search(simple) and not GARBLED.search(simple))


def definitions(text, pos_field):
    text = re.sub(r"[ \t]*\n[ \t]*", "", text).strip()
    # Keep separators within brackets, such as (with/in), and never guess missing POS.
    matches = []
    depth = 0
    tokens = iter(POS_TOKEN.finditer(text))
    match = next(tokens, None)
    for i, char in enumerate(text):
        if match and i == match.start():
            if not depth:
                matches.append(match)
            match = next(tokens, None)
        if char in "([（【":
            depth += 1
        elif char in ")]）】":
            depth = max(0, depth - 1)
    external = tuple(dict.fromkeys(
        POS_MAP[p.lower()] for p in re.findall(r"[A-Za-z]+", pos_field) if p.lower() in POS_MAP))
    result = []
    if external:
        return [(" / ".join(external), text)] if CJK.search(text) else []
    pending = []
    before = text[:matches[0].start()] if matches else text
    if CJK.search(before) and not GARBLED.search(before):
        result.append(("", before.strip(" &/;；")))
    for i, tag in enumerate(matches):
        pending.append(POS_MAP[tag[1].lower()])
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        meaning = text[tag.end():end].strip(" &/;；\t")
        if CJK.search(meaning) and not GARBLED.search(meaning):
            result.append((" / ".join(dict.fromkeys(pending)), meaning))
            pending.clear()
    return result


def first_gloss(text):
    depth = 0
    for i, char in enumerate(text):
        if char in "([（【":
            depth += 1
        elif char in ")]）】":
            depth = max(0, depth - 1)
        elif char in ";；" and depth == 0 and CJK.search(text[:i]):
            return text[:i].strip()
    return text


def ipa_fields(raw):
    text = clean(raw).strip("/[] ").strip()
    if not text or GARBLED.search(text) or CJK.search(text) or text in ("-", "—", "."):
        return ("", "", "")
    split = re.split(r"\(\s*(US|UK)\s*\)", text, flags=re.I)
    labels = {"US": "", "UK": ""}
    unknown = split[0].strip(" ;；,/[]")
    for label, ipa in zip(split[1::2], split[2::2]):
        labels[label.upper()] = ipa.strip(" ;；,/[]")
    return labels["US"], labels["UK"], unknown


def shuffled(items, seed):
    # xorshift32 + Fisher–Yates. A lexical starting list keeps the shuffle
    # independent of extraction/process enumeration.
    result = sorted(items)
    value = seed
    for i in range(len(result) - 1, 0, -1):
        value ^= (value << 13) & 0xffffffff
        value ^= value >> 17
        value ^= (value << 5) & 0xffffffff
        j = value % (i + 1)
        result[i], result[j] = result[j], result[i]
    return result


def write_json(path, value, records=False):
    if records:
        text = "[\n" + ",\n".join("  " + json.dumps(item, ensure_ascii=False, separators=(",", ":"))
                                   for item in value) + "\n]\n"
    else:
        text = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    path.write_text(text, encoding="utf-8")


def write_csv(path, columns, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as fp:
        writer = csv.DictWriter(fp, fieldnames=columns, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def normalize_book(key, raw, audit, duplicates):
    by_word = defaultdict(list)
    for row in raw["rows"]:
        issues = row["extractionIssues"]
        word = headword(row["wordRaw"])
        if not valid_head(word):
            issues.append("unresolved_headword")
            word = ""
        defs = definitions(row["meaningRaw"], row["partOfSpeechRaw"])
        if not defs:
            issues.append("unresolved_meaning")
        if defs and not any(pos for pos, _ in defs):
            issues.append("source_pos_unspecified")
        if len(defs) > 1 or (defs and first_gloss(defs[0][1]) != defs[0][1]):
            issues.append("core_priority_unverified")
        if ("(" in row["wordRaw"] and not row["wordRaw"].strip().endswith(")") or
                "“" in row["wordRaw"] or GARBLED.search(row["rawText"])):
            issues.append("source_spelling_or_annotation_review")
        if key == "gaokao" and (word in ("MiddleEast", "rollerskatingn", "sideroad", "f") or
                                re.search(r"accommod\s*\n\s*nation", row["wordRaw"])):
            issues.append("suspect_spelling_in_source")
        if (key, row["sourceIndex"]) in SUPPRESS_IPA:
            issues.append("source_pronunciation_mismatch")
        if key == "kaoyan" and row["sourcePage"] == 91 and word == "upgrade":
            issues.append("layout_ipa_review")
        ipa_text = row["phoneticRaw"]
        if key == "cet4":
            ipa_text = re.sub(r"\(cid:(322|332|414|415)\)", lambda m: CET4_LIGATURES[m[1]], ipa_text)
            if ipa_text != row["phoneticRaw"]:
                issues.append("encoding_ligature_recovered")
        pronunciation = ipa_fields(ipa_text)
        if not any(pronunciation) and row["phoneticRaw"].strip():
            issues.append("unusable_source_ipa")
        if "source_pronunciation_mismatch" in issues or "layout_ipa_review" in issues:
            pronunciation = ("", "", "")
        row.update(normalizedWord=word.casefold(), headword=word, definitions=defs,
                   pronunciation=pronunciation, qualityStatus="review" if issues else "source_parsed")
        row["sourceFile"] = SOURCES[key][0]
        if word and not defs:
            row["qualityStatus"] = "excluded"
        if word:
            by_word[word.casefold()].append(row)

    records = []
    for normalized in shuffled(by_word, SEEDS[key]):
        occurrences = by_word[normalized]
        defs = list(dict.fromkeys(item for row in occurrences for item in row["definitions"]))
        if not defs:
            for row in occurrences:
                row["qualityStatus"] = "excluded"
            continue
        pronunciation = [list(dict.fromkeys(value for row in occurrences
                         if (value := row["pronunciation"][i]))) for i in range(3)]
        primary_pos, primary = defs[0]
        first = first_gloss(primary)
        extended = [[pos, text] for pos, text in defs if text != first or pos != primary_pos]
        identity = json.dumps([primary_pos, first], ensure_ascii=False, separators=(",", ":"))
        sense_number = int(hashlib.sha256(identity.encode()).hexdigest()[:16], 16) + 100
        word_id = (f"w_{normalized}" if re.fullmatch(r"[a-z0-9]+", normalized) else
                   "w_import_" + hashlib.sha256(normalized.encode()).hexdigest()[:20])
        record = [occurrences[0]["headword"], normalized, len(records) + 1,
                  primary_pos, first, extended, pronunciation, word_id, f"{word_id}.s{sense_number}"]
        records.append(record)
        if len(occurrences) > 1:
            duplicates.append(dict(examSet=key, normalizedWord=normalized, occurrences=len(occurrences),
                                   merged=len(occurrences)-1, distinctDefinitions=len(defs),
                                   sourceLocations=json.dumps([[r["sourcePage"], r["sourceIndex"], r["sourceLocation"]]
                                                               for r in occurrences], ensure_ascii=False)))
        for row in occurrences:
            row.update(displayOrder=record[2], wordId=word_id, senseId=record[8])

    for row in raw["rows"]:
        if "displayOrder" not in row:
            row["qualityStatus"] = "excluded"
        if row["extractionIssues"]:
            audit.append(dict(examSet=key, sourcePage=row["sourcePage"], sourceIndex=row["sourceIndex"],
                              sourceLocation=row["sourceLocation"], wordRaw=row["wordRaw"].replace("\n", "\\n"),
                              issues=";".join(row["extractionIssues"]), qualityStatus=row["qualityStatus"],
                              rawText=json.dumps(row["rawText"], ensure_ascii=False)))
    return records


def summarize(key, raw, records):
    rows, pages = raw["rows"], raw["pages"]
    learnable = sum(row["qualityStatus"] != "excluded" and "displayOrder" in row for row in rows)
    by_page = Counter(row["sourcePage"] for row in rows if "displayOrder" not in row)
    number_gaps = [idx for page in pages for idx in page["numberGaps"]]
    return dict(sourceFile=SOURCES[key][0], sourceSha256=SOURCES[key][1], seed=SEEDS[key],
                pages=len(pages), observed=len(rows), uniqueNormalized=len({r["normalizedWord"] for r in rows if r["normalizedWord"]}),
                usableHeadwords=len(records), duplicateOccurrences=learnable-len(records),
                mergedOccurrences=learnable-len(records),
                mergeGroups=sum(n>1 for n in Counter(r["displayOrder"] for r in rows if r["qualityStatus"] != "excluded" and "displayOrder" in r).values()),
                excluded=len(rows)-learnable, ocrUncertain=0,
                layoutIpaUncertain=sum("layout_ipa_review" in r["extractionIssues"] for r in rows),
                gaps=number_gaps, numberingAnomalies=[idx for page in pages for idx in page["numberAnomalies"]],
                incompletePages=[pi for pi, n in sorted(by_page.items()) if n],
                reviewRows=sum(any(not issue.endswith("_recovered") for issue in row["extractionIssues"]) for row in rows),
                encodingRecovered=sum("encoding_ligature_recovered" in row["extractionIssues"] for row in rows),
                completeFields=dict(headword=sum(bool(r["normalizedWord"]) for r in rows),
                                    meaning=sum(bool(r["definitions"]) for r in rows),
                                    pos=sum(any(p for p, _ in r["definitions"]) for r in rows),
                                    anyPhonetic=sum(any(r["pronunciation"]) for r in rows),
                                    us=sum(bool(r["pronunciation"][0]) for r in rows),
                                    uk=sum(bool(r["pronunciation"][1]) for r in rows)))


def report(metadata):
    titles = dict(zhongkao="中考", gaokao="高考", cet4="四级", cet6="六级", kaoyan="考研")
    lines = [
        "# VocabLab R5 五套考试词库导入报告",
        "",
        f"版本 `{VERSION}`。以用户提供并授权项目使用的压缩包内五份文件为唯一词汇基准。这里的完整性指源文件可见记录与导入产物的对应关系。",
        "",
        "## 原始记录及交付数量",
        "",
        "| 词书 | 审计页数 | 可见原始行 | 唯一规范词头 | 入库词头 | 套内重复行 | 合并行（组） | OCR 待定 | 版式音标待定 | 可见未入库 | 源编号缺口 |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for key, s in metadata.items():
        lines.append(f'| {titles[key]} | {s["pages"]} | {s["observed"]} | {s["uniqueNormalized"]} | '
                     f'{s["usableHeadwords"]} | {s["duplicateOccurrences"]} | {s["mergedOccurrences"]} '
                     f'（{s["mergeGroups"]}） | {s["ocrUncertain"]} | {s["layoutIpaUncertain"]} | '
                     f'{s["excluded"]} | {len(s["gaps"])} |')
    total = lambda field: sum(s[field] for s in metadata.values())
    lines.extend([
        "",
        f'共审计 {total("pages"):,} 个页面与 {total("observed"):,} 条可见记录。五书独立可学词头共 {total("usableHeadwords"):,} 个，含跨书重复。',
        "套内重复行数为每组出现次数减一。缺少原编号的不可见位置单列，未计为实际原始行。",
        "",
        "## 字段完整率",
        "",
        "分母为该书的全部可见原始行。音标字段统计可显示的源注音，未明示口音的值只计入「任一音标」。",
        "",
        "| 词书 | 词头 | 释义 | 可识别词性 | 任一音标 | 明示美式 | 明示英式 |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ])
    for key, s in metadata.items():
        fields = [f'{v:,} ({v/s["observed"]:.2%})' for v in s["completeFields"].values()]
        lines.append(f'| {titles[key]} | ' + " | ".join(fields) + " |")
    lines.extend([
        "",
        "## 提取审计与待复核",
        "",
        "- 中考 DOC 读取 LibreOffice 转出的 DOCX 表格 XML，再以 PDF 渲染序号定位页。原 DOC 的文档属性记录 58 页，56 个审核页为本地重分页结果，逐条可以按原编号定位，页码标为派生页。转换字体缺字时直接回取 XML，未用渲染值替代原释义。",
        "- 高考 PDF 第 1–116 页共 3,931 个带编号的可见行，第 117–120 页共 140 个无编号附录条目。第 120 页无上边框的第一行经画面核验补回 ago 与 aim，第 118、120 页另修复串列字形。编号 589、1322、1341、1354、2322 在原有页面上直接跳过。第 27 页 889 和第 36 页 1205 的词头与音标印为 `#VALUE!`，原释义可读但无法确定英文词头，因此两行隔离。",
        "- 四级的 59 条音标含 Calibri 子集的四种无 Unicode 映射连字。依据第 1、2、17、20 页的高分辨率渲染确认 ti、ft、fj、tf 映射，保留原字符编码文本。未将 OCR 猜测写入正式词条。",
        "- 考研 PDF 无原始序号，以页码和行位定位。第 91 页 upgrade 的错位三栏已经核对拼合，音标仍留待复核，词头、词性和释义可用。六级逐页表格编号连续。",
        "- 待复核 CSV 同时记录已修复版式问题、原件拼写疑点和待审核核心义优先级。优先级暂按原资料中首个可识别释义，展开保留其他释义和被截取的完整原义。四级、六级和考研中未明示英美口音的音标只显示为「原资料音标」。缺失例句及不明字段按缺失处理。",
        "",
        "## 可追溯性与校验",
        "",
        "- 五份原件内容 SHA-256、独立随机种子、统计值及正式数据 SHA-256 均在 VOCAB_MANIFEST.json。SHA256SUMS.txt 的相对路径基于 data/editions/full/imported。",
        "- 五份 occurrences.json 保存原文本、源页与原编号或行位、规范词头、释义、状态和可学习记录映射。运行时文件只包含展示和学习所需字段，审计资料留在 reports。",
        "- `verify_vocab.py` 逐书核对收支、来源定位、重复数、配对释义与音标、ID、排序与校验和。应用回归、构建和浏览器实测见 [R5 工程交接](../../docs/R5_HANDOFF.md)。",
    ])
    return "\n".join(lines) + "\n"

def build(work, output, reports):
    output.mkdir(parents=True, exist_ok=True)
    reports.mkdir(parents=True, exist_ok=True)
    metadata, page_rows, duplicates, audit = {}, [], [], []
    for key in SOURCES:
        raw = json.loads((work / f"{key}.extracted.json").read_text(encoding="utf-8"))
        records = normalize_book(key, raw, audit, duplicates)
        stats = summarize(key, raw, records)
        metadata[key] = stats
        for page in raw["pages"]:
            page_rows.append(dict(examSet=key, **{k: page[k] for k in ("page", "method", "notes", "observed")},
                                  numberGaps=";".join(map(str, page["numberGaps"])),
                                  numberAnomalies=";".join(map(str, page["numberAnomalies"])),
                                  excluded=sum(r["sourcePage"] == page["page"] and r["qualityStatus"] == "excluded"
                                               for r in raw["rows"])))
        write_json(reports / f"{key}.occurrences.json", raw["rows"], records=True)
        write_json(output / f"{key}.json", records, records=True)
        stats["runtimeSha256"] = hashlib.sha256((output / f"{key}.json").read_bytes()).hexdigest()
    for page in page_rows:
        for idx in filter(None, page["numberGaps"].split(";")):
            audit.append(dict(examSet=page["examSet"], sourcePage=page["page"], sourceIndex=idx,
                              sourceLocation=f"gap-before-next-row:{idx}", wordRaw="",
                              issues="source_number_gap_no_visible_row", qualityStatus="unresolved", rawText=""))
    write_csv(reports / "VOCAB_UNCERTAIN.csv",
              ("examSet", "sourcePage", "sourceIndex", "sourceLocation", "wordRaw", "issues", "qualityStatus", "rawText"), audit)
    write_csv(reports / "VOCAB_DUPLICATES.csv",
              ("examSet", "normalizedWord", "occurrences", "merged", "distinctDefinitions", "sourceLocations"), duplicates)
    write_csv(reports / "VOCAB_PAGE_AUDIT.csv",
              ("examSet", "page", "method", "observed", "excluded", "numberGaps", "numberAnomalies", "notes"), page_rows)
    write_json(reports / "VOCAB_MANIFEST.json", dict(version=VERSION, shuffle="xorshift32-fisher-yates-v1", exams=metadata))
    (reports / "SHA256SUMS.txt").write_text(
        "".join(f'{metadata[key]["runtimeSha256"]}  {key}.json\n' for key in SOURCES), encoding="utf-8")
    (reports / "VOCAB_IMPORT_REPORT.md").write_text(report(metadata), encoding="utf-8")
    for key, stats in metadata.items():
        print(key, stats)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive", type=Path)
    p.add_argument("--work", type=Path, required=True, help="Dedicated scratch directory, outside the product")
    p.add_argument("--runtime", type=Path, default=Path("data/editions/full/imported"))
    p.add_argument("--reports", type=Path, default=Path("reports/vocab-import-r5"))
    p.add_argument("--reuse-extract", action="store_true", help="Rebuild from a previous full extraction in --work")
    args = p.parse_args()
    work = args.work.resolve()
    work.mkdir(parents=True, exist_ok=True)
    if not args.reuse_extract:
        unpack(args.archive, work)
        extract_all(work)
    build(work, args.runtime, args.reports)


if __name__ == "__main__":
    main()

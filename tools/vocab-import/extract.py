"""Read the supplied archive without altering it. Export every observed source row."""
import hashlib
import json
import re
import subprocess
import zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

import pdfplumber

SOURCES = {
    "zhongkao": ("01_middle_school_中考英语大纲1600词汇.doc", "0e7a94cec4e2cd30816cef25abd8bf0cabe8f84725ec66d0ade22603af67c13d"),
    "gaokao": ("02_high_school_高考大纲词3500个（乱序版）.pdf", "bb893a155b95300389b7d51ae4a1fdb51385445f1fb042e8983c8d2eb6b5cb71"),
    "cet4": ("03_CET4_大学英语四级词汇完整带音标.pdf", "70a1121fdd0cea2a3ae425c41b800e7dca3e8964f1e337ece9264de95608caeb"),
    "cet6": ("04_CET6_大学英语六级词汇完整版带音标.pdf", "a679b421c2f785213858feb2174251c8be0d3bbe2901849190461c88864b358a"),
    "kaoyan": ("05_postgraduate_考研英语词汇乱序版.pdf", "b97f2fbbf2a8a98d04d65ba371bf874b8963aeb554b911524bda1ba55b60f111"),
}

NUMBER = re.compile(r"[0-9]+")
POS = r"(?:adj|adv|prep|pron|conj|num|art|int(?:erj)?|aux|modal|abbr|det|phr|vt|vi|ad|[anv])"
APPENDIX_POS = re.compile(rf"({POS}\s*\.?)(?:\s*[&/.]\s*{POS}\s*\.?)*\s*[/&]?\s*\Z", re.I)
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def unpack(archive, work):
    with zipfile.ZipFile(archive) as source:
        for filename, expected in SOURCES.values():
            original = source.read(f"sources/{filename}")
            if hashlib.sha256(original).hexdigest() != expected:
                raise ValueError(f"Source checksum mismatch: {filename}")
            (work / filename).write_bytes(original)


def occurrence(page, index, head, ipa, pos, definition, raw, method, location, issues=()):
    return dict(sourcePage=page, sourceIndex=index, sourceLocation=location,
                wordRaw=head, phoneticRaw=ipa, partOfSpeechRaw=pos, meaningRaw=definition,
                rawText="\t".join(raw), method=method, extractionIssues=list(issues))


def grid_rows(grids):
    for table in grids:
        for row in table.extract():
            yield [cell or "" for cell in row]


def outside_grid(page, grids):
    text = []
    for char in page.chars:
        x = (char["x0"] + char["x1"]) / 2
        y = (char["top"] + char["bottom"]) / 2
        if not char["text"].isspace() and not any(
                x0 - 1 <= x <= x1 + 1 and y0 - 1 <= y <= y1 + 1
                for x0, y0, x1, y1 in (grid.bbox for grid in grids)):
            text.append(char["text"])
    return "".join(text)


def add_number_audit(rows, pages):
    numbered = [row for row in rows if row["sourceIndex"] is not None]
    last = None
    for row in numbered:
        index = row["sourceIndex"]
        page = pages[row["sourcePage"] - 1]
        if last is not None and index > last + 1:
            page["numberGaps"].extend(range(last + 1, index))
        if last is not None and index <= last:
            page["numberAnomalies"].append(index)
        last = index


def page_info(number, status, notes=""):
    return dict(page=number, method=status, notes=notes, numberGaps=[], numberAnomalies=[])


def middle_school(path, work):
    for fmt in ("pdf", "docx"):
        subprocess.run(["soffice", f"-env:UserInstallation={ (work / 'lo-profile').as_uri() }",
                        "--headless", "--convert-to", fmt, "--outdir", str(work), str(path)], check=True)
    with zipfile.ZipFile(path.with_suffix(".docx")) as doc:
        root = ET.fromstring(doc.read("word/document.xml"))
    rows = []
    for row in root.findall("w:body/w:tbl/w:tr", NS):
        cells = ["\n".join("".join(n.text or "" for n in p.findall(".//w:t", NS))
                            for p in c.findall("w:p", NS)) for c in row.findall("w:tc", NS)]
        if len(cells) == 4 and cells[2] != "词性":
            rows.append(cells)
    locations = {}
    pages = []
    with pdfplumber.open(path.with_suffix(".pdf")) as pdf:
        for page in pdf.pages:
            ids = [int(r[0]) for r in grid_rows(page.find_tables()) if len(r) == 4 and NUMBER.fullmatch(r[0].strip())]
            for idx in ids:
                if idx in locations:
                    raise ValueError(f"DOC render contains duplicate index {idx}")
                locations[idx] = page.page_number
            if not ids and page.page_number != 1:
                raise ValueError(f"Unexpected text-free DOC render page {page.page_number}")
            pages.append(page_info(page.page_number, "docx-xml+libreoffice-render" if ids else "cover",
                                   "LibreOffice 重分页；原 DOC 物理页与转换页不一定相同"))
    if set(locations) != set(range(1, len(rows) + 1)):
        raise ValueError("DOC XML rows do not match rendered numbering")
    result = []
    for i, cells in enumerate(rows, 1):
        head, separator, ipa = cells[1].partition("/[")
        result.append(occurrence(locations[i], i, head, separator + ipa, cells[2], cells[3],
                                 [str(i), *cells[1:]], "docx-xml+libreoffice-render", f"index:{i}"))
    return result, pages


def appendix_head(raw):
    # A linebreak inside an English spelling is wrapping within a narrow table cell.
    # A break before a POS label is a field separator.
    value = re.sub(rf"\n(?={POS}(?:\.|\s|$))", " ", raw.strip(), flags=re.I).replace("\n", "")
    match = APPENDIX_POS.search(value)
    if match and match.start() > 0 and (value[match.start()-1].isspace() or "." in match[0]):
        return value[:match.start()].strip(), match[0].strip()
    return value, ""


def extract_appendix(cells, page, row_num, groups):
    if any(c.startswith("Group ") for c in cells):
        groups[:] = [cells[0], cells[3]]
        return []
    result = []
    for idx, (head, meaning) in enumerate(((cells[0], cells[2]), (cells[3], cells[4]))):
        if not head.strip() and not meaning.strip():
            continue
        word, pos = appendix_head(head)
        issues = []
        # These overprinted cells are verified against the page image and OCR probe.
        repairs = {"vact.quisition\nn.": ("acquisition", "n."), "nai.rport n.": ("airport", "n."),
                   ".\nalongside\nadv./prep.": ("alongside", "adv./prep."),
                   "agriculture\nn&adj": ("agriculture", "n. & adj."),
                   "airspace\nnn.": ("airspace", "n.")}
        if head in repairs:
            word, pos = repairs[head]
            issues.append("layout_overlap_recovered")
        result.append(occurrence(page, None, word, "", pos, meaning, [head, meaning], "pdf-appendix-table",
                                 f"{groups[idx]}:row:{row_num}:column:{idx+1}", issues))
    return result


def numbered_pdf(path, key):
    result, pages = [], []
    groups = ["Group 15", "Group 16"]
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            grids = page.find_tables()
            page_rows = list(grid_rows(grids))
            page_number = page.page_number
            extra = outside_grid(page, grids)
            permitted = (
                key == "cet6" and extra == f"第{page_number}页共{len(pdf.pages)}页" or
                key == "gaokao" and page_number == 120 and extra == "agoadv.以前aimn.&v.目的；瞄准&计划；瞄准；针对"
            )
            if extra and not permitted:
                raise ValueError(f"Unassigned text {path.name} page {page_number}: {extra}")
            if key == "cet4" and any(
                c["text"].startswith("(cid:") and c["fontname"] != "PKCBJO+Calibri" for c in page.chars
            ):
                raise ValueError(f"Unexpected unmapped font {path.name} page {page_number}")
            if not page_rows:
                raise ValueError(f"Missing table {path.name} page {page_number}")
            appendix = False
            if key == "gaokao" and page_number == 120:
                # The first continued row has no enclosing top line on this page.
                # The grid finder starts at the next row, so use that grid's column boundaries.
                grid = grids[0]
                cells = [page.crop((left, 70, right, grid.bbox[1])).extract_text() or ""
                         for left, _, right, _ in grid.rows[0].cells]
                recovered = extract_appendix(cells, page_number, 0, groups)
                if [row["wordRaw"] for row in recovered] != ["ago", "aim"]:
                    raise ValueError("Appendix top-row recovery differs from reviewed page")
                for row in recovered:
                    row["extractionIssues"].append("layout_border_recovered")
                result.extend(recovered)
            for row_num, cells in enumerate(page_rows, 1):
                if len(cells) == 4:
                    identifier = cells[0].strip()
                    if identifier in ("序号", "") and (not any(cells) or identifier == "序号"):
                        continue
                    if not NUMBER.fullmatch(identifier):
                        raise ValueError(f"Unexpected row {path.name} page {page_number}: {cells}")
                    idx = int(identifier)
                    result.append(occurrence(page_number, idx, cells[1], cells[2], "", cells[3],
                                             cells, "pdf-table", f"index:{idx}"))
                elif key == "gaokao" and len(cells) == 5:
                    appendix = True
                    result.extend(extract_appendix(cells, page_number, row_num, groups))
                else:
                    raise ValueError(f"Unexpected table shape {path.name} page {page_number}")
            page_notes = "页首无边框续行已补录" if key == "gaokao" and page_number == 120 else ""
            pages.append(page_info(page_number, "pdf-appendix-table" if appendix else "pdf-table", page_notes))
            page.close()
    add_number_audit(result, pages)
    return result, pages


def postgraduate(path):
    result, pages = [], []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            pending = []
            number = page.page_number
            for i, line in enumerate(page.extract_text_lines(layout=False, return_chars=True), 1):
                columns = [[], [], []]
                for char in line["chars"]:
                    x = char["x0"]
                    columns[0 if x < 140 else 1 if x < 229 else 2].append(char["text"])
                head, ipa, definition = ("".join(col).strip() for col in columns)
                if i == 1 and number == 1 and line["text"].startswith("2027年"):
                    continue
                if not head:
                    pending.append((i, ipa, definition, line["text"]))
                    continue
                issues = []
                raw = [line["text"]]
                if pending:
                    if head != "upgrade" or number != 91:
                        raise ValueError(f"Unexpected unassigned lines p{number}: {pending}")
                    ipa = "".join(x[1] for x in pending) + ipa
                    definition = "".join(x[2] for x in pending) + definition
                    raw = [x[3] for x in pending] + raw
                    pending.clear()
                    issues.append("layout_overlap_recovered")
                result.append(occurrence(number, None, head, ipa, "", definition, raw,
                                         "pdf-positioned-columns", f"line:{i}", issues))
            if pending:
                raise ValueError(f"Unassigned trailing lines p{number}: {pending}")
            pages.append(page_info(number, "pdf-positioned-columns", "原件无序号"))
    return result, pages


def extract_all(work):
    for key, (filename, _) in SOURCES.items():
        source = work / filename
        if key == "zhongkao":
            rows, pages = middle_school(source, work)
            add_number_audit(rows, pages)
        elif key == "kaoyan":
            rows, pages = postgraduate(source)
        else:
            rows, pages = numbered_pdf(source, key)
        by_page = defaultdict(int)
        for row in rows:
            by_page[row["sourcePage"]] += 1
        for page in pages:
            page["observed"] = by_page[page["page"]]
            if not page["observed"] and page["method"] != "cover":
                raise ValueError(f"Missing lexical rows {key} page {page['page']}")
        (work / f"{key}.extracted.json").write_text(
            json.dumps({"rows": rows, "pages": pages}, ensure_ascii=False), encoding="utf-8")
        print(key, len(rows), len(pages), flush=True)

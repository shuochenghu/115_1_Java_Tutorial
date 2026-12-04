"""Read the class roster and append a log to the original XLSX package."""
from datetime import datetime
from pathlib import PurePosixPath
import io
import posixpath
import re
from unicodedata import normalize
from xml.etree import ElementTree as ET
from xml.sax.saxutils import quoteattr
from zipfile import ZipFile, BadZipFile, ZIP_DEFLATED

MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PACKAGE = "http://schemas.openxmlformats.org/package/2006/relationships"
CONTENT = "http://schemas.openxmlformats.org/package/2006/content-types"
SHEET_NAME = "網站點名"
HEADERS = ("點名場次", "學號", "姓名", "出席狀態", "更新時間（台灣）", "場次編號")
BOOK = "xl/workbook.xml"
LINKS = "xl/_rels/workbook.xml.rels"
TYPES = "[Content_Types].xml"


class WorkbookError(ValueError):
    pass


def normalize_id(value):
    student_id = normalize("NFKC", value).strip().upper().removeprefix("SHU_")
    return student_id if re.fullmatch(r"[A-Z0-9]{3,32}", student_id) else ""


def _tag(namespace, local):
    return "{" + namespace + "}" + local


def _xml(data):
    if re.search(rb"<!\s*(?:DOCTYPE|ENTITY)", data, re.IGNORECASE):
        raise WorkbookError("Excel 包含不支援的 XML 宣告。")
    return ET.fromstring(data)


def _text(element):
    return "".join(
        node.text or ""
        for node in element.iter(_tag(MAIN, "t"))
    ) if element is not None else ""


def _rows(sheet, strings):
    for row in sheet.findall(f"{_tag(MAIN, 'sheetData')}/{_tag(MAIN, 'row')}"):
        cells = {}
        for cell in row.findall(_tag(MAIN, "c")):
            location = re.fullmatch(r"([A-Z]+)\d+", cell.get("r", ""))
            if location is None:
                continue
            kind = cell.get("t")
            value = cell.findtext(_tag(MAIN, "v"), default="")
            if kind == "s":
                value = strings[int(value)]
            elif kind == "inlineStr":
                value = _text(cell.find(_tag(MAIN, "is")))
            cells[location[1]] = value
        yield cells


def _target(path):
    return posixpath.normpath(path.lstrip("/") if path.startswith("/") else "xl/" + path)


def _header(value):
    return "".join(normalize("NFKC", value).split()).strip("*").lower()


def _find_column(row, labels):
    return next((col for col, value in row.items() if _header(value) in labels), None)


def _roster(rows):
    for row_number, row in enumerate(rows[:50]):
        id_col = _find_column(row, {"學號", "學生學號", "studentid", "idnumber"})
        if id_col is None:
            continue
        name_col = _find_column(row, {"姓名", "學生姓名", "name", "studentname"})
        email_col = _find_column(row, {"信箱", "電子郵件", "電子信箱", "email", "e-mail"})
        roster = {}
        for candidate in rows[row_number + 1:]:
            raw_id = candidate.get(id_col, "")
            if _header(raw_id) == _header(row[id_col]):
                break
            student_id = normalize_id(raw_id)
            if not student_id:
                continue
            if student_id in roster:
                raise WorkbookError("名單中有重複學號，請先修正 Excel。")
            roster[student_id] = (
                candidate.get(name_col, "").strip(),
                candidate.get(email_col, "").strip(),
            )
        if roster:
            return roster
    return {}


def _append_xml(original, tag, fragment):
    close = re.compile(rb"</(?:(?P<prefix>[\w.-]+:))?" + tag.encode() + rb"\s*>")
    match = close.search(original)
    if not match:
        raise WorkbookError("此 Excel 的活頁簿結構不支援新增工作表。")
    prefix = (match["prefix"] or b"").decode("ascii")
    return original[:match.start()] + fragment(prefix).encode("utf-8") + original[match.start():]


def _log_rows(rows):
    if tuple(rows[0].get(col, "") for col in "ABCDEF") != HEADERS:
        raise WorkbookError("「網站點名」已有其他內容，請先將該工作表改名。")
    records = {}
    for row in rows[1:]:
        if not any(row.values()):
            continue
        label, student_id, name, status, time, session = (row.get(col, "") for col in "ABCDEF")
        datetime.fromisoformat(time)
        if not session or not student_id or status not in ("出席", "請假") or (session, student_id) in records:
            raise WorkbookError("「網站點名」含有不完整或重複的紀錄。")
        records[session, student_id] = (label, student_id, name, status, time, session)
    return records


def _sheet(records):
    sheet = ET.Element("worksheet", xmlns=MAIN)
    ET.SubElement(sheet, "dimension", ref=f"A1:F{len(records) + 1}")
    views = ET.SubElement(sheet, "sheetViews")
    view = ET.SubElement(views, "sheetView", workbookViewId="0")
    ET.SubElement(view, "pane", ySplit="1", topLeftCell="A2", activePane="bottomLeft", state="frozen")
    columns = ET.SubElement(sheet, "cols")
    for pos, width in enumerate((26, 18, 18, 14, 30, 24), 1):
        ET.SubElement(columns, "col", min=str(pos), max=str(pos), width=str(width), customWidth="1")
    data = ET.SubElement(sheet, "sheetData")
    for index, values in enumerate((HEADERS, *records.values()), 1):
        row = ET.SubElement(data, "row", r=str(index))
        for col, value in zip("ABCDEF", values):
            cell = ET.SubElement(row, "c", r=f"{col}{index}", t="inlineStr")
            ET.SubElement(ET.SubElement(cell, "is"), "t").text = value
    ET.SubElement(sheet, "autoFilter", ref=f"A1:E{len(records) + 1}")
    return ET.tostring(sheet, encoding="utf-8", xml_declaration=True)


class AttendanceWorkbook:
    def __init__(self, payload):
        self.payload = payload
        try:
            with ZipFile(io.BytesIO(payload)) as archive:
                self._load(archive)
        except (BadZipFile, ET.ParseError, KeyError, IndexError, TypeError, UnicodeError, ValueError) as exc:
            if isinstance(exc, WorkbookError):
                raise
            raise WorkbookError("無法讀取此 Excel，請確認檔案是有效的 .xlsx。") from exc

    def _load(self, archive):
        names = archive.namelist()
        if len(names) != len(set(names)) or sum(m.file_size for m in archive.infolist()) > 32_000_000:
            raise WorkbookError("Excel 檔案太大或結構不正確。")
        self.book_xml, self.links_xml, self.types_xml = (archive.read(n) for n in (BOOK, LINKS, TYPES))
        book = _xml(self.book_xml)
        links = _xml(self.links_xml)
        relationships = {entry.get("Id"): entry for entry in links}
        shared = next((entry for entry in links if entry.get("Type", "").endswith("/sharedStrings")), None)
        strings = []
        if shared is not None:
            strings = [_text(si) for si in _xml(archive.read(_target(shared.get("Target"))))]
        sheets = book.findall(f"{_tag(MAIN, 'sheets')}/{_tag(MAIN, 'sheet')}")
        self.sheet_ids = {int(sheet.get("sheetId")) for sheet in sheets}
        self.rel_ids = set(relationships)
        self.members = set(names)
        self.log_path = None
        self.records = {}
        self.roster = {}
        for sheet in sheets:
            relation = relationships[sheet.get(_tag(OFFICE, "id"))]
            if not relation.get("Type", "").endswith("/worksheet"):
                continue
            path = _target(relation.get("Target"))
            if sheet.get("name") == SHEET_NAME:
                self.log_path = path
                self.records = _log_rows(list(_rows(_xml(archive.read(path)), strings)))
            elif not self.roster:
                self.roster = _roster(list(_rows(_xml(archive.read(path)), strings)))
        if not self.roster:
            raise WorkbookError("找不到含「學號」欄位的學生名單。")

    def record(self, session, student_id, timestamp, status):
        if len(self.records) >= 1_048_575 and (session["id"], student_id) not in self.records:
            raise WorkbookError("「網站點名」已達 Excel 列數上限。")
        row = (session["label"], student_id, self.roster[student_id][0], status, timestamp, session["id"])
        records = self.records | {(session["id"], student_id): row}
        if self.log_path:
            changes = {self.log_path: _sheet(records)}
        else:
            changes = self._new_log(records)
        output = io.BytesIO()
        with ZipFile(io.BytesIO(self.payload)) as original, ZipFile(output, "w", ZIP_DEFLATED) as updated:
            for entry in original.infolist():
                data = changes.pop(entry.filename) if entry.filename in changes else original.read(entry)
                updated.writestr(entry, data)
            for name, data in changes.items():
                updated.writestr(name, data)
        return output.getvalue()

    def _new_log(self, records):
        index = 1
        while f"xl/worksheets/sheet{index}.xml" in self.members:
            index += 1
        path = f"xl/worksheets/sheet{index}.xml"
        rel = 1
        while f"rId{rel}" in self.rel_ids:
            rel += 1
        sheet_id = max(self.sheet_ids, default=0) + 1
        name = quoteattr(SHEET_NAME)
        return {
            BOOK: _append_xml(self.book_xml, "sheets", lambda p:
                f'<{p}sheet name={name} sheetId="{sheet_id}" xmlns:att="{OFFICE}" att:id="rId{rel}"/>'),
            LINKS: _append_xml(self.links_xml, "Relationships", lambda p:
                f'<{p}Relationship Id="rId{rel}" Type="{OFFICE}/worksheet" Target="{PurePosixPath(path).relative_to("xl")}"/>'),
            TYPES: _append_xml(self.types_xml, "Types", lambda p:
                f'<{p}Override PartName="/{path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'),
            path: _sheet(records),
        }


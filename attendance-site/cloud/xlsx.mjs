// The original workbook's ZIP members stay compressed. Only workbook metadata and
// the attendance worksheet are changed when producing the latest Excel export.
const MAX_XLSX = 900_000;
const MAX_XML = 16_000_000;
const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const SHEET_NAME = "網站點名";
const LOG_COLUMNS = ["點名場次", "學號", "姓名", "出席狀態", "更新時間（台灣）", "場次編號"];
const OFFICE_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const MAIN_XML = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const WORKBOOK_PATH = "xl/workbook.xml";
const REL_PATH = "xl/_rels/workbook.xml.rels";
const TYPES_PATH = "[Content_Types].xml";
const enc = new TextEncoder();
const dec = new TextDecoder("utf-8", { fatal: true });

class WorkbookProblem extends Error {}
function invalidWorkbook() {
  return new WorkbookProblem("無法讀取此 Excel。請使用有效的 .xlsx 活頁簿。");
}
function studentId(text) {
  const value = text.normalize("NFKC").trim().toUpperCase().replace(/^SHU_/, "");
  return /^[A-Z0-9]{3,32}$/.test(value) ? value : "";
}

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
  return n;
});
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}
function dataView(bytes) {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}
function readDirectory(bytes) {
  const view = dataView(bytes);
  const u16 = (a) => view.getUint16(a, true);
  const u32 = (a) => view.getUint32(a, true);
  let end = bytes.length - 22;
  while (end >= Math.max(0, bytes.length - 65557)) {
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break;
    end -= 1;
  }
  if (end < Math.max(0, bytes.length - 65557) || u16(end + 4) || u16(end + 6)) throw invalidWorkbook();
  const count = u16(end + 10);
  const start = u32(end + 16);
  if (count > 1500 || start + u32(end + 12) !== end) throw invalidWorkbook();
  const files = new Map();
  let expanded = 0;
  let position = start;
  for (let n = 0; n < count; n++) {
    if (position + 46 > end || u32(position) !== 0x02014b50) throw invalidWorkbook();
    const flags = u16(position + 8);
    const method = u16(position + 10);
    const size = u32(position + 24);
    const packedSize = u32(position + 20);
    const nameSize = u16(position + 28);
    const next = position + 46 + nameSize + u16(position + 30) + u16(position + 32);
    const local = u32(position + 42);
    expanded += size;
    if (next > end || local + 30 > start || u32(local) !== 0x04034b50 || expanded > MAX_XML ||
        flags & 1 || ![0, 8].includes(method)) throw invalidWorkbook();
    const name = dec.decode(bytes.subarray(position + 46, position + 46 + nameSize));
    const data = local + 30 + u16(local + 26) + u16(local + 28);
    if (files.has(name) || data + packedSize > start) throw invalidWorkbook();
    files.set(name, { method, size, crc: u32(position + 16), packed: bytes.subarray(data, data + packedSize) });
    position = next;
  }
  if (position !== end) throw invalidWorkbook();
  return files;
}
async function readXml(files, path) {
  const entry = files.get(path);
  if (!entry) throw invalidWorkbook();
  let xml = entry.packed;
  if (entry.method === 8) {
    const stream = new Blob([entry.packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    xml = new Uint8Array(entry.size);
    let length = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (length + value.length > xml.length) throw invalidWorkbook();
        xml.set(value, length);
        length += value.length;
      }
    } finally {
      await reader.cancel();
    }
    if (length !== xml.length) throw invalidWorkbook();
  }
  if (xml.length !== entry.size || crc32(xml) !== entry.crc) throw invalidWorkbook();
  const text = dec.decode(xml);
  if (/<!\s*(?:DOCTYPE|ENTITY)/i.test(text)) throw invalidWorkbook();
  return text;
}
function makeZip(files) {
  const chunks = [];
  const directory = [];
  let offset = 0;
  let directoryLength = 0;
  for (const [name, { method, size, crc, packed }] of files) {
    const filename = enc.encode(name);
    const local = new Uint8Array(30 + filename.length);
    const central = new Uint8Array(46 + filename.length);
    const a = dataView(local);
    const b = dataView(central);
    a.setUint32(0, 0x04034b50, true);
    a.setUint16(4, 20, true);
    a.setUint16(6, 0x0800, true);
    a.setUint16(8, method, true);
    a.setUint16(12, 0x0021, true);
    a.setUint32(14, crc, true);
    a.setUint32(18, packed.length, true);
    a.setUint32(22, size, true);
    a.setUint16(26, filename.length, true);
    local.set(filename, 30);
    b.setUint32(0, 0x02014b50, true);
    b.setUint16(4, 20, true);
    central.set(local.subarray(4, 30), 6);
    b.setUint32(42, offset, true);
    central.set(filename, 46);
    chunks.push(local, packed);
    directory.push(central);
    offset += local.length + packed.length;
    directoryLength += central.length;
  }
  const end = new Uint8Array(22);
  const endView = dataView(end);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, directory.length, true);
  endView.setUint16(10, directory.length, true);
  endView.setUint32(12, directoryLength, true);
  endView.setUint32(16, offset, true);
  return new Blob([...chunks, ...directory, end], { type: XLSX_TYPE });
}

function xmlText(value) {
  return String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
    .replace(/[<>&"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[char]);
}
function fromXml(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|quot|apos|amp);/gi, (_, entity) => {
    if (!entity.startsWith("#")) return { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" }[entity] ?? "";
    const code = entity[1]?.toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
}
function attribute(source, key) {
  const match = new RegExp("(?:^|\\s)" + key + "\\s*=\\s*(['\"])([\\s\\S]*?)\\1").exec(source);
  return match ? fromXml(match[2]) : "";
}
function elements(source, tag) {
  const p = "(?:[\\w.-]+:)?";
  return source.matchAll(new RegExp("<" + p + tag + "(?=\\s|/?>)([^>]*?)(?:\\s*/>|>([\\s\\S]*?)</" + p + tag + "\\s*>)", "g"));
}
function strings(source) {
  return Array.from(elements(source, "t"), (item) => fromXml(item[2] ?? "")).join("");
}
function rows(source, shared) {
  return Array.from(elements(source, "row"), (row) => {
    const cells = new Map();
    for (const cell of elements(row[2] ?? "", "c")) {
      const column = /^([A-Z]+)\d+$/.exec(attribute(cell[1], "r"))?.[1];
      if (!column) continue;
      const kind = attribute(cell[1], "t");
      const body = cell[2] ?? "";
      const value = fromXml(elements(body, "v").next().value?.[2] ?? "");
      cells.set(column, kind === "s" ? shared[Number(value)] ?? "" : kind === "inlineStr" ? strings(body) : value);
    }
    return cells;
  });
}
function header(value) {
  return value.normalize("NFKC").replace(/[\s*]/g, "").toLowerCase();
}
function column(row, names) {
  return [...row].find(([, value]) => names.includes(header(value)))?.[0];
}
function rosterFrom(sheet) {
  const idLabels = ["學號", "學生學號", "studentid", "idnumber"];
  for (const [index, row] of sheet.slice(0, 50).entries()) {
    const idColumn = column(row, idLabels);
    if (!idColumn) continue;
    const nameColumn = column(row, ["姓名", "學生姓名", "name", "studentname"]);
    const emailColumn = column(row, ["信箱", "電子郵件", "電子信箱", "email", "e-mail"]);
    const roster = new Map();
    for (const next of sheet.slice(index + 1)) {
      const raw = next.get(idColumn) ?? "";
      if (idLabels.includes(header(raw))) break;
      const id = studentId(raw);
      if (!id) continue;
      if (roster.has(id)) throw new WorkbookProblem("名單中有重複學號，請先修正 Excel。");
      roster.set(id, [id, (next.get(nameColumn) ?? "").trim(), (next.get(emailColumn) ?? "").trim()]);
    }
    if (roster.size) return [...roster.values()];
  }
  return [];
}
function workbookTarget(target) {
  if (!target || /[\\?#]/.test(target)) throw invalidWorkbook();
  const parts = [];
  for (const part of (target.startsWith("/") ? target : "xl/" + target).split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}
async function openXlsx(bytes) {
  try {
    const files = readDirectory(bytes);
    const [book, links, types] = await Promise.all(
      [WORKBOOK_PATH, REL_PATH, TYPES_PATH].map((part) => readXml(files, part)));
    const relationships = new Map();
    const relationshipIds = new Set();
    let sharedPath;
    for (const [, attrs] of elements(links, "Relationship")) {
      const type = attribute(attrs, "Type");
      const id = attribute(attrs, "Id");
      relationshipIds.add(id);
      if (attribute(attrs, "TargetMode") === "External") continue;
      const target = workbookTarget(attribute(attrs, "Target"));
      relationships.set(id, { type, target });
      if (type.endsWith("/sharedStrings")) sharedPath = target;
    }
    const shared = sharedPath
      ? Array.from(elements(await readXml(files, sharedPath), "si"), (item) => strings(item[2] ?? "")) : [];
    const sheets = [];
    const sheetIds = [];
    for (const [, attrs] of elements(book, "sheet")) {
      const sheetId = Number(attribute(attrs, "sheetId"));
      if (!Number.isInteger(sheetId) || sheetId < 1) throw invalidWorkbook();
      sheetIds.push(sheetId);
      const link = relationships.get(attribute(attrs, "[\\w.-]+:id"));
      if (link?.type.endsWith("/worksheet")) {
        sheets.push({ name: attribute(attrs, "name"), path: link.target });
      }
    }
    return { files, book, links, types, relationshipIds, sheets, sheetIds, shared };
  } catch (error) {
    if (error instanceof WorkbookProblem) throw error;
    throw invalidWorkbook();
  }
}
async function readRoster(bytes) {
  const book = await openXlsx(bytes);
  const log = book.sheets.find((sheet) => sheet.name === SHEET_NAME);
  if (log) await previousLog(book, log.path);
  for (const sheet of book.sheets) {
    if (sheet.name === SHEET_NAME) continue;
    const roster = rosterFrom(rows(await readXml(book.files, sheet.path), book.shared));
    if (roster.length) return roster;
  }
  throw new WorkbookProblem("找不到含「學號」欄位的學生名單。");
}
function addXml(source, tag, fragment) {
  const pattern = new RegExp("</([\\w.-]+:)?" + tag + "\\s*>");
  if (!pattern.test(source)) throw invalidWorkbook();
  return source.replace(pattern, (end, prefix) => fragment(prefix ?? "") + end);
}
function updatePart(files, path, xml) {
  const packed = enc.encode(xml);
  files.set(path, { packed, size: packed.length, crc: crc32(packed), method: 0 });
}
function logXml(contents) {
  const logRows = [LOG_COLUMNS, ...contents];
  const data = logRows.map((cells, index) => {
    const number = index + 1;
    const values = cells.map((v, col) => '<c r="' + "ABCDEF"[col] + number +
      '" t="inlineStr"><is><t xml:space="preserve">' + xmlText(v) + "</t></is></c>").join("");
    return '<row r="' + number + '">' + values + "</row>";
  }).join("");
  const end = logRows.length;
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="' + MAIN_XML + '"><dimension ref="A1:F' + end + '"/>' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" ' +
    'activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
    [28, 18, 18, 14, 30, 24].map((w, i) =>
      '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join("") +
    '</cols><sheetData>' + data + '</sheetData><autoFilter ref="A1:E' + end + '"/></worksheet>';
}
async function previousLog(book, path) {
  const [titles, ...oldRows] = rows(await readXml(book.files, path), book.shared);
  const fields = [..."ABCDEF"];
  if (!titles || fields.some((key, i) => titles.get(key) !== LOG_COLUMNS[i])) {
    throw new WorkbookProblem("原始 Excel 的「網站點名」工作表欄位與本系統不同。");
  }
  const records = new Map();
  for (const row of oldRows) {
    const values = fields.map((col) => row.get(col) ?? "");
    if (values[1] && values[5]) records.set(JSON.stringify([values[5], values[1]]), values);
  }
  return records;
}
async function exportXlsx(bytes, records) {
  if (!records.length) return bytes;
  const workbook = await openXlsx(bytes);
  const { files, sheets, relationshipIds, sheetIds } = workbook;
  let path = sheets.find((entry) => entry.name === SHEET_NAME)?.path;
  const existingRows = path ? await previousLog(workbook, path) : new Map();
  if (!path) {
    let sheetIndex = 1;
    while (files.has("xl/worksheets/sheet" + sheetIndex + ".xml")) sheetIndex += 1;
    path = "xl/worksheets/sheet" + sheetIndex + ".xml";
    let relationshipIndex = 1;
    while (relationshipIds.has("rId" + relationshipIndex)) relationshipIndex += 1;
    const relationship = "rId" + relationshipIndex;
    const id = Math.max(0, ...sheetIds) + 1;
    updatePart(files, WORKBOOK_PATH, addXml(workbook.book, "sheets", (p) =>
      "<" + p + 'sheet name="' + SHEET_NAME + '" sheetId="' + id +
      '" xmlns:att="' + OFFICE_REL + '" att:id="' + relationship + '"/>'));
    updatePart(files, REL_PATH, addXml(workbook.links, "Relationships", (p) =>
      "<" + p + 'Relationship Id="' + relationship + '" Type="' + OFFICE_REL +
      '/worksheet" Target="' + path.slice(3) + '"/>'));
    updatePart(files, TYPES_PATH, addXml(workbook.types, "Types", (p) =>
      "<" + p + 'Override PartName="/' + path +
      '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'));
  }
  for (const record of records) {
    const variables = [record.label, record.student_id, record.name, record.status, record.updated_at, record.session_id];
    existingRows.set(JSON.stringify([record.session_id, record.student_id]), variables);
  }
  updatePart(files, path, logXml([...existingRows.values()]));
  return makeZip(files);
}


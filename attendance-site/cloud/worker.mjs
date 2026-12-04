const COOKIE_NAME = "attendance_student";
const X_HEADERS = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const SESSION_SELECTOR = "SELECT id, label, started_at, closed_at FROM session";
const ADMIN_ID = "SELECT user_id FROM administrator WHERE singleton = 1";

class RequestProblem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function reply(body, type, status = 200, extra = {}) {
  return new Response(body, { status, headers: { ...X_HEADERS, "Content-Type": type, ...extra } });
}
function json(data, status, extra) {
  return reply(JSON.stringify(data), "application/json; charset=utf-8", status, extra);
}
function fileDownload(body, type, name) {
  const safeName = encodeURIComponent(name).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16));
  return reply(body, type, 200, { "Content-Disposition": "attachment; filename*=UTF-8''" + safeName });
}
async function readBytes(request, maximum) {
  if (!request.body) throw new RequestProblem(400, "請提供必要資料。");
  const length = Number(request.headers.get("content-length"));
  if (length > maximum) throw new RequestProblem(413, "檔案或輸入內容超過限制。");
  const stream = request.body.getReader();
  const parts = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      size += value.length;
      if (size > maximum) throw new RequestProblem(413, "檔案或輸入內容超過限制。");
      parts.push(value);
    }
  } finally {
    await stream.cancel();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }
  return bytes;
}
async function fields(request, ...keys) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new RequestProblem(400, "請求格式不正確。");
  }
  const bytes = await readBytes(request, 2048);
  let data;
  try {
    data = JSON.parse(dec.decode(bytes));
  } catch {
    throw new RequestProblem(400, "請求格式不正確。");
  }
  if (!data || keys.some((key) => typeof data[key] !== "string")) {
    throw new RequestProblem(400, "請填寫必要欄位。");
  }
  return keys.map((key) => data[key]);
}
function readTeacher(request) {
  return request.headers.get("oai-authenticated-user-id") || "";
}
function responsiveTeacher(title, body, script = "") {
  return reply('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>' + title +
    '</title><link rel="stylesheet" href="/style.css">' + script + '</head><body>' +
    '<header class="header"><div class="shell heading"><span class="mark" aria-hidden="true">✓</span>' +
    '<span>物件導向程式設計與 AI 協作</span></div></header><main class="shell composition">' +
    '<section class="intro"><p class="course">資管 AI 科傳二乙</p><h1>教師管理</h1></section>' +
    '<section class="panel">' + body + '</section></main></body></html>', "text/html; charset=utf-8");
}

function timestamp() {
  return new Date().toISOString();
}
function taipeiTimestamp(value) {
  return new Date(Date.parse(value) + 8 * 3600 * 1000).toISOString().slice(0, 19) + "+08:00";
}
function prepared(db, sql, ...params) {
  const query = db.prepare(sql);
  return params.length ? query.bind(...params) : query;
}
function currentSession(db) {
  return prepared(db, SESSION_SELECTOR + " WHERE closed_at IS NULL").first();
}
function publicSession(row) {
  return { id: row.id, label: row.label, started: row.started_at, open: row.closed_at === null };
}
async function teacherState(db, url) {
  const [sessions, workbook, totals] = await db.batch([
    prepared(db, SESSION_SELECTOR + " ORDER BY started_at, rowid"),
    prepared(db, "SELECT filename, (SELECT COUNT(*) FROM student) AS roster_count FROM workbook WHERE singleton = 1"),
    prepared(db, "SELECT status, COUNT(*) AS total FROM attendance WHERE session_id = " +
      "(SELECT id FROM session ORDER BY started_at DESC, rowid DESC LIMIT 1) GROUP BY status"),
  ]);
  const history = sessions.results.map(publicSession);
  const counts = new Map(totals.results.map((row) => [row.status, row.total]));
  const roster = workbook.results[0];
  return { filename: roster?.filename ?? null, rosterCount: roster?.roster_count ?? 0,
    session: history.at(-1) ?? null, sessions: history, count: counts.get("出席") ?? 0,
    leaveCount: counts.get("請假") ?? 0, studentUrl: new URL("/", url).href };
}
function studentKey(env) {
  if (typeof env.STUDENT_SESSION_KEY !== "string" || env.STUDENT_SESSION_KEY.length < 32) {
    throw new RequestProblem(503, "點名系統尚未完成設定。");
  }
  return crypto.subtle.importKey("raw", enc.encode(env.STUDENT_SESSION_KEY),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function studentCode(key, sessionId, id) {
  return crypto.subtle.sign("HMAC", key, enc.encode("code:" + sessionId + ":" + id)).then((value) => {
    const bytes = new Uint8Array(value);
    let code = "";
    let buffer = 0;
    let bits = 0;
    for (const byte of bytes) {
      buffer = (buffer << 8) | byte;
      bits += 8;
      while (bits >= 5) {
        bits -= 5;
        code += BASE32[(buffer >> bits) & 31];
        if (code.length === 12) return code;
      }
    }
    return code;
  });
}
function cookieHeader(value) {
  return { "Set-Cookie": COOKIE_NAME + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    (value ? "43200" : "0") };
}
async function studentIdentity(request, env, sessionId) {
  const line = request.headers.get("cookie") ?? "";
  const value = line.split(/;\s*/).find((part) => part.startsWith(COOKIE_NAME + "="))?.slice(COOKIE_NAME.length + 1);
  const match = /^([A-Z0-9]{3,32})\.([a-z0-9-]+)\.([A-Za-z0-9_-]{43})$/.exec(value ?? "");
  if (!match || match[2] !== sessionId) return "";
  const signature = Uint8Array.from(atob(match[3].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const valid = await crypto.subtle.verify("HMAC", await studentKey(env), signature,
    enc.encode("student:" + match[2] + ":" + match[1]));
  return valid ? match[1] : "";
}
function studentState(session, id, record) {
  return { open: Boolean(session), label: session?.label ?? "", signedIn: Boolean(id),
    recordedAt: record?.updated_at ?? null, status: record?.status ?? null };
}
function attendanceFor(db, sessionId, id) {
  return prepared(db, "SELECT status, updated_at FROM attendance WHERE session_id = ? AND student_id = ?", sessionId, id);
}
async function studentAction(request, env, db, path) {
  if (path === "/api/logout") return json({}, 200, cookieHeader(""));
  const session = await currentSession(db);
  if (!session) {
    if (path === "/api/student") return json(studentState(null, "", null));
    throw new RequestProblem(409, "目前沒有開放點名。");
  }
  if (path === "/api/login") {
    const [code] = await fields(request, "code");
    const raw = code.normalize("NFKC").toUpperCase().replace(/[\s-]/g, "");
    if (!/^[A-Z2-7]{12}$/.test(raw)) throw new RequestProblem(401, "登入代碼不正確，請確認後再試。");
    const key = await studentKey(env);
    const { results } = await prepared(db, "SELECT id FROM student").all();
    const codes = await Promise.all(results.map(({ id }) => studentCode(key, session.id, id)));
    const id = results[codes.indexOf(raw)]?.id;
    if (!id) throw new RequestProblem(401, "登入代碼不正確，請確認後再試。");
    if ((await currentSession(db))?.id !== session.id) throw new RequestProblem(409, "點名場次已變更，請重新整理。");
    const signature = await crypto.subtle.sign("HMAC", key, enc.encode("student:" + session.id + ":" + id));
    const record = await attendanceFor(db, session.id, id).first();
    return json(studentState(session, id, record), 200, cookieHeader(id + "." + session.id + "." + base64Url(signature)));
  }
  const id = await studentIdentity(request, env, session.id);
  if (path === "/api/student") {
    const record = id ? await attendanceFor(db, session.id, id).first() : null;
    return json(studentState(session, id, record));
  }
  if (!id) throw new RequestProblem(401, "請重新登入。");
  const [candidate] = await fields(request, "studentId");
  if (studentId(candidate) !== id) throw new RequestProblem(400, "學號與此登入代碼不符，請確認後再試。");
  const [write, read, sessionRead] = await db.batch([
    prepared(db, "INSERT INTO attendance (session_id, student_id, status, updated_at) " +
      "SELECT session.id, student.id, '出席', ? FROM session CROSS JOIN student " +
      "WHERE session.id = ? AND session.closed_at IS NULL AND student.id = ? ON CONFLICT DO NOTHING",
    timestamp(), session.id, id),
    attendanceFor(db, session.id, id),
    prepared(db, "SELECT closed_at FROM session WHERE id = ?", session.id),
  ]);
  if (sessionRead.results[0]?.closed_at !== null) throw new RequestProblem(409, "目前沒有開放點名。");
  const row = read.results[0];
  if (!row) throw new RequestProblem(401, "請重新登入。");
  return json({ recordedAt: row.updated_at, status: row.status, duplicate: write.meta.changes === 0 });
}
function reportCell(value) {
  const text = String(value);
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replace(/"/g, '""') + '"';
}
async function teacherCodes(db, env) {
  const session = await currentSession(db);
  if (!session) throw new RequestProblem(409, "目前沒有開放的點名。");
  const key = await studentKey(env);
  const { results } = await prepared(db, "SELECT id, name, email FROM student ORDER BY rowid").all();
  const rows = await Promise.all(results.map(async ({ id, name, email }) => {
    const code = (await studentCode(key, session.id, id)).match(/.{4}/g).join("-");
    return [id, name, email, code];
  }));
  return fileDownload("\uFEFF" + [["學號", "姓名", "信箱", "登入代碼"], ...rows]
    .map((row) => row.map(reportCell).join(",")).join("\r\n") + "\r\n", "text/csv; charset=utf-8", "學生登入代碼.csv");
}
async function uploadRoster(request, db) {
  if (request.headers.get("content-type") !== XLSX_TYPE) {
    throw new RequestProblem(400, "請選擇 .xlsx 檔案。");
  }
  let filename;
  try {
    filename = decodeURIComponent(request.headers.get("x-workbook-filename") ?? "");
  } catch {
    throw new RequestProblem(400, "檔名格式不正確。");
  }
  if (!/\.xlsx$/i.test(filename)) throw new RequestProblem(400, "請選擇 .xlsx 檔案。");
  filename = filename.replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g, "_").slice(-160);
  const bytes = await readBytes(request, MAX_XLSX);
  const roster = await readRoster(bytes);
  if (roster.length > 600) throw new RequestProblem(400, "此點名網站最多支援 600 位學生。");
  const rosterJson = JSON.stringify(roster);
  if (enc.encode(rosterJson).length > 500_000) throw new RequestProblem(413, "名單內容超過限制。");
  const [, saved] = await db.batch([
    prepared(db, "INSERT INTO student (id, name, email) SELECT " +
      "json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') " +
      "FROM json_each(?) WHERE NOT EXISTS (SELECT 1 FROM workbook WHERE singleton = 1)", rosterJson),
    prepared(db, "INSERT OR IGNORE INTO workbook (singleton, filename, contents) VALUES (1, ?, ?)",
      filename, bytes.buffer),
  ]);
  if (saved.meta.changes !== 1) throw new RequestProblem(409, "此網站已載入名單。");
}
async function saveLeave(request, db) {
  const [sessionId, candidate] = await fields(request, "sessionId", "studentId");
  const id = studentId(candidate);
  const [before, change, sessionRead, roster] = await db.batch([
    attendanceFor(db, sessionId, id),
    prepared(db, "INSERT INTO attendance (session_id, student_id, status, updated_at) " +
      "SELECT session.id, student.id, '請假', ? FROM session CROSS JOIN student " +
      "WHERE session.id = ? AND student.id = ? ON CONFLICT(session_id, student_id) DO UPDATE " +
      "SET status = excluded.status, updated_at = excluded.updated_at WHERE attendance.status <> excluded.status",
    timestamp(), sessionId, id),
    prepared(db, "SELECT label FROM session WHERE id = ?", sessionId),
    prepared(db, "SELECT 1 FROM student WHERE id = ?", id),
  ]);
  const found = sessionRead.results[0];
  if (!found) throw new RequestProblem(400, "請選擇有效的點名場次。");
  if (!roster.results.length) throw new RequestProblem(400, "名單中找不到這個學號。");
  return { studentId: id, label: found.label,
    replaced: change.meta.changes > 0 && before.results[0]?.status === "出席" };
}
async function xlsxDownload(db) {
  const [uploaded, report] = await db.batch([
    prepared(db, "SELECT filename, contents FROM workbook WHERE singleton = 1"),
    prepared(db, "SELECT session.label, student.name, attendance.student_id, attendance.session_id, " +
      "attendance.status, attendance.updated_at FROM attendance JOIN session ON session.id = attendance.session_id " +
      "JOIN student ON student.id = attendance.student_id ORDER BY session.started_at, attendance.updated_at, student.id"),
  ]);
  const source = uploaded.results[0];
  if (!source) throw new RequestProblem(400, "請先載入 Excel 名單。");
  const records = report.results.map((row) => ({ ...row, updated_at: taipeiTimestamp(row.updated_at) }));
  const workbook = await exportXlsx(new Uint8Array(source.contents), records);
  return fileDownload(workbook, XLSX_TYPE, source.filename);
}
async function setupCodeEqual(actual, expected) {
  const [a, b] = await Promise.all([actual, expected].map((value) => crypto.subtle.digest("SHA-256", enc.encode(value))));
  const right = new Uint8Array(b);
  return new Uint8Array(a).reduce((different, byte, index) => different | (byte ^ right[index]), 0) === 0;
}
async function teacherAction(request, env, db, url) {
  const user = readTeacher(request);
  const admin = await prepared(db, ADMIN_ID).first();
  const allowed = Boolean(user) && admin?.user_id === user;
  const path = url.pathname;
  if (path === "/teacher" && !allowed) {
    if (!user) {
      return responsiveTeacher("教師登入",
        '<h2>教師登入</h2><a class="button" href="/signin-with-chatgpt?return_to=%2Fteacher" target="_top">使用 ChatGPT 帳號登入</a>');
    }
    if (admin) return responsiveTeacher("帳號沒有管理權限", "<h2>此帳號沒有管理權限</h2>");
    return responsiveTeacher("啟用教師管理",
      '<form id="setup"><h2>啟用教師管理</h2><label for="setup-code">一次性啟用碼</label>' +
      '<input id="setup-code" type="password" autocomplete="off" maxlength="128" required>' +
      '<button type="submit">啟用管理權限</button></form><p id="feedback" class="feedback" role="alert" hidden></p>',
      '<script type="module" src="/setup.js"></script>');
  }
  if (path === "/api/teacher/claim" && request.method === "POST") {
    if (!user) throw new RequestProblem(401, "請先使用 ChatGPT 帳號登入。");
    if (admin) {
      if (allowed) return json({});
      throw new RequestProblem(403, "教師帳號已設定。");
    }
    if (typeof env.SITE_SETUP_CODE !== "string" || env.SITE_SETUP_CODE.length < 24) {
      throw new RequestProblem(503, "尚未設定教師啟用碼。");
    }
    const [code] = await fields(request, "code");
    if (!await setupCodeEqual(code.trim(), env.SITE_SETUP_CODE)) throw new RequestProblem(403, "啟用碼不正確。");
    const result = await prepared(db, "INSERT OR IGNORE INTO administrator (singleton, user_id) VALUES (1, ?)", user).run();
    if (result.meta.changes === 0 && (await prepared(db, ADMIN_ID).first())?.user_id !== user) {
      throw new RequestProblem(403, "教師帳號已設定。");
    }
    return json({});
  }
  if (!allowed) throw new RequestProblem(403, "此帳號沒有管理權限。");
  if (request.method === "GET") {
    if (path === "/teacher") return reply(ASSETS[path][1], ASSETS[path][0]);
    if (path === "/api/teacher") return json(await teacherState(db, url));
    if (path === "/api/teacher/codes") return teacherCodes(db, env);
    if (path === "/api/teacher/workbook") return xlsxDownload(db);
  } else {
    if (path === "/api/teacher/upload") {
      await uploadRoster(request, db);
      return json(await teacherState(db, url));
    }
    if (path === "/api/teacher/start") {
      const [raw] = await fields(request, "label");
      const label = raw.trim();
      if (!label || [...label].length > 60 || /[\x00-\x1f\x7f\ufffe\uffff]/.test(label)) {
        throw new RequestProblem(400, "請輸入 1 到 60 字的場次名稱。");
      }
      await studentKey(env);
      const result = await prepared(db, "INSERT OR IGNORE INTO session (id, label, started_at) " +
        "SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM workbook WHERE singleton = 1)",
      crypto.randomUUID(), label, timestamp()).run();
      if (result.meta.changes === 0) {
        if (await currentSession(db)) throw new RequestProblem(409, "請先結束目前的點名。");
        throw new RequestProblem(400, "請先載入 Excel 名單。");
      }
      return json(await teacherState(db, url));
    }
    if (path === "/api/teacher/close") {
      const [sessionId] = await fields(request, "sessionId");
      await prepared(db, "UPDATE session SET closed_at = ? WHERE id = ? AND closed_at IS NULL", timestamp(), sessionId).run();
      return json(await teacherState(db, url));
    }
    if (path === "/api/teacher/leave") {
      const result = await saveLeave(request, db);
      return json({ ...await teacherState(db, url), ...result });
    }
  }
  throw new RequestProblem(404, "找不到頁面。");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (request.method === "POST" && request.headers.get("origin") !== url.origin) {
        throw new RequestProblem(403, "請從點名頁面操作。");
      }
      if (!["GET", "POST"].includes(request.method)) throw new RequestProblem(405, "不支援此操作。");
      if (request.method === "GET" && path !== "/teacher" && Object.hasOwn(ASSETS, path)) {
        return reply(ASSETS[path][1], ASSETS[path][0]);
      }
      if (path === "/teacher" || path.startsWith("/api/teacher")) {
        return await teacherAction(request, env, env.DB, url);
      }
      if ((path === "/api/student" && request.method === "GET") ||
          (["/api/login", "/api/logout", "/api/attendance"].includes(path) && request.method === "POST")) {
        return await studentAction(request, env, env.DB, path);
      }
      throw new RequestProblem(404, "找不到頁面。");
    } catch (error) {
      if (error instanceof RequestProblem) return json({ error: error.message }, error.status);
      if (error instanceof WorkbookProblem) return json({ error: error.message }, 400);
      console.error("Attendance operation failed", error.name);
      return json({ error: "點名系統暫時無法處理，請稍後重試。" }, 503);
    }
  },
};


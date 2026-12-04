// 課堂點名 API：學生用點名代碼登入、輸入學號簽到；教師管理場次並下載寫回原始 Excel 的點名檔。
// 資料存在 Netlify Blobs，每位學生每場次各存一個 key，避免多人同時簽到時互相覆蓋。
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import ExcelJS from "exceljs";

const STATUSES = ["準時", "遲到", "未到", "請假(病假)", "請假(事假)"];
const TZ = "Asia/Taipei";

const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? "");
const store = () => getStore({ name: "attendance", consistency: "strong" });

// ---------- 小工具 ----------
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const fail = (msg, status = 400) => json({ error: msg }, status);

function b64url(buf) {
  return Buffer.from(buf).toString("base64url");
}
function sign(payload) {
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", env("TOKEN_SECRET")).update(body).digest("base64url");
  return `${body}.${sig}`;
}
function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expect = crypto.createHmac("sha256", env("TOKEN_SECRET")).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const data = JSON.parse(Buffer.from(body, "base64url").toString());
  if (data.exp && Date.now() > data.exp) return null;
  return data;
}
const bearer = (req) => (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");

// 學號可輸入 A110223043、a110223043 或 shu_A110223043，統一成大寫不含前綴。
export function normalizeId(v) {
  return String(v ?? "").normalize("NFKC").trim().toUpperCase().replace(/^SHU_/, "");
}
function maskName(name) {
  const s = [...name];
  if (s.length <= 1) return name;
  if (s.length === 2) return s[0] + "○";
  return s[0] + "○".repeat(s.length - 2) + s[s.length - 1];
}
function taipeiStamp(ms) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
const cellText = (c) => {
  const v = c?.value;
  if (v == null) return "";
  if (typeof v === "object" && v.richText) return v.richText.map((t) => t.text).join("");
  if (typeof v === "object" && "result" in v) return String(v.result ?? "");
  return String(v);
};

// ---------- 名單（從上傳的匯出檔讀取） ----------
// 匯出檔的上半部是統計表（表頭含「準時次數」），下半部是逐次明細表（表頭含「姓名」後接日期欄）。
function findLayout(ws) {
  let summary = null, detail = null;
  ws.eachRow((row, r) => {
    const texts = [];
    row.eachCell({ includeEmpty: true }, (c, col) => (texts[col] = cellText(c).trim()));
    const idCol = texts.indexOf("學號"), nameCol = texts.indexOf("姓名");
    if (idCol < 0 || nameCol < 0) return;
    if (texts.some((t) => t === "準時次數") && !summary) {
      const col = (pred) => texts.findIndex((t) => t && pred(t));
      summary = {
        header: r, idCol, nameCol,
        total: col((t) => t.startsWith("全部")),
        ontime: col((t) => t === "準時次數"),
        late: col((t) => t === "遲到次數"),
        absent: col((t) => t === "未到次數"),
        leave: col((t) => t === "請假次數"),
      };
    } else if (summary && !detail && r > summary.header) {
      detail = { header: r, idCol, nameCol };
    }
  });
  return { summary, detail };
}

async function parseRoster(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  const { summary } = findLayout(ws);
  if (!summary) throw new Error("找不到含「學號」「姓名」「準時次數」的名單表頭，請確認是點名系統匯出的 Excel。");
  const students = [];
  for (let r = summary.header + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const id = normalizeId(cellText(row.getCell(summary.idCol)));
    const name = cellText(row.getCell(summary.nameCol)).trim();
    if (!id || !name) break; // 統計表在第一個空列結束
    students.push({ id, name });
  }
  if (!students.length) throw new Error("名單是空的。");
  return students;
}

// ---------- 資料存取 ----------
async function getRoster() {
  return (await store().get("roster/meta", { type: "json" })) || null;
}
async function listSessions() {
  const s = store();
  const { blobs } = await s.list({ prefix: "sessions/" });
  const all = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return all.filter(Boolean).sort((a, b) => b.openedAt - a.openedAt);
}
const getSession = (id) => store().get(`sessions/${id}`, { type: "json" });
const saveSession = (sess) => store().setJSON(`sessions/${sess.id}`, sess);
async function listRecords(sessionId) {
  const s = store();
  const { blobs } = await s.list({ prefix: `rec/${sessionId}/` });
  const all = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return Object.fromEntries(all.filter(Boolean).map((r) => [r.studentId, r]));
}
async function newCode(sessions) {
  const used = new Set(sessions.filter((x) => x.open).map((x) => x.code));
  let code;
  do code = String(crypto.randomInt(0, 10000)).padStart(4, "0");
  while (used.has(code));
  return code;
}

// ---------- 匯出：把各場次寫回原始 Excel ----------
async function buildWorkbook() {
  const s = store();
  const file = await s.get("roster/file", { type: "arrayBuffer" });
  if (!file) throw new Error("尚未上傳名單 Excel。");
  const roster = await getRoster();
  const sessions = (await listSessions())
    .filter((x) => x.exported && x.createdAt >= roster.uploadedAt)
    .sort((a, b) => b.openedAt - a.openedAt); // 新的在左，與原檔一致
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(file));
  const ws = wb.worksheets[0];
  const { summary, detail } = findLayout(ws);
  const k = sessions.length;
  if (!k) return wb.xlsx.writeBuffer();

  const recs = await Promise.all(sessions.map((x) => listRecords(x.id)));
  const statusOf = (i, id) => recs[i][id]?.status || "未到";

  if (detail) {
    const first = detail.nameCol + 1; // 第一個日期欄
    let last = first;
    ws.getRow(detail.header).eachCell((c, col) => { if (col > last) last = col; });
    const lastRow = ws.rowCount;
    // 只搬動明細表的列，統計表不受影響
    for (let r = detail.header; r <= lastRow; r++) {
      const row = ws.getRow(r);
      const id = normalizeId(cellText(row.getCell(detail.idCol)));
      if (r > detail.header && !id) continue;
      const baseStyle = { ...row.getCell(first).style };
      for (let c = last; c >= first; c--) {
        const src = row.getCell(c), dst = row.getCell(c + k);
        dst.value = src.value;
        dst.style = { ...src.style };
      }
      sessions.forEach((sess, i) => {
        const cell = row.getCell(first + i);
        cell.style = baseStyle;
        cell.value = r === detail.header ? taipeiStamp(sess.openedAt) : statusOf(i, id);
      });
    }
    const w = ws.getColumn(first).width || 16;
    for (let c = first; c <= last + k; c++) ws.getColumn(c).width = Math.max(ws.getColumn(c).width || 0, w);
  }

  if (summary) {
    for (let r = summary.header + 1; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const id = normalizeId(cellText(row.getCell(summary.idCol)));
      if (!id) break;
      const add = (col, n) => {
        if (col < 0 || !n) return;
        const c = row.getCell(col);
        c.value = (Number(cellText(c)) || 0) + n;
      };
      let on = 0, late = 0, absent = 0, leave = 0;
      sessions.forEach((_, i) => {
        const st = statusOf(i, id);
        if (st === "準時") on++;
        else if (st === "遲到") late++;
        else if (st.startsWith("請假")) leave++;
        else absent++;
      });
      add(summary.total, k); add(summary.ontime, on); add(summary.late, late);
      add(summary.absent, absent); add(summary.leave, leave);
    }
  }
  return wb.xlsx.writeBuffer();
}

// ---------- 路由 ----------
async function teacher(req, parts) {
  const method = req.method;
  if (parts[0] === "login" && method === "POST") {
    const { password } = await req.json().catch(() => ({}));
    const want = env("TEACHER_PASSWORD");
    if (!want || !password || password.length !== want.length ||
        !crypto.timingSafeEqual(Buffer.from(password), Buffer.from(want))) {
      await new Promise((r) => setTimeout(r, 800));
      return fail("密碼錯誤", 401);
    }
    return json({ token: sign({ role: "teacher", exp: Date.now() + 12 * 3600e3 }) });
  }
  const auth = verify(bearer(req));
  if (auth?.role !== "teacher") return fail("請重新登入教師帳號", 401);
  const s = store();

  if (parts[0] === "state" && method === "GET") {
    const roster = await getRoster();
    const sessions = await listSessions();
    const counts = await Promise.all(sessions.map(async (x) => {
      const { blobs } = await s.list({ prefix: `rec/${x.id}/` });
      return blobs.length;
    }));
    return json({
      roster: roster && { filename: roster.filename, uploadedAt: roster.uploadedAt, count: roster.students.length },
      sessions: sessions.map((x, i) => ({ ...x, checked: counts[i], stale: roster ? x.createdAt < roster.uploadedAt : false })),
    });
  }

  if (parts[0] === "roster" && method === "POST") {
    const buf = Buffer.from(await req.arrayBuffer());
    if (buf.length > 5e6) return fail("檔案太大");
    let students;
    try { students = await parseRoster(buf); } catch (e) { return fail(e.message || "無法讀取 Excel"); }
    const filename = decodeURIComponent(req.headers.get("x-filename") || "attendance.xlsx");
    await s.set("roster/file", buf);
    await s.setJSON("roster/meta", { filename, uploadedAt: Date.now(), students });
    return json({ ok: true, count: students.length });
  }

  if (parts[0] === "export" && method === "GET") {
    const roster = await getRoster();
    try {
      const buf = await buildWorkbook();
      const name = (roster?.filename || "attendance.xlsx").replace(/\.xlsx$/i, "") + "_含網站點名.xlsx";
      return new Response(buf, {
        headers: {
          "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
          "cache-control": "no-store",
        },
      });
    } catch (e) { return fail(e.message || "匯出失敗", 500); }
  }

  if (parts[0] === "sessions") {
    const roster = await getRoster();
    if (!parts[1] && method === "POST") {
      if (!roster) return fail("請先上傳名單 Excel");
      const body = await req.json().catch(() => ({}));
      const sessions = await listSessions();
      for (const x of sessions.filter((x) => x.open)) { x.open = false; x.closedAt = Date.now(); await saveSession(x); }
      const now = Date.now();
      const sess = {
        id: crypto.randomUUID(), code: await newCode(sessions), title: String(body.title || "").slice(0, 60) || taipeiStamp(now),
        lateMinutes: Math.max(0, Math.min(180, Number(body.lateMinutes ?? 10) || 0)),
        openedAt: now, createdAt: now, closedAt: null, open: true, exported: true,
      };
      await saveSession(sess);
      return json(sess);
    }
    const sess = parts[1] && (await getSession(parts[1]));
    if (!sess) return fail("找不到場次", 404);

    if (!parts[2] && method === "GET") {
      const recs = await listRecords(sess.id);
      const rows = (roster?.students || []).map((st) => ({ ...st, record: recs[st.id] || null }));
      return json({ session: sess, rows });
    }
    if (!parts[2] && method === "PATCH") {
      const body = await req.json().catch(() => ({}));
      if (typeof body.exported === "boolean") sess.exported = body.exported;
      if (typeof body.title === "string" && body.title.trim()) sess.title = body.title.trim().slice(0, 60);
      if (body.lateMinutes != null) sess.lateMinutes = Math.max(0, Math.min(180, Number(body.lateMinutes) || 0));
      if (body.open === true) {
        for (const x of (await listSessions()).filter((x) => x.open && x.id !== sess.id)) { x.open = false; x.closedAt = Date.now(); await saveSession(x); }
        sess.open = true; sess.closedAt = null;
      }
      if (body.open === false) { sess.open = false; sess.closedAt = Date.now(); }
      if (body.rotateCode) sess.code = await newCode(await listSessions());
      await saveSession(sess);
      return json(sess);
    }
    if (!parts[2] && method === "DELETE") {
      const { blobs } = await s.list({ prefix: `rec/${sess.id}/` });
      const dev = await s.list({ prefix: `dev/${sess.id}/` });
      await Promise.all([...blobs, ...dev.blobs].map((b) => s.delete(b.key)));
      await s.delete(`sessions/${sess.id}`);
      return json({ ok: true });
    }
    // 一次登記多位學生請假：學號可用空白、逗號或換行分隔；已點名的學生也會改成請假。
    if (parts[2] === "leave" && method === "POST") {
      const body = await req.json().catch(() => ({}));
      const status = body.status === "請假(事假)" ? "請假(事假)" : "請假(病假)";
      const ids = [...new Set(String(body.ids || "").split(/[\s,，、;；]+/).map(normalizeId).filter(Boolean))];
      if (!ids.length) return fail("請輸入學號");
      const updated = [], notFound = [];
      for (const id of ids) {
        const st = roster?.students.find((x) => x.id === id);
        if (!st) { notFound.push(id); continue; }
        const key = `rec/${sess.id}/${id}`;
        const old = await s.get(key, { type: "json" });
        await s.setJSON(key, { ...(old || { studentId: id, time: null }), status, manual: true });
        updated.push({ id, name: st.name, was: old?.status || "未到" });
      }
      return json({ updated, notFound, status });
    }
    if (parts[2] === "records" && parts[3] && method === "PUT") {
      const id = normalizeId(parts[3]);
      const st = roster?.students.find((x) => x.id === id);
      if (!st) return fail("名單中沒有這個學號", 404);
      const { status } = await req.json().catch(() => ({}));
      const key = `rec/${sess.id}/${id}`;
      if (status === "未到") { await s.delete(key); return json({ ok: true }); }
      if (!STATUSES.includes(status)) return fail("狀態不正確");
      const old = await s.get(key, { type: "json" });
      await s.setJSON(key, { ...(old || { studentId: id, time: null }), status, manual: true });
      return json({ ok: true });
    }
  }
  return fail("Not found", 404);
}

async function student(req, parts) {
  const s = store();
  if (parts[0] === "login" && req.method === "POST") {
    const { code } = await req.json().catch(() => ({}));
    const c = String(code || "").normalize("NFKC").replace(/\D/g, "");
    const sess = (await listSessions()).find((x) => x.open && x.code === c);
    if (!sess) {
      await new Promise((r) => setTimeout(r, 600));
      return fail("點名代碼錯誤，或點名已結束", 401);
    }
    return json({
      token: sign({ role: "student", sid: sess.id, exp: Date.now() + 3 * 3600e3 }),
      title: sess.title,
    });
  }
  const auth = verify(bearer(req));
  if (auth?.role !== "student") return fail("請重新輸入點名代碼", 401);
  const sess = await getSession(auth.sid);
  if (!sess || !sess.open) return fail("這場點名已結束，請洽老師", 403);
  const roster = await getRoster();
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const id = normalizeId(body.studentId);
  const st = roster?.students.find((x) => x.id === id);

  if (parts[0] === "lookup" && req.method === "POST") {
    if (!st) return fail("名單中沒有這個學號，請再確認一次", 404);
    const rec = await s.get(`rec/${sess.id}/${id}`, { type: "json" });
    return json({ studentId: id, name: maskName(st.name), already: !!rec, time: rec?.time || null });
  }

  if (parts[0] === "checkin" && req.method === "POST") {
    if (!st) return fail("名單中沒有這個學號，請再確認一次", 404);
    const device = String(body.deviceId || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64);
    if (!device) return fail("缺少裝置識別，請重新整理頁面");
    const devKey = `dev/${sess.id}/${device}`;
    const usedBy = await s.get(devKey, { type: "text" });
    if (usedBy && usedBy !== id) return fail("這台裝置本場已幫其他學號點過名，每台裝置只能點一位", 409);
    const key = `rec/${sess.id}/${id}`;
    const existing = await s.get(key, { type: "json" });
    if (existing) {
      return json({ ok: true, already: true, name: maskName(st.name), status: existing.status, time: existing.time });
    }
    const now = Date.now();
    const status = now > sess.openedAt + sess.lateMinutes * 60e3 ? "遲到" : "準時";
    const ip = req.headers.get("x-nf-client-connection-ip") || "";
    await s.setJSON(key, { studentId: id, status, time: now, device, ip });
    await s.set(devKey, id);
    return json({ ok: true, name: maskName(st.name), status, time: now });
  }
  return fail("Not found", 404);
}

export default async (req) => {
  if (!env("TOKEN_SECRET") || !env("TEACHER_PASSWORD")) return fail("伺服器尚未設定密碼", 500);
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  try {
    if (parts[0] === "teacher") return await teacher(req, parts.slice(1));
    if (parts[0] === "student") return await student(req, parts.slice(1));
    return fail("Not found", 404);
  } catch (e) {
    console.error(e);
    return fail("伺服器錯誤：" + (e.message || e), 500);
  }
};

export const config = { path: "/api/*" };

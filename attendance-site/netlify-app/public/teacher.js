// 教師端：登入、開關場次、看即時名單、手動改狀態、上傳名單、下載寫回後的 Excel。
const $ = (id) => document.getElementById(id);
const STATUSES = ["準時", "遲到", "未到", "請假(病假)", "請假(事假)"];
let token = sessionStorage.getItem("tToken");
let state = null, detailId = null;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (ms) => ms ? new Date(ms).toLocaleString("zh-TW", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }) : "";
const fmtT = (ms) => ms ? new Date(ms).toLocaleTimeString("zh-TW", { hour12: false }) : "";
const msg = (id, text, kind = "err") => { $(id).textContent = text || ""; $(id).className = "msg " + kind; };

async function api(path, { method = "GET", body, raw, headers = {} } = {}) {
  const res = await fetch("/api/teacher/" + path, {
    method,
    headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body ? { "content-type": "application/json" } : {}), ...headers },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  if (res.status === 401 && path !== "login") { logout(); throw new Error("登入已過期"); }
  if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "發生錯誤"); }
  return res;
}
const apiJson = async (p, o) => (await api(p, o)).json();

function logout() { token = null; sessionStorage.removeItem("tToken"); $("app").classList.add("hidden"); $("login").classList.remove("hidden"); }

$("btn-login").onclick = async () => {
  try {
    const r = await apiJson("login", { method: "POST", body: { password: $("pw").value } });
    token = r.token; sessionStorage.setItem("tToken", token); start();
  } catch (e) { msg("login-msg", e.message); }
};
$("pw").addEventListener("keydown", (e) => e.key === "Enter" && $("btn-login").click());

async function refresh() {
  state = await apiJson("state");
  const r = state.roster;
  $("roster-info").textContent = r ? `目前名單：${r.filename}（${r.count} 位學生，上傳於 ${fmt(r.uploadedAt)}）` : "尚未上傳名單，請先上傳點名系統匯出的 Excel。";

  $("sessions").innerHTML = state.sessions.map((s) => `
    <tr>
      <td>${esc(s.title)}</td>
      <td>${fmt(s.openedAt)}</td>
      <td>${s.open ? '<span class="pill open">點名中</span>' : '<span class="pill">已結束</span>'}</td>
      <td>${s.checked}${r ? " / " + r.count : ""}</td>
      <td>${s.stale ? '<span class="muted">舊名單</span>' : `<input type="checkbox" data-exp="${s.id}" ${s.exported ? "checked" : ""}>`}</td>
      <td class="row">
        <button class="ghost small" data-view="${s.id}">名單</button>
        ${s.open ? "" : `<button class="ghost small" data-reopen="${s.id}">重新開放</button>`}
        <button class="danger small" data-del="${s.id}">刪除</button>
      </td>
    </tr>`).join("") || '<tr><td colspan="6" class="muted">還沒有場次</td></tr>';

  // 請假的場次選單：保留老師目前的選擇，沒有選過就預設最新一場
  const sel = $("leave-session"), keep = sel.value;
  sel.innerHTML = state.sessions.filter((s) => !s.stale)
    .map((s) => `<option value="${s.id}">${esc(s.title)}（${fmt(s.openedAt)}${s.open ? "・點名中" : ""}）</option>`).join("")
    || '<option value="">請先開始一場點名</option>';
  if (keep && [...sel.options].some((o) => o.value === keep)) sel.value = keep;

  const live = state.sessions.find((s) => s.open);
  $("live").classList.toggle("hidden", !live);
  if (live) {
    const url = location.origin + "/";
    $("live-title").textContent = live.title;
    $("live-url").textContent = url.replace(/^https?:\/\//, "");
    if ($("live-code").textContent !== live.code) {
      $("live-code").textContent = live.code;
      const qr = qrcode(0, "M"); qr.addData(url + "?code=" + live.code); qr.make();
      $("qr").innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
    }
    $("live-count").textContent = `${live.checked} / ${r ? r.count : "?"}`;
    $("live-late").textContent = `已點名・開始後 ${live.lateMinutes} 分鐘算遲到`;
    $("live").dataset.id = live.id;
  }
  // 老師正在下拉選單改狀態時先不重畫，避免選到一半被重設
  if (detailId && !document.activeElement?.dataset?.sid) await showDetail(detailId);
}

async function showDetail(id) {
  detailId = id;
  const d = await apiJson("sessions/" + id);
  $("detail").classList.remove("hidden");
  $("detail-title").textContent = d.session.title + (d.session.open ? "（點名中）" : "");
  const count = (st) => d.rows.filter((x) => (x.record?.status || "未到") === st).length;
  $("detail-sum").textContent = STATUSES.map((s) => `${s} ${count(s)}`).join("・");
  // 未到的排前面，方便老師點名時一眼看出誰還沒到
  const rows = [...d.rows].sort((a, b) => (!!a.record - !!b.record) || a.id.localeCompare(b.id));
  $("detail-rows").innerHTML = rows.map((x) => {
    const st = x.record?.status || "未到";
    return `<tr class="${x.record ? "" : "absent"}">
      <td>${esc(x.id)}</td><td>${esc(x.name)}</td>
      <td><select data-sid="${esc(x.id)}" class="s-${esc(st)}">${STATUSES.map((s) => `<option ${s === st ? "selected" : ""}>${s}</option>`).join("")}</select></td>
      <td class="muted">${fmtT(x.record?.time)}${x.record?.manual ? "（手動）" : ""}</td></tr>`;
  }).join("");
}

document.addEventListener("click", async (e) => {
  const t = e.target.closest("button"); if (!t) return;
  try {
    if (t.dataset.view) { await showDetail(t.dataset.view); $("detail").scrollIntoView({ behavior: "smooth" }); }
    if (t.dataset.reopen && confirm("重新開放這場點名？（其他進行中的場次會結束）")) { await api("sessions/" + t.dataset.reopen, { method: "PATCH", body: { open: true } }); await refresh(); }
    if (t.dataset.del && confirm("確定刪除這場點名與所有紀錄？無法復原。")) {
      await api("sessions/" + t.dataset.del, { method: "DELETE" });
      if (detailId === t.dataset.del) { detailId = null; $("detail").classList.add("hidden"); }
      await refresh();
    }
  } catch (err) { alert(err.message); }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  try {
    if (el.dataset.exp) await api("sessions/" + el.dataset.exp, { method: "PATCH", body: { exported: el.checked } });
    if (el.dataset.sid) { await api(`sessions/${detailId}/records/${encodeURIComponent(el.dataset.sid)}`, { method: "PUT", body: { status: el.value } }); await refresh(); }
  } catch (err) { alert(err.message); }
});

$("btn-open").onclick = async () => {
  try {
    const s = await apiJson("sessions", { method: "POST", body: { title: $("new-title").value, lateMinutes: Number($("new-late").value) } });
    $("new-title").value = ""; msg("open-msg", "");
    detailId = s.id; await refresh(); window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (e) { msg("open-msg", e.message); }
};
$("btn-leave").onclick = async () => {
  const id = $("leave-session").value;
  if (!id) return msg("leave-msg", "請先選擇場次");
  try {
    const r = await apiJson(`sessions/${id}/leave`, { method: "POST", body: { ids: $("leave-ids").value, status: $("leave-type").value } });
    const ok = r.updated.map((x) => `${x.name}（${x.id}）`).join("、");
    const bad = r.notFound.length ? `；名單中找不到：${r.notFound.join("、")}` : "";
    msg("leave-msg", (ok ? `已登記${r.status}：${ok}` : "沒有登記任何學生") + bad, r.notFound.length ? "err" : "ok");
    if (r.updated.length) $("leave-ids").value = "";
    detailId = id; await refresh();
  } catch (e) { msg("leave-msg", e.message); }
};
$("leave-ids").addEventListener("keydown", (e) => e.key === "Enter" && $("btn-leave").click());
$("btn-close").onclick = async () => { if (confirm("結束點名？結束後學生就不能再登入。")) { await api("sessions/" + $("live").dataset.id, { method: "PATCH", body: { open: false } }); await refresh(); } };
$("btn-rotate").onclick = async () => { await api("sessions/" + $("live").dataset.id, { method: "PATCH", body: { rotateCode: true } }); await refresh(); };
$("btn-view-live").onclick = () => showDetail($("live").dataset.id);
$("btn-hide").onclick = () => { detailId = null; $("detail").classList.add("hidden"); };

$("file").onchange = async () => {
  const f = $("file").files[0]; if (!f) return;
  if (state?.roster && !confirm("上傳新的名單 Excel 後，下載時會以新檔為基礎，之前的場次不會再寫入。確定上傳？")) { $("file").value = ""; return; }
  try {
    const r = await apiJson("roster", { method: "POST", raw: await f.arrayBuffer(), headers: { "x-filename": encodeURIComponent(f.name) } });
    msg("roster-msg", `已載入 ${r.count} 位學生`, "ok"); await refresh();
  } catch (e) { msg("roster-msg", e.message); }
  $("file").value = "";
};

$("btn-export").onclick = async () => {
  try {
    const res = await api("export");
    const name = decodeURIComponent((res.headers.get("content-disposition") || "").split("''")[1] || "attendance.xlsx");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(await res.blob()), download: name });
    a.click(); URL.revokeObjectURL(a.href);
  } catch (e) { msg("roster-msg", e.message); }
};

let timer;
async function start() {
  $("login").classList.add("hidden"); $("app").classList.remove("hidden");
  try { await refresh(); } catch (e) { return; }
  clearInterval(timer);
  timer = setInterval(() => token && refresh().catch(() => {}), 5000); // 每 5 秒更新人數
}
if (token) start();

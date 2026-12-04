// 學生端流程：點名代碼登入 → 輸入學號 → 確認姓名 → 送出。
const $ = (id) => document.getElementById(id);
const steps = ["step-login", "step-id", "step-confirm", "step-done"];
const show = (id) => steps.forEach((s) => $(s).classList.toggle("hidden", s !== id));
const msg = (id, text, kind = "err") => { const m = $(id); m.textContent = text || ""; m.className = "msg " + kind; };

// 每台裝置一個識別碼，同一場點名一台裝置只能簽一位學生，減少代簽。
let deviceId = localStorage.getItem("deviceId");
if (!deviceId) { deviceId = crypto.randomUUID(); localStorage.setItem("deviceId", deviceId); }

let token = sessionStorage.getItem("stuToken");
let current = null;

async function api(path, body) {
  const res = await fetch("/api/student/" + path, {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
    body: JSON.stringify(body || {}),
  });
  const data = await res.json().catch(() => ({ error: "連線失敗" }));
  if (res.status === 401 || res.status === 403) {
    token = null; sessionStorage.removeItem("stuToken");
  }
  if (!res.ok) throw Object.assign(new Error(data.error || "發生錯誤"), { status: res.status });
  return data;
}
const fmt = (ms) => new Date(ms).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function busy(btn, on) { $(btn).disabled = on; }

$("btn-login").onclick = async () => {
  const code = $("code").value.trim();
  if (!/^\d{4}$/.test(code)) return msg("login-msg", "請輸入 4 位數字代碼");
  busy("btn-login", true); msg("login-msg", "");
  try {
    const r = await api("login", { code });
    token = r.token; sessionStorage.setItem("stuToken", token); sessionStorage.setItem("stuTitle", r.title);
    $("sess-title").textContent = r.title + "・輸入學號";
    show("step-id"); $("sid").focus();
  } catch (e) { msg("login-msg", e.message); }
  busy("btn-login", false);
};

$("btn-lookup").onclick = async () => {
  const studentId = $("sid").value.trim();
  if (!studentId) return msg("id-msg", "請輸入學號");
  busy("btn-lookup", true); msg("id-msg", "");
  try {
    const r = await api("lookup", { studentId });
    current = r;
    $("c-name").textContent = r.name;
    $("c-sid").textContent = r.studentId;
    $("btn-confirm").textContent = r.already ? "已點過名，查看紀錄" : "確定點名";
    msg("confirm-msg", "");
    show("step-confirm");
  } catch (e) {
    if (e.status === 401 || e.status === 403) { show("step-login"); msg("login-msg", e.message); }
    else msg("id-msg", e.message);
  }
  busy("btn-lookup", false);
};

$("btn-confirm").onclick = async () => {
  busy("btn-confirm", true);
  try {
    const r = await api("checkin", { studentId: current.studentId, deviceId });
    $("d-status").textContent = r.already ? "你已經點過名了" : "點名成功（" + r.status + "）";
    $("d-who").textContent = r.name + "・" + current.studentId;
    $("d-time").textContent = "登記時間 " + fmt(r.time);
    show("step-done");
  } catch (e) {
    if (e.status === 401 || e.status === 403) { show("step-login"); msg("login-msg", e.message); }
    else msg("confirm-msg", e.message);
  }
  busy("btn-confirm", false);
};

$("btn-back").onclick = () => { show("step-id"); $("sid").select(); };
$("code").addEventListener("keydown", (e) => e.key === "Enter" && $("btn-login").click());
$("sid").addEventListener("keydown", (e) => e.key === "Enter" && $("btn-lookup").click());

// 網址帶 ?code=1234（掃 QR code）時自動填入
const q = new URLSearchParams(location.search).get("code");
if (q) { $("code").value = q.replace(/\D/g, "").slice(0, 4); history.replaceState(null, "", "/"); }
if (token) { $("sess-title").textContent = (sessionStorage.getItem("stuTitle") || "") + "・輸入學號"; show("step-id"); }
else if (q) $("btn-login").click();

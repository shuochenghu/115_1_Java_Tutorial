import { api, byId, feedback, post, run, taipeiTime } from "./api.js";

const start = byId("start");
const upload = byId("upload");
const leave = byId("leave");
const leaveSession = byId("leave-session");
const close = byId("close");
const copy = byId("copy");
const url = byId("student-url");
const refreshError = "無法讀取教師管理資訊，請重新整理頁面。";
let activeSessionId = "";

function show(data) {
  const session = data.session;
  const opened = Boolean(session?.open);
  activeSessionId = opened ? session.id : "";
  upload.hidden = Boolean(data.filename);
  start.hidden = !data.filename || opened;
  byId("active").hidden = !opened;
  byId("download").hidden = !data.filename;
  byId("workbook-name").hidden = !data.filename;
  byId("workbook-name").textContent = data.filename || "";
  byId("count").textContent = data.count;
  byId("leave-count").textContent = data.leaveCount;
  byId("total").textContent = data.rosterCount;
  byId("leave-panel").hidden = !data.sessions.length;
  if (leaveSession.options.length !== data.sessions.length) {
    leaveSession.replaceChildren(...data.sessions.toReversed().map((item) =>
      new Option(item.label + " · " + taipeiTime(item.started), item.id)));
  }
  if (session) {
    const status = opened ? "點名開放中" : "點名已結束";
    const count = opened ? "" : "，出席 " + data.count + " 人、請假 " + data.leaveCount + " 人";
    byId("session-state").textContent = session.label + " · " + status + count + " · " + taipeiTime(session.started);
  } else {
    byId("session-state").textContent = data.filename
      ? "已載入 " + data.rosterCount + " 位學生。"
      : "載入 Excel 後即可開啟場次。";
  }
  url.value = data.studentUrl || url.value;
  copy.disabled = !url.value;
}

upload.addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, async () => {
    const file = byId("xlsx").files[0];
    await api("/api/teacher/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "X-Workbook-Filename": encodeURIComponent(file.name),
      },
      body: file,
    });
    show(await api("/api/teacher"));
  });
});
start.addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, async () => {
    show(await post("/api/teacher/start", { label: byId("label").value }));
    start.reset();
  });
});
close.addEventListener("click", () => run(close, async () => {
  show(await post("/api/teacher/close", { sessionId: activeSessionId }));
}));
leave.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = byId("leave-result");
  result.hidden = true;
  run(event.submitter, async () => {
    const field = byId("leave-id");
    const data = await post("/api/teacher/leave", { sessionId: leaveSession.value, studentId: field.value });
    show(data);
    const action = data.replaced ? "已從出席改為請假" : "已登記請假";
    result.textContent = data.label + " · " + data.studentId + " " + action;
    result.hidden = false;
    field.value = "";
    field.focus();
  });
});
copy.addEventListener("click", () => run(copy, async () => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(url.value);
    feedback("已複製學生入口網址。", true);
  } else {
    url.focus();
    url.select();
    feedback("請按 Ctrl+C 複製已選取的學生入口網址。", true);
  }
}));

async function refresh() {
  try {
    show(await api("/api/teacher"));
  } catch {
    byId("session-state").textContent = refreshError;
  }
}
await refresh();
window.setInterval(() => {
  if (!byId("active").hidden && document.visibilityState === "visible") refresh();
}, 5000);


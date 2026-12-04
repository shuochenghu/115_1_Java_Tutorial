import { api, byId, feedback, post, run, taipeiTime } from "./api.js";

const login = byId("login");
const checkIn = byId("check-in");
const logout = byId("logout");
const retry = byId("retry");
const panel = byId("panel");

function show(data, focus = false) {
  byId("waiting").hidden = data.open;
  byId("waiting-title").textContent = "目前沒有開放點名";
  byId("waiting-copy").textContent = "老師開啟點名後，請重新整理狀態。";
  retry.hidden = data.open;
  byId("event").hidden = !data.open;
  byId("event-name").textContent = data.label;
  login.hidden = !data.open || data.signedIn;
  checkIn.hidden = !data.open || !data.signedIn || Boolean(data.recordedAt);
  logout.hidden = !data.signedIn;
  byId("success").hidden = !data.recordedAt;
  if (data.recordedAt) {
    byId("success-title").textContent = data.status === "請假" ? "老師已登記請假" : "點名成功";
    byId("recorded").textContent = "已登記於 " + taipeiTime(data.recordedAt) + "（台灣時間）";
    if (focus) byId("success-title").focus();
  } else if (focus) {
    if (!checkIn.hidden) byId("student-id").focus();
    if (!login.hidden) byId("code").focus();
  }
  panel.setAttribute("aria-busy", "false");
}

async function refresh(focus = false) {
  try {
    show(await api("/api/student"), focus);
  } catch {
    byId("waiting-title").textContent = "暫時無法連線";
    byId("waiting-copy").textContent = "請確認與教師電腦連接同一網路。";
    retry.hidden = false;
    panel.setAttribute("aria-busy", "false");
  }
}

login.addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, async () => {
    try {
      const data = await post("/api/login", { code: byId("code").value });
      login.reset();
      show(data, true);
    } catch (error) {
      if (error.status === 409) await refresh();
      throw error;
    }
  });
});

checkIn.addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, async () => {
    try {
      const result = await post("/api/attendance", { studentId: byId("student-id").value });
      show({ open: true, signedIn: true, label: byId("event-name").textContent, ...result }, true);
      checkIn.reset();
    } catch (error) {
      if (error.status === 409 || error.status === 401) await refresh(true);
      throw error;
    }
  });
});

logout.addEventListener("click", () => run(logout, async () => {
  await post("/api/logout");
  checkIn.reset();
  await refresh(true);
}));

retry.addEventListener("click", () => {
  feedback();
  refresh(true);
});

refresh();


export const byId = (id) => document.getElementById(id);

export async function api(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "操作失敗，請再試一次。");
    error.status = response.status;
    throw error;
  }
  return data;
}

export function post(path, payload = {}) {
  return api(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function feedback(message = "", good = false) {
  const box = byId("feedback");
  box.textContent = message;
  box.classList.toggle("good", good);
  box.hidden = !message;
}

export function taipeiTime(raw) {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    dateStyle: "medium",
    timeStyle: "medium",
    hourCycle: "h23",
  }).format(new Date(raw));
}

export async function run(button, action) {
  button.disabled = true;
  feedback();
  try {
    await action();
  } catch (error) {
    feedback(error instanceof TypeError ? "連線有問題，請稍後再試。" : error.message);
  } finally {
    button.disabled = false;
  }
}


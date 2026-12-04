import { byId, post, run } from "./api.js";

const setup = byId("setup");
setup.addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, async () => {
    await post("/api/teacher/claim", { code: byId("setup-code").value });
    location.replace("/teacher");
  });
});


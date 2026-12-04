import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const project = new URL("./", import.meta.url);
const read = (path) => readFile(new URL(path, project), "utf8");
const ui = existsSync(new URL("web/index.html", project)) ? "web/" : "../web/";
const routes = {
  "/": ["index.html", "text/html"],
  "/teacher": ["teacher.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/student.js": ["student.js", "text/javascript"],
  "/teacher.js": ["teacher.js", "text/javascript"],
  "/api.js": ["api.js", "text/javascript"],
  "/setup.js": ["setup.js", "text/javascript"],
};
const assets = Object.fromEntries(await Promise.all(
  Object.entries(routes).map(async ([route, [filename, type]]) => {
    const content = await read((route === "/setup.js" ? "" : ui) + filename);
    return [route, [type + "; charset=utf-8", content
      .replace("請將網址提供給與教師電腦同一網路的學生。", "請將學生入口網址分享給班上學生。")
      .replace("請確認與教師電腦連接同一網路。", "請確認網路連線後重試。")]];
  }),
));
const parts = await Promise.all(["xlsx.mjs", "worker.mjs"].map(read));
await Promise.all(["dist/server/", "dist/.openai/"].map((path) =>
  mkdir(new URL(path, project), { recursive: true })));
await Promise.all([
  writeFile(new URL("dist/server/index.js", project), [
    "const ASSETS = " + JSON.stringify(assets) + ";",
    ...parts,
  ].join("\n\n")),
  writeFile(new URL("dist/.openai/hosting.json", project), await read(".openai/hosting.json")),
]);


import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = path.dirname(fileURLToPath(import.meta.url));
const stage = process.argv[2] && path.resolve(process.argv[2]);
if (!stage || stage === source ||
    path.relative(source, stage).split(path.sep)[0] !== "..") {
  throw new Error("請指定雲端版目錄以外的專用部署檢出路徑。");
}
await mkdir(stage, { recursive: true });
const entries = [
  ".openai", "drizzle", "build.mjs", "package.json", "setup.js", "worker.mjs", "xlsx.mjs", ".gitignore",
];
for (const name of entries) {
  await cp(path.join(source, name), path.join(stage, name), { recursive: true });
}
await cp(path.join(source, "../web"), path.join(stage, "web"), { recursive: true });


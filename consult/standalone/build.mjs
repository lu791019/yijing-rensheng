// 組裝易理人生獨立版：node consult/standalone/build.mjs
// 畫面、卦象資料、規則、提示詞都在 consult/core/；樣式與插畫沿用 consult/muse/client/src。輸出到 dist/
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "../core/build-app.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(fs.readFileSync(path.join(root, "version.json"), "utf8"));
await buildApp({ build, root, entry: path.join(root, "src", "main.js"), out: path.join(root, "dist"), version });

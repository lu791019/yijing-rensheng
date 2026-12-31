// 組裝易理人生獨立版：node consult/standalone/build.mjs
// 需要 esbuild（npm i -D esbuild）。輸出到 consult/standalone/dist/
// 畫面、卦象資料、規則、提示詞都在 consult/core/；樣式與插畫沿用 consult/muse/client/src。
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MUSE = path.join(HERE, "..", "muse", "client", "src");
const CORE = path.join(HERE, "..", "core");
const DIST = path.join(HERE, "dist");


// 字級放大（視覺審視後的字級表）：木子原稿的字級偏小，打包時統一換算。TYPE=0 可組裝原字級做對照
const TYPE_ON = process.env.TYPE !== "0";
function typeScale(px) {
  if (px <= 11.5) return 14;
  if (px <= 12.5) return 15;
  if (px <= 13.5) return 16;
  if (px <= 14.5) return 17;
  if (px <= 15.5) return 18; // 內文 18px
  if (px <= 16.5) return 19;
  if (px <= 17.5) return 20;
  if (px <= 18.5) return 21;
  if (px <= 19) return 22;
  if (px <= 20) return 23;
  return Math.round(px * 1.12);
}
function bumpType(css) {
  if (!TYPE_ON) return css;
  return css.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (_, n) => "font-size:" + typeScale(parseFloat(n)) + "px")
    .replace(/font-size:clamp\((\d+)px,([\d.]+)vw,(\d+)px\)/g, (_, a, v, c) => "font-size:clamp(" + Math.round(a * 1.06) + "px," + v + "vw," + Math.round(c * 1.04) + "px)");
}

const scaleView = {
  name: "scale-view",
  setup(b) {
    b.onLoad({ filter: /core[\\/](view|markup)\.js$/ }, async (args) => ({ contents: bumpType(await fs.promises.readFile(args.path, "utf8")), loader: "js" }));
  },
};

// core/ 是從這一版 legacy.ts 拆出來的。木子之後若改了 legacy.ts，這裡提醒要手動把改動搬進 core/，再更新這個值
const LEGACY_SHA = "cdf144bc10f401fd33734fee9673d46569be56bb480a735317cd7b19ab60c3d9";
if (createHash("sha256").update(fs.readFileSync(path.join(MUSE, "legacy.ts"))).digest("hex") !== LEGACY_SHA)
  console.warn("注意：consult/muse/client/src/legacy.ts 有新改動，還沒搬進 consult/core/。搬完後請更新 build.mjs 的 LEGACY_SHA。");

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });

await build({
  entryPoints: [path.join(HERE, "src", "main.js")],
  bundle: true,
  format: "iife",
  target: ["es2019", "safari13"],
  minify: true,
  outfile: path.join(DIST, "app.js"),
  plugins: [scaleView],
  logLevel: "warning",
});

// 樣式：木子的 theme.css 用 Tailwind v4，這裡正式編譯（掃描 muse 原始碼的 class），再接上獨立版的附加樣式
const TMP = path.join(HERE, ".build");
fs.mkdirSync(TMP, { recursive: true });
const theme = fs.readFileSync(path.join(MUSE, "theme.css"), "utf8");
fs.writeFileSync(path.join(TMP, "theme.css"), theme.replace('@import "tailwindcss";', '@import "tailwindcss" source("../../core");'));
const twBin = path.join(HERE, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
execFileSync(process.execPath, [twBin, "-i", path.join(TMP, "theme.css"), "-o", path.join(TMP, "tw.css"), "--minify"], { cwd: HERE, stdio: "inherit" });
fs.writeFileSync(path.join(DIST, "app.css"), bumpType(fs.readFileSync(path.join(TMP, "tw.css"), "utf8") + "\n" + fs.readFileSync(path.join(HERE, "src", "standalone.css"), "utf8")) + (TYPE_ON ? "\n" + fs.readFileSync(path.join(HERE, "src", "type-fix.css"), "utf8") : ""));

for (const f of fs.readdirSync(path.join(MUSE, "assets"))) {
  if (f.endsWith(".webp")) fs.copyFileSync(path.join(MUSE, "assets", f), path.join(DIST, "assets", f));
}
const version = JSON.parse(fs.readFileSync(path.join(HERE, "version.json"), "utf8")).version;
fs.writeFileSync(
  path.join(DIST, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>易理人生．生涯諮詢</title><meta name="yj-version" content="${version}">
<link rel="stylesheet" href="app.css"></head>
<body><div id="app"></div><script src="app.js"></script></body></html>
`,
);
console.log("built", version, "→", DIST);

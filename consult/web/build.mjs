// 組裝網站版：npm run build → public/
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "../core/build-app.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const out = path.join(root, "public");
await buildApp({
  build, root, out, version,
  entry: path.join(root, "src", "main.js"),
  head: '<meta name="robots" content="noindex"><meta name="theme-color" content="#f6efe0"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">\n',
});
fs.writeFileSync(path.join(out, "manifest.webmanifest"), JSON.stringify({
  name: "易理人生．生涯諮詢", short_name: "易理人生", lang: "zh-Hant", start_url: "/", display: "standalone",
  icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  background_color: "#f6efe0", theme_color: "#f6efe0",
}));
for (const f of fs.readdirSync(path.join(root, "static"))) fs.copyFileSync(path.join(root, "static", f), path.join(out, f));

// 後端連同 ../core 打包成一個檔案：Vercel 的函式只帶得到這個資料夾裡的檔案
await build({
  entryPoints: [path.join(root, "lib", "handler.js")], outfile: path.join(root, ".build", "server.js"),
  bundle: true, platform: "node", format: "esm", target: "node22", charset: "utf8", logLevel: "warning",
});

// 本機測試：npm run dev → http://127.0.0.1:3000（只供這台電腦使用；正式環境由 Vercel 執行 api/）
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { interpretFromEnv } from "./lib/handler.js";

const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".webp": "image/webp", ".webmanifest": "application/manifest+json" };
const port = Number(process.env.PORT || 3000);
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname === "/api/interpret") {
      const ac = new AbortController();
      res.on("close", () => { if (!res.writableEnded) ac.abort(); });
      const body = req.method === "POST" ? Readable.toWeb(req) : undefined;
      const r = await interpretFromEnv(new Request(url, { method: req.method, headers: req.headers, body, duplex: "half", signal: ac.signal }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      for await (const c of r.body) res.write(c);
      return res.end();
    }
    const f = path.join(PUB, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname));
    if (!f.startsWith(PUB + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPE[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  } catch (e) { if (!res.headersSent) res.writeHead(500); res.end(); }
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));

// 網站版 AI 接口：只送個案狀態給自己的伺服器，提示詞由伺服器組（這裡刻意不引用 core/prompts.js）
import { cleanOutput } from "../../core/output.js";

const KEY = "yjrs-access-code";
export const accessCode = {
  get: () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } },
  set: (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} },
};
function fail(code, message) { const e = new Error(message || code); e.code = code; return e; }

export async function interpret(kind, input, onText) {
  if (!accessCode.get()) throw fail("no_key");
  let r;
  try {
    r = await fetch("/api/interpret", {
      method: "POST",
      headers: { "content-type": "application/json", "x-access-code": encodeURIComponent(accessCode.get()) },
      body: JSON.stringify({ kind, input }),
    });
  } catch (e) { throw fail("offline"); }
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw fail(j.code || "http_" + r.status, j.message);
  }
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = "", text = "", done = false;
  const line = (l) => {
    if (!l) return;
    const o = JSON.parse(l);
    if (o.error) throw fail(o.error);
    if (o.done) done = true;
    if (o.t) { text += o.t; if (onText && text.includes("【")) onText(cleanOutput(text)); }
  };
  for (;;) {
    let c;
    try { c = await reader.read(); } catch (e) { throw fail("offline"); }
    buf += c.done ? dec.decode() : dec.decode(c.value, { stream: true });
    const ls = buf.split("\n");
    buf = ls.pop();
    ls.forEach(line);
    if (c.done) break;
  }
  if (!done) throw fail("offline"); // 沒收到結束記號＝中途斷線，不當成完整解讀
  const out = cleanOutput(text);
  if (!out) throw fail("empty");
  return { text: out };
}

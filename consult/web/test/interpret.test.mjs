import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { createInterpret } from "../lib/interpret.js";
import { codeGate } from "../lib/access.js";
import { parseRequest } from "../lib/validate.js";
import { buildPrompt, OUTPUT_RULES, KINDS } from "../../core/prompts.js";
import { cases } from "../../core/test/cases.mjs";
import { fakeAI } from "./fake-ai.mjs";

const CODE = "測試通行碼-2026-abcdef";
const input = { cat: "工作發展", q: "想轉職可以嗎？", sea: { 人: "冬", 地: "春", 天: "夏" }, mv: [0], awSel: ["0-3"], counselor: { name: "輝哥", style: "溫暖陪伴" }, background: "秘密背景", question: "", prep: [], thread: [], previous: {} };
const req = (body, code = CODE, extra = {}) => new Request("http://x/api/interpret", { method: "POST", headers: { "x-access-code": encodeURIComponent(code) }, body: typeof body === "string" ? body : JSON.stringify(body), ...extra });

async function run(opt, r = req({ kind: "benread", input }), gate = codeGate(CODE)) {
  const ai = await fakeAI(opt), logs = [];
  try {
    const h = createInterpret({ client: new Anthropic({ apiKey: "test", baseURL: ai.url, maxRetries: 0 }), authorize: gate, model: "test-model", effort: "medium", log: (l) => logs.push(l) });
    const res = await h(r), text = await res.text();
    const lines = res.headers.get("content-type").includes("ndjson") ? text.trim().split("\n").map((l) => JSON.parse(l)) : null;
    return { status: res.status, lines, json: lines ? null : JSON.parse(text), calls: ai.calls, logs };
  } finally { ai.close(); }
}

test("正常：逐段送出，最後一行是 done；送給 AI 的是伺服器組的提示詞", async () => {
  const r = await run({});
  assert.deepEqual(r.lines, [{ t: "【現在的處境】\n" }, { t: "先穩住。" }, { done: true }]);
  const b = r.calls[0].body;
  assert.equal(b.messages[0].content, buildPrompt("benread", parseRequest({ kind: "benread", input }).input) + OUTPUT_RULES);
  assert.equal(b.stream, true);
});
test("紀錄不含個案內容", async () => {
  const { logs } = await run({});
  assert.deepEqual(logs.map((l) => JSON.parse(l).result), ["started", "done"]);
  for (const l of logs) assert.doesNotMatch(l, /秘密|轉職|先穩住/);
  assert.equal(JSON.parse(logs[1]).output_tokens, 20);
});
test("拒答、截斷、忙線、金鑰錯誤、中途斷線都不會被當成完成", async () => {
  const last = async (o) => (await run(o)).lines.at(-1);
  assert.deepEqual(await last({ stop: "refusal" }), { error: "refused" });
  assert.deepEqual(await last({ stop: "max_tokens" }), { error: "cut_off" });
  assert.deepEqual(await last({ status: 429 }), { error: "busy" });
  assert.deepEqual(await last({ status: 401 }), { error: "ai_setup" });
  assert.ok((await last({ cut: true })).error);
});
test("通行碼不對、沒設定或太短：不呼叫 AI", async () => {
  for (const [gate, code, status] of [[codeGate(CODE), "錯的", 401], [codeGate(CODE), "", 401], [codeGate(undefined), CODE, 503], [codeGate("short"), "short", 503]]) {
    const r = await run({}, req({ kind: "benread", input }, code), gate);
    assert.equal(r.status, status); assert.equal(r.calls.length, 0);
    assert.equal(r.logs.length, 1); assert.equal(JSON.parse(r.logs[0]).status, status);
    if (code) assert.ok(!r.logs[0].includes(code)); // 紀錄不留通行碼
  }
});
test("不合格的內容：不呼叫 AI", async () => {
  const bad = ["不是 JSON", "null", { kind: "chat", input }, { kind: "ben" }, { kind: "deep", input }, { kind: "ben", input: { ...input, q: "字".repeat(2001) } }, { kind: "ben", input: { ...input, sea: { 人: "冬", 地: "春", 天: "constructor" } } },
    { kind: "ben", input: { ...input, mv: [6] } }, { kind: "ben", input: { ...input, awSel: ["0-1"] } }, { kind: "ben", input: { ...input, prep: [1] } }, { kind: "ben", input, pad: "x".repeat(200_001) }];
  for (const b of bad) { const r = await run({}, req(b)); assert.equal(r.status, 400, JSON.stringify(b).slice(0, 80)); assert.equal(r.calls.length, 0); }
});
test("使用者離開時，停止向 AI 要內容", async () => {
  const ai = await fakeAI({ chunks: Array(100).fill("字"), delay: 20 });
  const ac = new AbortController();
  const h = createInterpret({ client: new Anthropic({ apiKey: "t", baseURL: ai.url }), authorize: () => null, model: "m", effort: "low", log() {} });
  const reader = (await h(req({ kind: "ben", input }, CODE, { signal: ac.signal }))).body.getReader();
  await reader.read(); ac.abort();
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(ai.calls[0].closed, true); ai.close();
});
test("合法的個案狀態經過檢查後，提示詞不變", () => {
  let n = 0;
  for (const c of cases()) if (n++ % 7 === 0) for (const kind of KINDS) assert.equal(buildPrompt(kind, parseRequest({ kind, input: c }).input), buildPrompt(kind, c));
});
test("瀏覽器端不引用提示詞", () => {
  for (const f of ["../src/main.js", "../src/ai.js", "../../core/app.js", "../../core/view.js"]) assert.doesNotMatch(fs.readFileSync(new URL(f, import.meta.url), "utf8"), /from ".*prompts\.js"/);
});

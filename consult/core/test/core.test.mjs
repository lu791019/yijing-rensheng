import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { G, linesOf, changed, nuclear, pickedText, focusOf } from "../rules.js";
import { buildPrompt, KINDS } from "../prompts.js";
import { cleanOutput } from "../output.js";
import { digest } from "./cases.mjs";

const golden = JSON.parse(fs.readFileSync(new URL("./golden.json", import.meta.url), "utf8"));

// golden.json 由拆檔前（1.0.16）的程式產生。刻意改提示詞或卦文時，執行：UPDATE_GOLDEN=1 npm test
test("64 卦的本卦、互卦、變卦、覺察句與六種提示詞，都和標準答案一致", () => {
  const now = digest((c) => {
    const p = linesOf(c.sea).join("");
    return {
      key: p,
      rules: { ben: p, hu: nuclear(p), bian: changed(p, c.mv), focus: focusOf(c.mv.length), picked: pickedText(p, c.mv, c.awSel) },
      prompts: Object.fromEntries(KINDS.map((k) => [k, buildPrompt(k, c)])),
    };
  });
  if (process.env.UPDATE_GOLDEN) return fs.writeFileSync(new URL("./golden.json", import.meta.url), JSON.stringify(now, null, 1) + "\n");
  assert.equal(Object.keys(now).length, 64);
  assert.deepEqual(now, golden);
});

test("64 卦的互卦與任意變卦都查得到", () => {
  for (const p of Object.keys(G)) {
    assert.ok(G[nuclear(p)]);
    for (let m = 0; m < 64; m++) assert.ok(G[changed(p, [0, 1, 2, 3, 4, 5].filter((i) => m & (1 << i)))]);
  }
});

test("還沒選完三層時，未選的爻是 null", () => {
  assert.deepEqual(linesOf({ 人: "春" }), [null, null, 1, 0, null, null]);
});

test("AI 輸出整理：去掉開場白與 Markdown 符號", () => {
  assert.equal(cleanOutput("好的，以下是解讀：\n## 【現在的處境】\n**重點**"), "【現在的處境】\n重點");
});

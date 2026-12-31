import test from "node:test";
import assert from "node:assert/strict";
import { createCases } from "../src/cases.js";
const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const item = (t) => ({ t, done: false });

test("不同代號的背景與準備互不相通，回到原代號時還在", () => {
  const c = createCases(store());
  c.setCode("A023"); c.setBg("甲的背景"); c.setPrep("工作發展", [item("甲的準備")]);
  assert.equal(c.setCode("B001"), "switched");
  assert.equal(c.bg(), ""); assert.deepEqual(c.prep("工作發展"), []);
  c.setBg("乙的背景");
  c.setCode("ａ023 ");
  assert.equal(c.bg(), "甲的背景"); assert.equal(c.prep("工作發展")[0].t, "甲的準備");
});
test("大小寫與全形視為同一位", () => { const c = createCases(store()); c.setCode("A1"); assert.equal(c.setCode("ａ1"), "same"); });
test("沒填代號的資料：補填後歸到該代號；清除後不留", () => {
  const c = createCases(store());
  c.setBg("先寫的背景"); assert.equal(c.setCode("A"), "named"); assert.equal(c.bg(), "先寫的背景");
  c.setCode(""); assert.equal(c.bg(), "");
  c.setBg("暫存"); c.clearAnon(); assert.equal(c.bg(), "");
});
test("補填的代號已有資料時合併，不覆蓋", () => {
  const c = createCases(store());
  c.setCode("A"); c.setBg("舊"); c.setPrep("x", [item("1")]);
  c.setCode(""); c.setBg("新"); c.setPrep("x", [item("1"), item("2")]);
  c.setCode("A"); assert.equal(c.bg(), "舊\n新"); assert.deepEqual(c.prep("x").map((i) => i.t), ["1", "2"]);
});
test("更正代號：資料搬過去，舊代號不留", () => {
  const c = createCases(store());
  c.setCode("A02"); c.setBg("甲"); c.setCode("A023"); c.rename("A02");
  assert.equal(c.bg(), "甲"); c.setCode("A02"); assert.equal(c.bg(), "");
});
test("舊版未分個案的資料不自動套用", () => {
  const c = createCases(store({ "yjrs-bg-v1": "舊版背景", "yjrs-prep-v1": JSON.stringify({ 工作發展: [item("舊版準備")] }) }));
  c.setCode("A"); assert.equal(c.bg(), ""); assert.deepEqual(c.prep("工作發展"), []);
  assert.equal(c.oldBg(), "舊版背景"); assert.equal(c.oldPrep("工作發展").length, 1);
});

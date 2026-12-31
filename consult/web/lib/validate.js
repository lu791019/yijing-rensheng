// 檢查瀏覽器送來的個案狀態。只留認得的欄位，長度有上限；不合格就拒絕，不默默截短
import { S, LAY, ITEM } from "../../core/rules.js";
import { KINDS } from "../../core/prompts.js";

export class BadInput extends Error {}
const MAX_THREAD = 20;

function text(v, max, name, required = false) {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") throw new BadInput(name + "格式不正確");
  v = v.trim();
  if (required && !v) throw new BadInput("缺少" + name);
  if (v.length > max) throw new BadInput(name + "太長，請縮短到 " + max + " 字以內");
  return v;
}
const list = (v, max, name) => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > max) throw new BadInput(name + "格式不正確或項目太多");
  return v;
};
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

export function parseRequest(body) {
  const { kind, input } = obj(body), i = obj(input);
  if (!KINDS.includes(kind)) throw new BadInput("不支援的解讀種類");

  const sea = {};
  for (const { k } of LAY) {
    const s = obj(i.sea)[k];
    if (typeof s !== "string" || !Object.hasOwn(S, s)) throw new BadInput("天地人還沒選完");
    sea[k] = s;
  }
  const mv = [...new Set(list(i.mv, 6, "變爻"))];
  if (!mv.every((n) => Number.isInteger(n) && n >= 0 && n < 6)) throw new BadInput("變爻格式不正確");
  const awSel = [...new Set(list(i.awSel, 12, "點選的句子"))];
  const known = new Set([0, 1, 2, 3, 4, 5].flatMap((n) => ITEM[n % 3].map((q) => n + "-" + q)));
  if (!awSel.every((x) => known.has(x))) throw new BadInput("點選的句子格式不正確");

  const c = obj(i.counselor), p = obj(i.previous);
  return {
    kind,
    input: {
      cat: text(i.cat, 40, "問事分類", true),
      q: text(i.q, 2000, "主述", true),
      sea, mv: mv.sort(), awSel: awSel.sort(),
      counselor: { name: text(c.name, 20, "諮詢師名稱") || "諮詢師", style: text(c.style, 10, "陪伴的口吻"), custom: text(c.custom, 500, "自訂口吻") },
      background: text(i.background, 4000, "背景摘要"),
      prep: list(i.prep, 100, "我的準備").map((x) => ({ t: text(obj(x).t, 500, "準備項目", true), done: obj(x).done === true })),
      question: text(i.question, 1000, "追問", kind === "deep"),
      thread: list(i.thread, 500, "先前追問").slice(-MAX_THREAD).map((x) => ({ q: text(obj(x).q, 1000, "先前追問"), a: text(obj(x).a, 8000, "先前回應") })),
      previous: { benread: text(p.benread, 8000, "前次解讀"), hu: text(p.hu, 8000, "前次解讀"), bian: text(p.bian, 8000, "前次解讀") },
    },
  };
}

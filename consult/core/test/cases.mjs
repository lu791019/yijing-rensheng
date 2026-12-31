// 比對用案例：天地人各四季，剛好涵蓋 64 卦；每卦再配 8 種點選（0～6 個變爻）
import { createHash } from "node:crypto";
const SEASONS = ["春", "夏", "秋", "冬"];
const ITEM = [[3, 6], [2, 5], [1, 4]];
const PICKS = [[], [0], [3, 5], [1, 2, 4], [0, 1, 2, 3], [0, 1, 3, 4, 5], [0, 1, 2, 3, 4, 5], [5]];
const STYLES = [["溫暖陪伴", ""], ["務實行動", ""], ["教練提問", ""], ["自訂", "幽默、直接"], ["自訂", ""]];
export const KINDS = ["ben", "benread", "hu", "bian", "report", "deep"];

export function* cases() {
  let n = 0;
  for (const 人 of SEASONS) for (const 地 of SEASONS) for (const 天 of SEASONS) {
    for (const mv of PICKS) {
      const awSel = mv.flatMap((i, k) => (k % 2 ? ITEM[i % 3] : [ITEM[i % 3][(n + k) % 2]]).map((q) => i + "-" + q));
      const [style, custom] = STYLES[n % STYLES.length];
      yield {
        cat: n % 3 ? "工作發展" : "搬家", q: "如果想轉換工作，目前適合嗎？" + n, sea: { 人, 地, 天 }, mv, awSel,
        counselor: { name: n % 2 ? "輝哥" : "小美", style, custom },
        background: n % 4 ? "" : "三年資歷，家人支持",
        prep: n % 3 ? [] : [{ t: "整理作品集", done: true }, { t: "存生活費", done: false }],
        question: "那我什麼時候開始？",
        thread: n % 2 ? [{ q: "先問一題", a: "先前回應" }, { q: "還沒回", a: "" }] : [],
        previous: n % 5 ? { benread: "本卦解讀", hu: "互卦解讀", bian: "" } : {},
      };
      n++;
    }
  }
}
export const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
// 回傳 { 卦的六爻: { 種類: 雜湊 } }，每個雜湊涵蓋該卦的 8 種點選
export function digest(run) {
  const acc = {};
  for (const c of cases()) {
    const r = run(c);
    const a = (acc[r.key] ||= Object.fromEntries([...KINDS, "rules"].map((k) => [k, ""])));
    a.rules += JSON.stringify(r.rules) + "\n";
    for (const k of KINDS) a[k] += r.prompts[k] + "\n---\n";
  }
  return Object.fromEntries(Object.keys(acc).sort().map((h) => [h, Object.fromEntries(Object.entries(acc[h]).map(([k, v]) => [k, hash(v)]))]));
}

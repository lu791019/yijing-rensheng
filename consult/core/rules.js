// 起卦與變卦規則：純計算，不碰畫面、不碰瀏覽器，前端與伺服器共用
import { G, A } from "./data/hexagrams.js";

// 季節 → 該層兩爻（下、上）與說明
export const S = { 春: [1, 0, "如嶄新的開始"], 夏: [1, 1, "最鼎盛、活絡"], 秋: [0, 1, "接近完成、資源漸耗"], 冬: [0, 0, "志向難伸，仍懷轉機"] };
export const LAY = [
  { k: "人", t: "你自己的狀態", pos: [2, 3] },
  { k: "地", t: "身邊環境的狀態（公司或領域）", pos: [0, 1] },
  { k: "天", t: "大環境的狀態（產業與局勢）", pos: [4, 5] },
];
export const POS = ["初", "二", "三", "四", "五", "上"];
export const PL = ["地", "地", "人", "人", "天", "天"];
export const PM = ["事情的起點、基礎", "內在的核心、自己的位置", "轉折、過渡的關口", "接近外部、承受壓力", "主導、核心的位置", "終局，或已經過頭"];
export const ITEM = [[3, 6], [2, 5], [1, 4]]; // 卦內 下/中/上 爻 對應卡片題號
export const CATS = ["工作發展", "就業方向", "職場人際", "創業與副業", "學習進修", "家庭關係", "婚姻感情", "財務規劃", "身心平衡", "人生方向", "其他"];

/** 天地人選的季節 → 六爻（由下而上；還沒選的為 null） */
export function linesOf(sea) {
  const l = Array(6).fill(null);
  LAY.forEach((x) => { if (sea[x.k]) { const s = S[sea[x.k]]; l[x.pos[0]] = s[0]; l[x.pos[1]] = s[1]; } });
  return l;
}
/** 變卦：把變爻（0～5）的陰陽翻過來 */
export const changed = (p, mv) => { const m = new Set(mv); return p.split("").map((c, i) => (m.has(i) ? (c == "1" ? "0" : "1") : c)).join(""); };
/** 互卦：二三四爻為下卦、三四五爻為上卦 */
export const nuclear = (p) => p.slice(1, 4) + p.slice(2, 5);

/** 覺察句：第 i 爻的第 n 題 */
export const sentenceAt = (p, i, n) => A[i < 3 ? p.slice(0, 3) : p.slice(3)].items[n];
/** 第 i 爻被點選的題號；awSel 內容為「爻-題號」 */
export const pickedAt = (awSel, i) => { const s = new Set(awSel); return ITEM[i % 3].filter((n) => s.has(i + "-" + n)); };
export const pickedText = (p, mv, awSel) =>
  [...mv].sort().flatMap((i) => pickedAt(awSel, i).map((n) => POS[i] + "爻・" + PL[i] + "層打中的那一句：「" + sentenceAt(p, i, n) + "」")).join("\n");

const FOCUS = [
  "這次沒有明顯的轉動：先把現在的日子過穩，就是重點。",
  "一個位置在轉動：就看那裡，它是這次的轉折點。",
  "兩個位置在轉動：兩個都看，以上面那個為主。",
  "三個位置在轉動：你正走在轉換的路上，現在與之後一起看。",
  "四個位置在轉動：反而要看沒變的那兩個位置，下面那個優先。",
  "五個位置在轉動：看唯一沒變的那個位置，它是你的定錨。",
  "全部位置都在轉動：以轉變之後的卦為主，慢慢看。",
];
export const focusOf = (count) => FOCUS[count];
export { G, A };

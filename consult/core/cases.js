// 易理人生・個案資料：背景摘要與「我的準備」依個案代號分開保存，不同個案不會互相帶到
// - 代號不分大小寫、全形半形（a023＝A023）
// - 沒填代號時算「這一次」的暫存：換新議題或換下一位就清掉；補填代號後自動歸到那個代號
// - 1.0.15 以前的資料沒有分個案，無法判斷是誰的，所以不自動套用，由諮詢師決定帶入或刪掉
const K = "yjrs-cases-v2", OLD_BG = "yjrs-bg-v1", OLD_PREP = "yjrs-prep-v1";
export const caseKey = (code) => "c:" + String(code || "").normalize("NFKC").trim().toUpperCase();
const ANON = caseKey("");

export function createCases(storage) {
  let mem = {}, code = "";
  const parse = (k) => { try { const r = JSON.parse(storage.getItem(k) || "{}"); return r && typeof r === "object" && !Array.isArray(r) ? r : {}; } catch (e) { return null; } };
  const all = () => parse(K) || mem;
  const write = (a) => { mem = a; try { storage.setItem(K, JSON.stringify(a)); } catch (e) {} };
  const get = (a, k) => { const r = a[k] || {}; return { bg: typeof r.bg === "string" ? r.bg : "", prep: r.prep && typeof r.prep === "object" ? r.prep : {} }; };
  const put = (a, k, r) => {
    const prep = Object.fromEntries(Object.entries(r.prep).filter(([, l]) => Array.isArray(l) && l.length));
    if (r.bg.trim() || Object.keys(prep).length) a[k] = { bg: r.bg, prep }; else delete a[k];
  };
  const mergeList = (x, y) => { const out = (Array.isArray(x) ? x : []).slice(); (Array.isArray(y) ? y : []).forEach((i) => { if (i && !out.some((o) => o.t === i.t)) out.push(i); }); return out; };
  function move(from, to) {
    if (from === to) return;
    const a = all(), s = get(a, from), d = get(a, to);
    d.bg = !d.bg.trim() ? s.bg : !s.bg.trim() || d.bg.includes(s.bg.trim()) ? d.bg : d.bg + "\n" + s.bg;
    for (const c of Object.keys(s.prep)) d.prep[c] = mergeList(d.prep[c], s.prep[c]);
    put(a, to, d); delete a[from]; write(a);
  }
  const edit = (fn) => { const a = all(), k = caseKey(code), r = get(a, k); fn(r); put(a, k, r); write(a); };
  return {
    code: () => code,
    restored(r) { code = typeof r.cc === "string" ? r.cc : typeof r.code === "string" ? r.code.trim() : ""; },
    // 代號改變：回傳 "same"（同一位）／"named"（剛補上代號）／"switched"（換成另一位）
    setCode(next) {
      next = String(next || "").trim();
      const from = caseKey(code), to = caseKey(next);
      code = next;
      if (from === to) return "same";
      if (from === ANON) { move(ANON, to); return "named"; }
      return "switched";
    },
    rename(fromCode) { move(caseKey(fromCode), caseKey(code)); },
    clearAnon() { const a = all(); delete a[ANON]; write(a); },
    bg: () => get(all(), caseKey(code)).bg,
    setBg(t) { edit((r) => { r.bg = String(t); }); },
    prep(cat) { const l = get(all(), caseKey(code)).prep[cat]; return Array.isArray(l) ? l : []; },
    setPrep(cat, list) { edit((r) => { r.prep[cat] = list; }); },
    oldBg() { try { return (storage.getItem(OLD_BG) || "").trim(); } catch (e) { return ""; } },
    dropOldBg() { try { storage.removeItem(OLD_BG); } catch (e) {} },
    oldPrep(cat) { const l = (parse(OLD_PREP) || {})[cat]; return Array.isArray(l) ? l.filter((x) => x && typeof x.t === "string" && x.t.trim()) : []; },
    dropOldPrep(cat) { const a = parse(OLD_PREP) || {}; delete a[cat]; try { storage.setItem(OLD_PREP, JSON.stringify(a)); } catch (e) {} },
    merge: mergeList,
  };
}

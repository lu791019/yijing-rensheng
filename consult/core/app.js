// 諮詢 App 的組裝：畫面流程（view.js）加上個案、背景摘要、我的準備、報告段落。下載版與網站版共用。
import { MARKUP } from "./markup.js";
import { initView } from "./view.js";
import { createCases } from "./cases.js";
import { ASSET_NAMES } from "./asset-names.js";
import { BAGUA_RING } from "./bagua-ring.js";

const ASSETS = Object.fromEntries(ASSET_NAMES.map((n) => [n, "assets/" + n + ".webp"]));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- 報告：本卦＝現在的狀態、互卦＝處事的關鍵、變卦＝行動方案（AI 依個案情況產出） ---------- */
const RP_TITLE = { st: "本卦・現在的狀態", tr: "互卦・處事的關鍵", ac: "變卦・行動方案" };
function reportPart(text, part) {
  if (!text) return "";
  const title = RP_TITLE[part];
  const i = text.indexOf("【" + title + "】");
  if (i < 0) return "";
  const rest = text.slice(i + title.length + 2);
  const j = rest.indexOf("【");
  return rest.slice(0, j < 0 ? undefined : j).trim();
}
window.YJ_REPORT_PART = function (text, part) {
  const body = reportPart(text, part);
  return "<h4>" + RP_TITLE[part] + "</h4>" +
    (body ? '<div class="rp-ai">' + body.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => "<p>" + esc(x) + "</p>").join("") + "</div>"
          : '<p class="rp-note">這一段還沒整理好，稍後再開一次報告即可補上。</p>');
};
window.YJ_REPORT_TEXT = function (text, part) {
  const body = reportPart(text, part);
  return body ? RP_TITLE[part] + "：\n" + body + "\n" : "";
};

/* ---------- 背景摘要（選填）：只給 AI 參考，不印在報告上 ---------- */
const CASE = (window.YJ_CASE = createCases({ getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) }));
window.YJ_BG = () => CASE.bg().trim();
const button = (text, onclick) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn ghost sm"; b.textContent = text; b.onclick = onclick; return b; };
// 舊版（沒有分個案）留下的資料：由諮詢師決定帶入目前個案，或刪掉
function oldDataRow(text, take, drop) {
  const d = document.createElement("div");
  d.className = "yj-old";
  const s = document.createElement("span"); s.textContent = text;
  d.append(s, button("帶入這位個案", take), button("刪掉", drop));
  return d;
}
window.YJ_OLD_PREP = (box) => {
  const P = window.YJ_PREP, cat = P.cat(), old = CASE.oldPrep(cat);
  if (!old.length) return;
  const done = () => { CASE.dropOldPrep(cat); P.render(); };
  box.appendChild(oldDataRow("舊版留下 " + old.length + " 項準備（" + old.map((x) => x.t).join("、") + "），當時沒有分個案。", () => { P.save(CASE.merge(P.list(), old)); done(); }, done));
};
function injectBackground() {
  const q = document.getElementById("q");
  if (!q || document.getElementById("yjBg")) return;
  const box = document.createElement("div");
  box.className = "yj-bg";
  box.innerHTML = '<label class="f" for="yjBg">背景摘要（選填）</label>' +
    '<p class="stagehint" style="margin:0 0 6px">例如：身體限制、家庭與接送、過去工作經歷、已經試過的事。只給 AI 參考，讓建議更貼近個案，不會印在報告上。</p>' +
    '<textarea class="t" id="yjBg" placeholder="例如：47 歲，車禍後不能久坐久站；做過診所櫃檯、幼兒助教；會手繪，正在學 AI 繪圖"></textarea><div id="yjOldBg"></div>';
  const anchor = q.parentElement.querySelector("details.fold") || q;
  anchor.insertAdjacentElement("afterend", box);
  const t = document.getElementById("yjBg");
  t.addEventListener("input", () => CASE.setBg(t.value));
  window.YJ_BG_SHOW = () => {
    t.value = CASE.bg();
    const o = document.getElementById("yjOldBg"), old = CASE.oldBg();
    o.replaceChildren();
    if (!old) return;
    const done = () => { CASE.dropOldBg(); window.YJ_BG_SHOW(); };
    o.appendChild(oldDataRow("舊版留下的背景摘要，當時沒有分個案：「" + (old.length > 60 ? old.slice(0, 60) + "…" : old) + "」", () => { CASE.setBg(t.value.trim() ? t.value + "\n" + old : old); done(); }, done));
  };
  window.YJ_BG_SHOW();
}

/* ---------- 個案代號：放到最前面；換代號＝換一位個案 ---------- */
function injectCase() {
  const code = document.getElementById("code"), picked = document.getElementById("askPicked"), newq = document.getElementById("newq");
  if (!code || !picked || !newq || document.getElementById("yjCaseNote")) return;
  const label = code.previousElementSibling;
  const row = document.createElement("div"); row.className = "yj-case";
  const note = document.createElement("div"); note.id = "yjCaseNote"; note.setAttribute("role", "status");
  const hint = document.createElement("p"); hint.className = "stagehint";
  hint.textContent = "背景摘要和「我的準備」會依代號分開保存。沒填代號時只用在這一次，換議題或換個案就會清掉。";
  const next = () => {
    CASE.setCode(""); CASE.clearAnon(); code.value = ""; note.replaceChildren();
    newq.onclick();
  };
  row.append(code, button("換下一位個案", next));
  picked.after(label, row, hint, note);
  const end = button("換下一位個案", next); end.className = "btn ghost"; end.style.flex = "1"; end.id = "nextCase";
  newq.after(end);
  const commit = () => {
    const from = CASE.code(), before = window.YJ_FLOW.snapshot(), r = CASE.setCode(code.value);
    if (r === "same") { if (from !== CASE.code()) window.YJ_FLOW.saved(); return; }
    note.replaceChildren();
    if (r === "switched") {
      window.YJ_FLOW.reset();
      const s = document.createElement("span");
      s.textContent = "已從「" + from + "」換成" + (CASE.code() ? "「" + CASE.code() + "」" : "未填代號") + "，前一位的卦象、追問、背景和準備不會帶過來。主述還留在下面，請確認是不是這位個案的。";
      note.append(s, button("只是更正代號，還原", () => {
        CASE.rename(from); note.replaceChildren();
        window.YJ_FLOW.restore({ ...before, code: CASE.code(), cc: CASE.code(), q: document.getElementById("q").value });
        window.YJ_BG_SHOW();
      }));
    } else window.YJ_FLOW.saved();
    window.YJ_BG_SHOW();
  };
  code.addEventListener("change", commit);
  commit(); // 上次代號改到一半就關掉頁面時，補做一次
}

/* ---------- 加入我的準備：行動方案、第一步、接下來的準備，每一項都可以加入 ---------- */
const PREP_HEADS = /具體行動建議方案|變卦・行動方案|第一步|接下來的準備/;
function prepButtons(root) {
  if (!window.YJ_PREP || root.closest("[data-live]")) return; // 還在寫的段落先不放按鈕
  root.querySelectorAll("h5").forEach((h) => {
    if (!PREP_HEADS.test(h.textContent)) return;
    let el = h.nextElementSibling;
    while (el && el.tagName !== "H5") {
      if (el.tagName === "P" && !el.querySelector(".yj-prep") && el.textContent.trim().length > 6 && !/^目標[：:]/.test(el.textContent.trim())) {
        const text = el.textContent.trim().replace(/^[0-9０-９]+[.、．)]\s*/, "").replace(/^(第[一二三四五六七八九十]+步|本週|第\s*\d+[～~\-]?\d*\s*(週|個月))[：:]\s*/, "");
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "yj-prep";
        const has = () => window.YJ_PREP.list().some((x) => x.t === text);
        btn.textContent = has() ? "已在我的準備" : "＋ 加入我的準備";
        btn.disabled = has();
        btn.onclick = () => {
          const a = window.YJ_PREP.list();
          if (!a.some((x) => x.t === text)) { a.push({ t: text, done: false }); window.YJ_PREP.save(a); try { window.YJ_PREP.render(); } catch (e) {} }
          btn.textContent = "已加入「我的準備・" + window.YJ_PREP.cat() + "」"; btn.disabled = true;
        };
        el.appendChild(btn);
      }
      el = el.nextElementSibling;
    }
  });
}
function watchPrep() {
  const run = () => document.querySelectorAll("#readbox [id^=aio-], #deepThread .ai-msg").forEach(prepButtons);
  new MutationObserver(() => { clearTimeout(watchPrep.t); watchPrep.t = setTimeout(run, 300); }).observe(document.body, { childList: true, subtree: true });
}

/* ---------- 封面：太極＋先天八卦環（取代首頁插畫） ---------- */
function coverBagua() {
  const vis = document.querySelector("#p-home .vis");
  if (!vis || vis.querySelector(".yj-cover")) return;
  const img = vis.querySelector(".hero-art");
  if (img) img.remove();
  const wrap = document.createElement("div");
  wrap.className = "yj-cover";
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", "太極與先天八卦");
  wrap.innerHTML = '<div class="yj-glow"></div>' + BAGUA_RING;
  vis.appendChild(wrap);
  vis.classList.add("yj-has-cover");
}

/* ---------- 啟動 ---------- */
// interpret(kind, input, onText)：回傳 {text}；能邊寫邊顯示時，持續以「目前為止的全文」呼叫 onText
export function startApp(interpret) {
  const host = document.getElementById("app");
  host.innerHTML = MARKUP.replace(/assets\/([A-Za-z0-9-]+)\.webp/g, (_m, n) => ASSETS[n] || "");
  initView(interpret, ASSETS);
  coverBagua();
  injectBackground();
  injectCase();
  watchPrep();
}

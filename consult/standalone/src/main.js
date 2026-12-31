// 易理人生・獨立版入口：使用共用核心的畫面與流程（consult/core，源自木子的 Muse 版），
// 只換掉 AI 來源，並在設定與操作說明加上「搭配你自己的 AI」。
import { MARKUP } from "../../core/markup.js";
import { initView } from "../../core/view.js";
import { interpret, loadAI, saveAI, PROVIDERS, detectLocal, LAN_URLS } from "./ai.js";
import { createCases } from "./cases.js";
import { ASSET_NAMES } from "./asset-names.js";
import { BAGUA_RING } from "./bagua-ring.js";

const ASSETS = Object.fromEntries(ASSET_NAMES.map((n) => [n, "assets/" + n + ".webp"]));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- 沒有 AI 可用時：說明怎麼接上 AI，並可重新試一次 ---------- */
function errText(e) {
  const c = e && e.code;
  if (!c || c === "no_ai") return "";
  if (c === "no_key") return "還沒有填 AI 金鑰。請到「⚙ 設定」填入金鑰，或改選「自動」並用「啟動易理人生」開啟。";
  if (c === "tool_missing") return "電腦上找不到選定的 AI 工具。請確認已經安裝，或到「⚙ 設定」換一個。";
  if (c === "tool_failed") return "電腦上的 AI 工具沒有順利回應，可能還沒登入或額度已用完。請先打開它登入一次，再按「重新試一次」。";
  if (c === "timeout") return "AI 工具回應太久，已經停止。請按「重新試一次」。";
  if (c === "http_401" || c === "http_403") return "AI 金鑰無效或沒有權限，請到「⚙ 設定」檢查。";
  if (c === "http_429") return "AI 服務目前使用太頻繁或額度已用完，請稍後再按「重新試一次」。";
  if (c === "http_404") return "找不到這個模型名稱，請到「⚙ 設定」確認模型名稱。";
  return "這次 AI 沒有回應（可能是網路或服務問題），請按「重新試一次」。";
}
const GONE = "易理人生已經退出（右下角的圖示關掉了），程式和電腦的連線斷了，所以插畫卡和解讀都出不來。請回到資料夾，再雙擊一次「啟動易理人生」；使用時右下角的圖示要保留，不用時再按右鍵「退出」。";
function whereHint() {
  if (location.protocol === "file:") return "你是直接打開網頁檔，這樣 AI 接不上。請關掉這個頁面，改雙擊資料夾裡的「啟動易理人生」。";
  if (typeof claude !== "undefined") return "這個視窗沒有提供 AI。請在 claude.ai 網頁或 Claude App 裡打開易理人生的連結；第一次會詢問是否允許使用 Claude，按「允許」即可。";
  if (/^(127\.0\.0\.1|localhost|\d+\.\d+\.\d+\.\d+)$/.test(location.hostname)) return "電腦上還沒有找到 AI 工具。請先雙擊「安裝AI工具」安裝並登入一個，再回來按「重新試一次」。";
  return "請到右上角「⚙ 設定 → AI 來源」選一個 AI，或在設定裡填入 AI 金鑰。";
}
window.YJ_MANUAL = function (el, _prompt, retry, err) {
  if (!el) return;
  const local = location.protocol.startsWith("http") && /^(127\.0\.0\.1|localhost|\d+\.\d+\.\d+\.\d+)$/.test(location.hostname);
  if (local && !el.dataset.pinged && !(err && err.code === "launcher_gone")) {
    el.dataset.pinged = "1";
    fetch("/index.html?ping=" + Date.now(), { cache: "no-store" }).then(() => { el.dataset.pinged = "ok"; window.YJ_MANUAL(el, _prompt, retry, err); delete el.dataset.pinged; })
      .catch(() => { delete el.dataset.pinged; window.YJ_MANUAL(el, _prompt, retry, { code: "launcher_gone" }); });
    return;
  }
  const msg = (err && err.code === "launcher_gone") ? GONE : (errText(err) || whereHint());
  el.innerHTML =
    '<div class="yjm"><p class="yjm-lead"><b>解讀還沒產生：</b>' + esc(msg) + "</p>" +
    '<div class="yjm-row"><button class="btn gold sm yjm-retry">重新試一次</button><button class="btn ghost sm yjm-help">怎麼接上 AI？</button></div></div>';
  el.querySelector(".yjm-retry").onclick = () => retry && retry();
  el.querySelector(".yjm-help").onclick = () => { const h = document.getElementById("help"); if (h) { h.classList.add("on"); const t = h.querySelector("#yjInstall"); if (t) t.scrollIntoView(); } };
};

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

/* ---------- 設定：加上 AI 來源 ---------- */
function injectSettings() {
  const box = document.querySelector("#modal .box");
  if (!box || document.getElementById("aiSet")) return;
  const nav = box.querySelector(".nav");
  const wrap = document.createElement("div");
  wrap.id = "aiSet";
  wrap.innerHTML =
    '<label class="f">AI 來源</label><p class="stagehint" style="margin:0 0 6px">不綁任何一家 AI。「自動」會依開啟的地方選用：在 Claude 裡用 Claude；用「啟動易理人生」開啟時，用電腦上已登入的 AI 工具。</p>' +
    '<div class="radio" id="aiProv">' + Object.entries(PROVIDERS).map(([k, p]) => '<label><input type="radio" name="aiprov" value="' + k + '">' + esc(p.label) + "</label>").join("") + "</div>" +
    '<div id="aiLocal" hidden><label class="f" style="margin-top:10px">電腦上的 AI 工具</label><select class="t" id="aiTool"></select><p class="yj-local" id="aiLocalNote"></p></div>' +
    '<div id="aiKeyBox" hidden><input class="t" id="aiBase" placeholder="服務網址，例如 https://api.deepseek.com/v1" style="margin-top:8px" hidden>' +
    '<input class="t" id="aiKey" type="password" autocomplete="off" style="margin-top:8px">' +
    '<input class="t" id="aiModel" style="margin-top:8px">' +
    '<div class="tip">金鑰只存在這台裝置的瀏覽器，直接送到該 AI 服務，費用依該服務的方案計算。請勿在公用電腦使用。模型名稱若失效，請改成服務商目前提供的名稱。</div></div>';
  box.insertBefore(wrap, nav);
  const vis = () => {
    const p = (document.querySelector("[name=aiprov]:checked") || {}).value || "auto";
    document.getElementById("aiKeyBox").hidden = p === "auto";
    document.getElementById("aiLocal").hidden = p !== "auto" || !LOCAL.length;
    document.getElementById("aiBase").hidden = p !== "custom";
    document.getElementById("aiKey").placeholder = (PROVIDERS[p] || {}).keyHint || "金鑰";
    document.getElementById("aiModel").placeholder = "模型名稱" + ((PROVIDERS[p] || {}).model ? "（預設 " + PROVIDERS[p].model + "）" : "");
  };
  wrap.onchange = vis;
  const TOOLNAME = { gemini: "Gemini（Gemini CLI，Google 帳號免費）", codex: "ChatGPT（透過 Codex，用 ChatGPT 帳號登入）", claude: "Claude（Claude Code，Claude 帳號）" };
  let LOCAL = [];
  detectLocal().then((t) => {
    LOCAL = t;
    const sel = document.getElementById("aiTool");
    sel.innerHTML = t.map((k) => '<option value="' + k + '">' + esc(TOOLNAME[k] || k) + "</option>").join("");
    document.getElementById("aiLocalNote").textContent = (t.length ? "已在這台電腦找到 " + t.length + " 個 AI 工具，解讀會直接產生。" : "") + (LAN_URLS.length ? "　手機、平板（同一個 Wi-Fi）請輸入：" + LAN_URLS.join(" 或 ") : "");
    fill();
  });
  const fill = () => {
    const c = loadAI();
    if (LOCAL.length) document.getElementById("aiTool").value = LOCAL.includes(c.tool) ? c.tool : LOCAL[0];
    document.querySelectorAll("[name=aiprov]").forEach((r) => (r.checked = r.value === c.provider));
    document.getElementById("aiKey").value = c.key; document.getElementById("aiModel").value = c.model; document.getElementById("aiBase").value = c.base;
    vis();
  };
  document.getElementById("gear").addEventListener("click", fill);
  document.getElementById("sSave").addEventListener("click", () => {
    const provider = (document.querySelector("[name=aiprov]:checked") || {}).value || "auto";
    saveAI({ provider, key: document.getElementById("aiKey").value.trim(), model: document.getElementById("aiModel").value.trim(), base: document.getElementById("aiBase").value.trim(), tool: document.getElementById("aiTool").value || "" });
  }, true);
  fill();
}

/* ---------- 操作說明：開啟方式改為獨立版 ---------- */
function patchHelp() {
  const t = document.querySelector("#help table");
  if (!t) return;
  t.outerHTML =
    "<table><tr><th>你的情況</th><th>AI 解讀怎麼來</th></tr>" +
    
    "<tr><td>用「啟動易理人生」開啟（電腦上已安裝 ChatGPT 的 Codex、Gemini CLI 或 Claude Code）</td><td>自動用電腦上已登入的 AI 工具產生，不用金鑰、不用複製貼上。Gemini CLI 用 Google 帳號免費使用。</td></tr>" +
    "<tr><td>在 Claude 裡開啟</td><td>自動用你自己的 Claude 帳號產生，第一次按同意即可。</td></tr>" +
    "<tr><td>到「⚙ 設定」填 AI 金鑰</td><td>直接產生。可選 Claude、ChatGPT、Gemini（有免費額度）或其他相容服務；手機、平板外出時也能用。</td></tr></table>" +
    '<h3 id="yjInstall">電腦第一次安裝（只要做一次）</h3><ol>' +
    "<li>Windows 不用另外安裝 Node.js（已內建，第一次使用時自動準備，約十幾秒）；Mac 請先到 nodejs.org 安裝 LTS 版。</li>" +
    "<li>雙擊「安裝AI工具」，選一個：ChatGPT（Codex，ChatGPT 帳號）、Gemini（Gemini CLI，Google 帳號<b>免費</b>）或 Claude（Claude Code）。裝好後依畫面登入一次。</li>" +
    "<li>之後雙擊「啟動易理人生」，瀏覽器會自動打開，解讀直接產生。Windows 不會出現黑色視窗，程式縮到螢幕右下角的「易」字圖示（看不到時按「^」展開）：雙擊圖示再打開；按右鍵可打開、看手機平板連線網址、<b>退出</b>。</li>" +
    "<li>不用時在右下角圖示按右鍵 →「退出」。退出後網頁上的插畫卡與解讀就無法載入，下次再雙擊「啟動易理人生」即可。Mac 則是關閉終端機視窗。</li></ol>" +
    "<h3>手機、平板</h3><ul><li>同一個 Wi-Fi：電腦雙擊「啟動易理人生-手機平板連線」，電腦會跳出小視窗顯示網址（含 6 位數配對碼，第一個已複製），在手機瀏覽器輸入；之後可在右下角圖示按右鍵 →「手機平板連線網址…」再看一次。</li>" +
    "<li>外出：用 Claude App 開 Claude 連結（免費帳號可），或在「⚙ 設定」填 AI 金鑰。</li></ul>" +
    "<h3>背景摘要與我的準備</h3><ul><li><b>背景摘要（選填）</b>：寫主述時，下方可以補充身體限制、家庭與接送、工作經歷等，AI 會一起參考，讓建議更貼近個案；不會印在報告上。依個案代號分開保存。</li>" +
    "<li><b>加入我的準備</b>：變卦的「具體行動建議方案」、追問的「第一步」「接下來的準備」，每一項後面都有「＋ 加入我的準備」。加入後依個案代號與問事分類保存，同一位個案下次同分類再來會自動出現，追問時 AI 也會參考已準備與未準備。</li></ul>" +
    "<h3>移除</h3><ul><li>AI 工具：雙擊「移除AI工具」。易理人生本身沒有安裝任何東西，刪除資料夾即可。</li></ul>";
}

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
  if (!window.YJ_PREP) return;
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
const host = document.getElementById("app");
host.innerHTML = MARKUP.replace(/assets\/([A-Za-z0-9-]+)\.webp/g, (_m, n) => ASSETS[n] || "");
initView(interpret, ASSETS);
injectSettings();
patchHelp();
coverBagua();
injectBackground();
injectCase();
watchPrep();
openWarn();
watchGone();
function watchGone() {
  if (!location.protocol.startsWith("http") || !/^(127\.0\.0\.1|localhost|\d+\.\d+\.\d+\.\d+)$/.test(location.hostname)) return;
  let shown = false;
  document.addEventListener("error", (e) => {
    if (shown || !(e.target instanceof HTMLImageElement)) return;
    fetch("/index.html?ping=" + Date.now(), { cache: "no-store" }).catch(() => {
      if (shown) return; shown = true;
      const d = document.createElement("div"); d.className = "yj-openwarn"; d.innerHTML = "<b>連線中斷：</b>" + GONE; document.body.prepend(d);
    });
  }, true);
}
function openWarn() {
  if (location.protocol !== "file:") return;
  const inZip = /\.zip[\\/]|\\temp\\|\/temp\//i.test(decodeURIComponent(location.pathname));
  const d = document.createElement("div");
  d.className = "yj-openwarn";
  d.innerHTML = inZip
    ? "<b>程式還在壓縮檔裡</b>：插畫卡與 AI 都無法使用。請先在下載的 ZIP 上按右鍵 →「全部解壓縮」，再到解壓後的資料夾雙擊「啟動易理人生」。"
    : "<b>你是直接打開網頁檔</b>：AI 接不上。請關掉這個頁面，到資料夾裡雙擊「啟動易理人生」。";
  document.body.prepend(d);
}

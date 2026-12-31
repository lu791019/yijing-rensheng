// 易理人生・網站版入口：共用核心的畫面，AI 由自己的伺服器產生
import { startApp, esc } from "../../core/app.js";
import { interpret, accessCode } from "./ai.js";

const MESSAGE = {
  no_key: "請輸入測試通行碼，輸入一次就會記在這台裝置。",
  not_ready: "網站還沒設定完成，請通知管理者。",
  ai_setup: "AI 服務的帳號設定或餘額有問題，請通知管理者。",
  busy: "現在使用的人比較多，請等一分鐘再試。",
  offline: "連線中斷，解讀沒有寫完。請確認網路後再試一次。",
  refused: "AI 這次沒有回答這個問題。可以換個說法再試一次。",
  cut_off: "解讀沒有寫完，請再試一次。",
};

// 解讀沒寫出來時：說明原因、重新試一次；通行碼不對時就地輸入
window.YJ_MANUAL = function (el, _prompt, retry, err) {
  if (!el) return;
  const code = (err && err.code) || "";
  const wrong = code === "no_key" && accessCode.get();
  const msg = wrong ? "通行碼不正確，請重新輸入。" : MESSAGE[code] || (code === "bad_input" && err.message) || "這次 AI 沒有回應，請再試一次。";
  el.innerHTML = '<div class="yjm"><p class="yjm-lead"><b>解讀還沒產生：</b>' + esc(msg) + "</p>" +
    '<form class="yjm-row">' + (code === "no_key" ? '<input class="t" type="password" autocomplete="off" aria-label="測試通行碼" placeholder="測試通行碼">' : "") +
    '<button class="btn gold sm">' + (code === "no_key" ? "開始解讀" : "重新試一次") + "</button></form></div>";
  el.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const i = el.querySelector("input");
    if (i) { if (!i.value.trim()) return i.focus(); accessCode.set(i.value.trim()); }
    if (retry) retry();
  };
};

startApp(interpret);
const help = document.querySelector("#help table");
if (help) help.outerHTML =
  "<p>打開網址、輸入測試通行碼就能使用，手機、平板、電腦都可以。</p><h3>資料放在哪裡</h3><ul>" +
  "<li>個案代號、主述、背景摘要、我的準備和解讀，只存在這台裝置的瀏覽器，換裝置看不到。</li>" +
  "<li>產生解讀時，主述、背景摘要、準備和追問會傳到本網站的伺服器，再交給 AI 服務（Anthropic）處理。本網站不保存這些內容；AI 服務會依它的規定保留一段時間（目前使用的模型為 30 天）。</li>" +
  "<li>請用代號，不要寫真實姓名、電話或其他能認出個案的資料。</li></ul>";

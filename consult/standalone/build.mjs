// 組裝易理人生獨立版：node consult/standalone/build.mjs
// 需要 esbuild（npm i -D esbuild）。輸出到 consult/standalone/dist/
// 木子的原始碼（consult/muse/client/src）不修改；只在打包時對 legacy.ts 做三處小補丁，
// 讓「沒有 AI 時」說明怎麼接上 AI 並可重新試一次，而不是只顯示「解讀暫時沒寫出來」。
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MUSE = path.join(HERE, "..", "muse", "client", "src");
const DIST = path.join(HERE, "dist");

const PATCHES = [
  // 報告「轉動的位置」只留位置，不列點選的句子（網頁版與文字版）
  [`esc(m.mv)+(m.hit?'<br>'+esc(m.hit).replace(/\\n/g,'<br>'):'')+'</td></tr></table>'`, `esc(m.mv)+'</td></tr></table>'`],
  [`'\\n轉動的位置：'+m.mv+'\\n'+(m.hit?m.hit+'\\n':'')`, `'\\n轉動的位置：'+m.mv+'\\n'`],
  // 1. 段落解讀：沒有接上 AI 時不重試，直接說明怎麼接上
  [
    "catch(e){if(!force){setTimeout(()=>runAI(k,true,idk),1500);return}",
    "catch(e){if(window.YJ_MANUAL&&e&&(e.code==='no_ai'||e.code==='no_key')){if($('ais-'+idk))$('ais-'+idk).textContent='';window.YJ_MANUAL($('aio-'+idk),'',()=>runAI(k,true,idk),e.code==='no_key'?e:null);return}if(!force){setTimeout(()=>runAI(k,true,idk),1500);return}",
  ],
  // 2. 段落解讀：AI 失敗時說明原因，並可重新試一次
  [
    "if($('aio-'+idk))$('aio-'+idk).innerHTML='<span class=\"st\">解讀暫時沒寫出來，請稍後再回來這一頁，會自動重新呈現。</span>'",
    "if($('aio-'+idk)){if(window.YJ_MANUAL)window.YJ_MANUAL($('aio-'+idk),'',()=>runAI(k,true,idk),e);else $('aio-'+idk).innerHTML='<span class=\"st\">解讀暫時沒寫出來，請稍後再回來這一頁，會自動重新呈現。</span>'}",
  ],
  // 3. 繼續追問：沒有 AI 或失敗時，在對話下方說明原因，可重新送出
  [
    "catch(e){item.a='解讀暫時沒寫出來，請稍後再送出一次，會沿同一卦象重新回應。'}",
    "catch(e){if(th!==st.deepThread){deepBusy=false;$('deepGo').disabled=false;return}if(window.YJ_MANUAL){deepBusy=false;$('deepGo').disabled=false;st.deepThread.pop();$('deepQ').value=q;renderThread();const box=document.createElement('div');$('deepThread').appendChild(box);window.YJ_MANUAL(box,'',()=>deepSend(),e&&e.code==='no_ai'?null:e);return}item.a='解讀暫時沒寫出來，請稍後再送出一次，會沿同一卦象重新回應。'}",
  ],
  // 4. AI 解讀的【諮詢師建議】標題跟著設定裡的諮詢師名稱改（例如「輝哥建議」）
  [
    "if(m)return '<h5>'+m[1]+'</h5>'",
    "if(m)return '<h5>'+(m[1]==='諮詢師建議'?esc(CFG.name)+'建議':m[1])+'</h5>'",
  ],
  // 5. 報告文字版同步
  [
    "(sec.ai?CFG.name+'陪你看：\\n'+sec.ai+'\\n':'')",
    "(sec.ai?CFG.name+'陪你看：\\n'+sec.ai.replace(/【諮詢師建議】/g,'【'+CFG.name+'建議】')+'\\n':'')",
  ],
  // 6. 變卦段：依點選的句子直接寫結果，不複述原句、不解釋為什麼打中
  [
    "先引用覺察時打中個案的那一句（個案親自點選的原句），說明它為什麼會打中；再接本卦爻辭原文與白話",
    "依覺察時個案點選的句子直接寫出結果，不要複述點選的原句，也不要解釋為什麼會打中；依序寫本卦爻辭原文與白話",
  ],
  // 7. 繼續追問：比照天賦的回應方式——直接回應 → 卦象依據 → 機會／留意 → 第一步 → 依時序的準備（本卦→互卦→變卦）
  [
    "繼續解讀，約 550 字，依序用以下標題：\\n【直接回應】先直接回答個案再問的問題，不繞圈，扣著原議題與主述。\\n【依據】點出依據：引用關鍵原文，並引用覺察時打中個案的那一句，依那一句與變爻爻位個別說明，不要套用制式模板；有變爻時結合變爻位置（爻位、地/人/天層）與書中處事特質，沒有變爻時依本卦說明。\\n【機會與留意】這個方向的機會在哪裡、要留意什麼。\\n【第一步】本週就能做的一步，具體到做什麼、做到哪裡算完成。\\n【諮詢師建議】陪個案把這一點談下去的引導重點。\\n【一句話收尾】一句陪伴感的話，送給個案。'",
    "繼續解讀，約 600 字。回應方式：先直接回應，再點出卦象依據，說明道理、機會與需要留意之處，建議現在可以先走的一步，最後依時序提出準備。依序用以下標題：\\n【直接回應】先用一兩句直接回答個案再問的問題，不繞圈，扣著原議題與主述。\\n【卦象怎麼看這件事】點出這個問題對應本卦（現在的處境）、互卦（過程的關鍵）、變卦（未來的行動方案）的哪一部分；引用一句關鍵原文並附白話，術語第一次出現時用一句話解釋。有變爻時依個案點選的句子與變爻位置（爻位、地/人/天層）說明，不要複述點選的原句、不要解釋為什麼會打中；沒有變爻時依本卦說明。\\n【機會】1 到 2 點，每點附上卦象依據。\\n【需要留意】1 到 2 點，每點附上卦象依據，以及可以怎麼避免。\\n【第一步】現在就可以開始的一步，依個案的情況與處事特質來寫，具體到做什麼、做到哪裡算完成。\\n【接下來的準備】依本卦→互卦→變卦的時序，分「現在」「過程中」兩段（有變爻時加「走向結果時」）提出準備；每一段都寫明理由、具體做法，以及準備好之後對個案的決定有什麼幫助。\\n【諮詢師建議】陪個案把這一點談下去的引導重點。不要提問、不要給追問。'",
  ],
  // 12. 繼續追問視窗上方：不再列出個案點選的句子
  [
    "+(hit?'<span class=\"deephit\">'+esc(hit)+'</span>':'')}",
    "}",
  ],
  // 8. 報告用：本卦＝狀態、互卦＝處事、變卦＝行動方案，依個案情況產出（參考易生涯架構，不套用書中文字）
  [
    "if(k==='benread')return head+",
    "if(k==='report')return head+'\\n'+guaFacts(p,'本卦',st.mv)+'\\n'+guaFacts(h,'互卦',null)+'\\n'+(mvs.length?guaFacts(q,'變卦',st.mv):'（本次沒有變爻，變卦與本卦相同）\\n')+mvt+'這是要放進諮詢報告的結果整理。請參考《易生涯》的架構——本卦看「狀態處境」、互卦看「處事特質」、變卦看「行動方案」——但不要照抄或套用書中文字，一切依個案的主述、天人地的選擇、點選的句子與變爻來寫，寫成只屬於這位個案的內容。\\n書中本卦狀態處境（參考，不要照抄）：'+G[p].st.join(' ')+'\\n約 650 字，依序用以下三個標題，每段都扣著個案的主述來寫：\\n【本卦・現在的狀態】個案此刻站在哪裡：手上的資源、卡住的地方、內在的感受。\\n【互卦・處事的關鍵】走向結果的過程中，個案的處事特質：容易怎麼做、優勢與盲點、需要調整的地方。\\n【變卦・行動方案】先寫目標，再依序列出具體步驟（第一步本週就能做），每一步寫明檢核點與要留意的風險。\\n不要提問、不要給追問。';\n if(k==='benread')return head+",
  ],
  // 9. 開啟報告時一併產生這一段
  [
    "await Promise.allSettled([ensureAI('benread'),ensureAI('hu'),ensureAI('bian')]);",
    "await Promise.allSettled([ensureAI('benread'),ensureAI('hu'),ensureAI('bian'),ensureAI('report')]);",
  ],
  // 10. 報告每段最後：以個案專屬的狀態／處事／行動方案取代書中原文
  [
    "+'<h4>專家解讀</h4>'+bookPart(g,sec.expert)+'</section>'",
    "+(window.YJ_REPORT_PART?window.YJ_REPORT_PART(AIC.report,sec.expert):'<h4>專家解讀</h4>'+bookPart(g,sec.expert))+'</section>'",
  ],
  // 11. 報告文字版同步
  [
    "'】'+g.n+' '+g.name+'\\n這一卦的意思：'",
    "'】'+g.n+' '+g.name+'\\n'+(window.YJ_REPORT_TEXT?window.YJ_REPORT_TEXT(AIC.report,sec.expert):'')+'這一卦的意思：'",
  ],
  // 13. 共用的覺察句子說明：扣著意思談，但不要複述原句、不要解釋為什麼會打中
  [
    "解讀時請引用並扣著它談，不要泛泛而談",
    "解讀時扣著它的意思談，但不要複述原句、不要解釋為什麼會打中，也不要泛泛而談",
  ],
  // 14. 背景摘要（諮詢師選填）：一起交給 AI 參考
  [
    "return '問事分類：'+catName()+'\\n個案主述：'+st.q+",
    "return '問事分類：'+catName()+'\\n個案主述：'+st.q+(window.YJ_BG&&window.YJ_BG()?'\\n背景摘要（諮詢師補充；請納入解讀與建議，但不要逐字複述）：'+window.YJ_BG():'')+",
  ],
  // 15. 背景摘要改變時，解讀要重新產生
  [
    "function aiSig(k){return [k,catName(),st.q,",
    "function aiSig(k){return [k,catName(),st.q,(window.YJ_BG?window.YJ_BG():''),",
  ],
  // 16. 我的準備：對齊新的追問段落名稱
  [
    "在【機會與留意】點出影響",
    "在【需要留意】點出影響",
  ],
  // 17. 讓「加入我的準備」按鈕能寫進同一份清單（依問事分類保存）
  [
    "function prepText(){",
    "window.YJ_PREP={list:()=>prepList(),save:a=>prepSave(a),render:()=>renderPrep(),cat:()=>catName()};function prepText(){",
  ],
  // 18. 我的準備：依「個案代號＋問事分類」保存（src/cases.js），不同個案不共用
  [
    "function prepList(){const r=prepAll()[catName()];",
    "function prepList(){const r=window.YJ_CASE.prep(catName());",
  ],
  [
    "function prepSave(list){try{const a=prepAll();a[catName()]=list;localStorage.setItem(PREPK,JSON.stringify(a))}catch(e){}}",
    "function prepSave(list){window.YJ_CASE.setPrep(catName(),list)}",
  ],
  [
    "依這個範疇整理要準備的事，勾起來的算已準備。日後同範疇再來，這份清單會自動出現",
    "依這位個案的這個範疇整理要準備的事，勾起來的算已準備。同一位個案（相同代號）日後同範疇再來，這份清單會自動出現",
  ],
  [
    " $('prepAdd').onclick=add;",
    " if(window.YJ_OLD_PREP)window.YJ_OLD_PREP(box);$('prepAdd').onclick=add;",
  ],
  // 19. 進度保存：一併記住目前是哪一位個案（代號欄打到一半還沒確認時，不會誤認）
  ["function snapshot(){return{v:2,", "function snapshot(){return{v:2,cc:window.YJ_CASE.code(),"],
  ["const r=readStored();if(!r)return false;", "const r=readStored();if(!r)return false;window.YJ_CASE.restored(r);"],
  // 20. 換新議題：沒填代號的暫存資料清掉；開放「換下一位個案」清除卦象與追問、以及更正代號時還原
  [
    "$('newq').onclick=()=>{AIC={};",
    "window.YJ_FLOW={snapshot,saved:()=>{st.code=$('code').value.trim();applyAskStage();saveState(true)},reset:()=>{AIC={};st.sea={};st.mv.clear();st.awSel.clear();st.deepQ='';st.deepThread=[];st.code=$('code').value.trim();$('deepQ').value='';$('readdeep').innerHTML='';st.tab='ben';drawActive=0;awIdx=0;readReached=0;reached=0;resumePage='ask';go('ask');saveState(true)},restore:s=>{const j=JSON.stringify({...s,ts:Date.now()});[localStorage,sessionStorage].forEach(x=>{try{x.setItem(SSK,j)}catch(e){}});AIC={};restoreState()}};\n$('newq').onclick=()=>{window.YJ_CASE.clearAnon();$('deepQ').value='';if(window.YJ_BG_SHOW)window.YJ_BG_SHOW();AIC={};",
  ],
  // 21. 追問還在等 AI 時就換了個案或議題：晚到的回應直接丟掉
  ["const item={q,a:''};st.deepThread.push(item);", "const item={q,a:''},th=st.deepThread;th.push(item);"],
  [
    "try{const r=await interpret(promptFor('deep'));item.a=r.text;",
    "try{const r=await interpret(promptFor('deep'));if(th!==st.deepThread){deepBusy=false;$('deepGo').disabled=false;return}item.a=r.text;",
  ],
  // 22. 操作說明同步
  ["「我的準備」依範疇保存，日後同範疇會自動出現", "「我的準備」依個案代號與範疇保存，同一位個案日後同範疇會自動出現"],
];

// 字級放大（視覺審視後的字級表）：木子原稿的字級偏小，打包時統一換算，不改原始碼。TYPE=0 可組裝原字級做對照
const TYPE_ON = process.env.TYPE !== "0";
function typeScale(px) {
  if (px <= 11.5) return 14;
  if (px <= 12.5) return 15;
  if (px <= 13.5) return 16;
  if (px <= 14.5) return 17;
  if (px <= 15.5) return 18; // 內文 18px
  if (px <= 16.5) return 19;
  if (px <= 17.5) return 20;
  if (px <= 18.5) return 21;
  if (px <= 19) return 22;
  if (px <= 20) return 23;
  return Math.round(px * 1.12);
}
function bumpType(css) {
  if (!TYPE_ON) return css;
  return css.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (_, n) => "font-size:" + typeScale(parseFloat(n)) + "px")
    .replace(/font-size:clamp\((\d+)px,([\d.]+)vw,(\d+)px\)/g, (_, a, v, c) => "font-size:clamp(" + Math.round(a * 1.06) + "px," + v + "vw," + Math.round(c * 1.04) + "px)");
}

const patchLegacy = {
  name: "patch-legacy",
  setup(b) {
    b.onLoad({ filter: /legacy\.ts$/ }, async (args) => {
      let src = await fs.promises.readFile(args.path, "utf8");
      for (const [from, to] of PATCHES) {
        const n = src.split(from).length - 1;
        if (n !== 1) throw new Error("legacy.ts 補丁位置找不到或不唯一（" + n + "）：" + from.slice(0, 60));
        src = src.replace(from, to);
      }
      return { contents: bumpType(src), loader: "ts" };
    });
  },
};

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });

await build({
  entryPoints: [path.join(HERE, "src", "main.js")],
  bundle: true,
  format: "iife",
  target: ["es2019", "safari13"],
  minify: true,
  outfile: path.join(DIST, "app.js"),
  plugins: [patchLegacy],
  logLevel: "warning",
});

// 樣式：木子的 theme.css 用 Tailwind v4，這裡正式編譯（掃描 muse 原始碼的 class），再接上獨立版的附加樣式
const TMP = path.join(HERE, ".build");
fs.mkdirSync(TMP, { recursive: true });
const theme = fs.readFileSync(path.join(MUSE, "theme.css"), "utf8");
fs.writeFileSync(path.join(TMP, "theme.css"), theme.replace('@import "tailwindcss";', '@import "tailwindcss" source("../../muse/client/src");'));
const twBin = path.join(HERE, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
execFileSync(process.execPath, [twBin, "-i", path.join(TMP, "theme.css"), "-o", path.join(TMP, "tw.css"), "--minify"], { cwd: HERE, stdio: "inherit" });
fs.writeFileSync(path.join(DIST, "app.css"), bumpType(fs.readFileSync(path.join(TMP, "tw.css"), "utf8") + "\n" + fs.readFileSync(path.join(HERE, "src", "standalone.css"), "utf8")) + (TYPE_ON ? "\n" + fs.readFileSync(path.join(HERE, "src", "type-fix.css"), "utf8") : ""));

for (const f of fs.readdirSync(path.join(MUSE, "assets"))) {
  if (f.endsWith(".webp")) fs.copyFileSync(path.join(MUSE, "assets", f), path.join(DIST, "assets", f));
}
const version = JSON.parse(fs.readFileSync(path.join(HERE, "version.json"), "utf8")).version;
fs.writeFileSync(
  path.join(DIST, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>易理人生．生涯諮詢</title><meta name="yj-version" content="${version}">
<link rel="stylesheet" href="app.css"></head>
<body><div id="app"></div><script src="app.js"></script></body></html>
`,
);
console.log("built", version, "→", DIST);

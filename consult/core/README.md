# 共用核心

下載版（`../standalone`）和之後的網站版共用這一份，內容只有一個來源。

| 檔案 | 內容 |
|---|---|
| `data/hexagrams.js` | 64 卦與八卦覺察句，一卦一行 |
| `rules.js` | 天地人 → 本卦、互卦、變卦、變爻重點。純計算 |
| `prompts.js` | 六種 AI 提示詞。純文字，不碰畫面 |
| `output.js` | 整理 AI 回覆（去開場白與符號） |
| `markup.js`、`view.js` | 畫面骨架與流程。只交出「個案狀態」，不含提示詞 |
| `app.js`、`cases.js` | 組裝畫面，加上個案切換、背景摘要、我的準備、報告段落 |
| `build-app.mjs` | 打包成網頁，下載版與網站版各自呼叫 |

`rules.js`、`prompts.js` 前端和伺服器都能用；網站版的瀏覽器端不應載入 `prompts.js`。

## 測試

```bash
npm test
```

`test/golden.json` 是拆檔前程式的輸出（64 卦 × 8 種點選 × 6 種提示詞）。刻意改提示詞或卦文後，用 `UPDATE_GOLDEN=1 npm test` 更新，並在提交說明寫明改了什麼。

## 和 `../muse` 的關係

拆自 `muse/client/src/legacy.ts`，並已併入下載版原本打包時才套用的修改。`muse/` 沒有更動，仍可獨立使用。之後 `legacy.ts` 若有新改動，不會自動進來：打包下載版時會出現提醒，需手動搬過來。樣式 `theme.css` 與插畫仍直接取自 `muse/`。

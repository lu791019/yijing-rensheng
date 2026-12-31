# 網站版（第一階段，建置中）

諮詢師打開網址就能帶個案，不用下載、不用自備 AI 帳號。畫面與內容來自 `../core`，這裡只有後端與網站入口。

## 目前做到

- 畫面、流程和下載版相同，解讀邊寫邊顯示。
- 瀏覽器只送「個案狀態」，提示詞由伺服器組；輸入有格式與長度檢查。
- 個案資料存在瀏覽器；伺服器不保存內容，紀錄只有解讀種類、結果代碼、用量與時間。
- 測試期以一組共用通行碼控管。

**還沒做**：個人登入、每人額度與全站花費上限、完整隱私說明與危機求助指引。做完之前，只給少數熟人測試，並在 Anthropic Console 設定花費上限。

## 環境變數

| 名稱 | 必填 | 說明 |
|---|---|---|
| `ANTHROPIC_API_KEY` | 是 | AI 金鑰，只放在伺服器 |
| `ACCESS_CODE` | 是 | 測試通行碼，至少 12 個字；沒設定時一律拒絕 |
| `AI_MODEL` | 否 | 預設 `claude-opus-5-6` |
| `AI_EFFORT` | 否 | 預設 `medium`；`low` 較省 |

## 本機執行

```bash
npm install
npm run build
ACCESS_CODE=自訂至少十二個字的通行碼 ANTHROPIC_API_KEY=你的金鑰 npm run dev
```

## 測試

```bash
npm test
```

測試連的是本機的假 AI 伺服器，不會產生費用。

## 部署到 Vercel

專案的 Root Directory 設為 `consult/web`，並保留「Include source files outside of the Root Directory」（預設開啟，因為會用到 `../core` 與 `../muse`），再填入上面的環境變數。`npm run build` 會把後端連同 `../core` 打包成 `.build/server.js`，因為 Vercel 的函式帶不到專案資料夾以外的檔案。

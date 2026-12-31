// 測試期的簡單門檻：所有測試者共用一組通行碼（環境變數 ACCESS_CODE）。
// 之後換成個人登入與額度時，只要換掉這個檔案。沒設定就一律拒絕，避免變成公開的免費 AI。
import { createHash, timingSafeEqual } from "node:crypto";

const sha = (s) => createHash("sha256").update(s).digest();
export function codeGate(expected) {
  const ready = typeof expected === "string" && expected.length >= 12;
  return (request) => {
    if (!ready) return { status: 503, code: "not_ready", message: "網站還沒設定通行碼（至少 12 個字）" };
    let given = "";
    try { given = decodeURIComponent(request.headers.get("x-access-code") || ""); } catch (e) {}
    return timingSafeEqual(sha(given), sha(expected)) ? null : { status: 401, code: "no_key", message: "通行碼不正確" };
  };
}

// POST /api/interpret：{kind, input} → 逐行 JSON 串流
//   {"t":"文字"}…… 最後一行是 {"done":true} 或 {"error":"代碼"}；沒有最後一行＝中途斷線
// 提示詞在這裡組，瀏覽器只送個案狀態。紀錄只有種類、結果代碼、用量與時間，不含任何個案內容。
import Anthropic from "@anthropic-ai/sdk";
import { buildPrompt, OUTPUT_RULES } from "../../core/prompts.js";
import { parseRequest, BadInput } from "./validate.js";

const MAX_BODY = 200_000;
const fail = (status, code, message) => Response.json({ code, message }, { status, headers: { "cache-control": "no-store" } });

export function errorCode(e) {
  if (e instanceof Anthropic.RateLimitError) return "busy";
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return "ai_setup";
  if (e instanceof Anthropic.APIConnectionError) return "ai_unreachable";
  if (e instanceof Anthropic.APIError && (e.type === "overloaded_error" || e.type === "rate_limit_error")) return "busy";
  if (e instanceof Anthropic.APIError && e.type === "billing_error") return "ai_setup";
  return "ai_failed";
}

/**
 * authorize(request)：通過回傳 null，否則回傳 {status, code, message}
 * client：Anthropic SDK 用戶端
 */
export function createInterpret({ client, authorize, model, effort, log = console.log }) {
  // 每個請求都留一筆（只有代碼），才分得出「沒送到」「被擋下」「AI 出錯」
  const note = (o) => log(JSON.stringify({ at: "interpret", ...o }));
  const reject = (status, code, message) => { note({ result: "rejected", status, code }); return fail(status, code, message); };
  return async function interpret(request) {
    if (request.method !== "POST") return reject(405, "method", "只接受 POST");
    const denied = await authorize(request);
    if (denied) return reject(denied.status, denied.code, denied.message);

    let job;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) throw new BadInput("內容太長");
      job = parseRequest(JSON.parse(raw));
    } catch (e) {
      if (e instanceof BadInput || e instanceof SyntaxError) return reject(400, "bad_input", e instanceof BadInput ? e.message : "內容格式不正確");
      throw e;
    }

    const started = Date.now();
    note({ kind: job.kind, result: "started" });
    const stream = client.beta.messages.stream({
      model,
      max_tokens: 16000, // 含思考用量；解讀本身約 250～650 字
      output_config: { effort },
      // 安全分類器誤判時，由服務端改用建議的備援模型重試
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content: buildPrompt(job.kind, job.input) + OUTPUT_RULES }],
    });
    const enc = new TextEncoder();
    let gone = false;
    const stop = () => { gone = true; stream.abort(); }; // 使用者離開就停，不繼續花費
    request.signal?.addEventListener("abort", stop, { once: true });

    const body = new ReadableStream({
      async start(ctl) {
        const send = (o) => { if (!gone) ctl.enqueue(enc.encode(JSON.stringify(o) + "\n")); };
        let end, usage, model_used;
        try {
          for await (const ev of stream) {
            if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") send({ t: ev.delta.text });
          }
          const m = await stream.finalMessage();
          usage = m.usage; model_used = m.model;
          end = m.stop_reason === "end_turn" ? { done: true } : { error: m.stop_reason === "refusal" ? "refused" : "cut_off" };
        } catch (e) {
          end = { error: gone ? "client_gone" : errorCode(e) };
        }
        note({ kind: job.kind, result: end.error || "done", model: model_used, input_tokens: usage?.input_tokens, output_tokens: usage?.output_tokens, ms: Date.now() - started });
        send(end);
        if (!gone) ctl.close();
      },
      cancel: stop,
    });
    return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
  };
}

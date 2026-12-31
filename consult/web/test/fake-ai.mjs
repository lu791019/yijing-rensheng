// 假的 Anthropic 伺服器：只在測試用，回應格式與正式的串流相同
import http from "node:http";
export async function fakeAI({ chunks = ["【現在的處境】\n", "先穩住。"], stop = "end_turn", status = 200, cut = false, delay = 0 } = {}) {
  const calls = [];
  const opt = { chunks, stop, status, cut, delay };
  const srv = http.createServer(async (req, res) => {
    let b = ""; for await (const c of req) b += c;
    const call = { headers: req.headers, body: JSON.parse(b), url: req.url, closed: false };
    calls.push(call); res.on("close", () => { call.closed = !res.writableEnded; });
    if (opt.status !== 200) { res.writeHead(opt.status, { "content-type": "application/json", "retry-after-ms": "1" }); return res.end(JSON.stringify({ type: "error", error: { type: opt.status === 429 ? "rate_limit_error" : "authentication_error", message: "x" } })); }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (type, o) => res.write("event: " + type + "\ndata: " + JSON.stringify({ type, ...o }) + "\n\n");
    ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: call.body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } } });
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const t of opt.chunks) { ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } }); if (opt.delay) await new Promise((r) => setTimeout(r, opt.delay)); }
    if (opt.cut) return res.destroy();
    ev("content_block_stop", { index: 0 });
    ev("message_delta", { delta: { stop_reason: opt.stop, stop_sequence: null }, usage: { output_tokens: 20 } });
    ev("message_stop", {}); res.end();
  });
  await new Promise((r) => srv.listen(Number(process.env.FAKE_PORT || 0), "127.0.0.1", r));
  return { url: "http://127.0.0.1:" + srv.address().port, calls, opt, close: () => { srv.closeAllConnections(); srv.close(); } };
}

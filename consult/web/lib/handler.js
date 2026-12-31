// 依環境變數組出正式的處理器（正式部署與本機測試共用）
import Anthropic from "@anthropic-ai/sdk";
import { codeGate } from "./access.js";
import { createInterpret } from "./interpret.js";

let handler;
export function interpretFromEnv(request) {
  handler ||= createInterpret({
    client: new Anthropic({ timeout: 120_000, maxRetries: 1 }),
    authorize: codeGate(process.env.ACCESS_CODE),
    model: process.env.AI_MODEL || "claude-opus-5-6",
    effort: process.env.AI_EFFORT || "medium",
  });
  return handler(request);
}

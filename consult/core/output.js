// AI 輸出整理：去掉開場白與 Markdown 符號
export function cleanOutput(t) {
  let s = String(t || "").replace(/\r/g, "");
  s = s.replace(/\*\*/g, "").replace(/^#{1,6}\s*/gm, "").replace(/^\s*[-*]\s+(?=【)/gm, "");
  const i = s.indexOf("【");
  if (i > 0 && i < 200) s = s.slice(i); // 去掉第一個標題前的開場白
  return s.trim();
}

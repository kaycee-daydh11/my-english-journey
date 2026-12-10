"use client";
import { useState } from "react";
import { Button, Notice, textareaClass } from "@/components/ui";

export type ExtractTarget = "auto" | "original_text" | "corrected_text" | "retold_text";

/** 纯浏览器端 OCR：截图不上传服务器，不消耗网站流量额度。 */
export default function ImageTextExtractor({
  onFill,
}: {
  onFill: (target: ExtractTarget, text: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function recognize() {
    if (!file) { setError("请先选择一张截图"); return; }
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(["eng", "chi_sim"], 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") setProgress(Math.round((m.progress || 0) * 100));
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const cleaned = String(data.text || "").replace(/\r/g, "").trim();
      if (!cleaned) throw new Error("没有识别到文字，换一张更清晰的截图试试");
      setText(cleaned);
      onFill("auto", cleaned);
    } catch (err: any) {
      setError(err.message || "识别失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-dashed border-[var(--color-border)] p-4">
      <div className="mb-2 text-sm font-semibold">从截图提取文字 <span className="font-normal text-xs text-[var(--color-muted)]">（可选 · 图片不会上传）</span></div>
      <p className="mb-3 text-xs text-[var(--color-muted)]">
        上传豆包/老师的聊天截图，自动识别英文并填到下面的输入框，识别后还可以手动改。
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => { setFile(e.target.files?.[0] || null); setError(null); }}
          className="max-w-full text-xs"
        />
        <Button type="button" tone="quiet" disabled={busy || !file} onClick={recognize}>
          {busy ? `识别中 ${progress}%` : "识别文字"}
        </Button>
      </div>
      {error && <div className="mt-3"><Notice kind="error">{error}</Notice></div>}
      {text && (
        <div className="mt-3 space-y-2">
          <div className="text-xs font-semibold text-[var(--color-muted)]">识别结果（可复制）</div>
          <textarea className={textareaClass} rows={5} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" tone="quiet" className="text-xs" onClick={() => onFill("auto", text)}>自动填入对应区域</Button>
            <Button type="button" tone="quiet" className="text-xs" onClick={() => onFill("original_text", text)}>填入原始表达</Button>
            <Button type="button" tone="quiet" className="text-xs" onClick={() => onFill("corrected_text", text)}>填入更正表达</Button>
            <Button type="button" tone="quiet" className="text-xs" onClick={() => onFill("retold_text", text)}>填入重新表达</Button>
          </div>
        </div>
      )}
    </div>
  );
}

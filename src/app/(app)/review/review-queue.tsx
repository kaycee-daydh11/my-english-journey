"use client";
import { useState } from "react";
import Link from "next/link";
import { completeReviewTask, skipReviewTask } from "../actions/data";
import { Button, En } from "@/components/ui";
import { REVIEW_RESULTS } from "@/lib/constants";

export default function ReviewQueue({ tasks }: { tasks: any[] }) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(0);

  const task = tasks[index];

  async function rate(result: string) {
    if (!task) return;
    setBusy(true);
    setError(null);
    try {
      await completeReviewTask(task.id, result as any, task.item_type);
      setIndex((i) => i + 1);
    } catch (err: any) {
      setError(err.message || "保存失败");
    } finally {
      setBusy(false);
    }
  }

  async function skip() {
    if (!task) return;
    setBusy(true);
    setError(null);
    try {
      await skipReviewTask(task.id);
      setSkipped((n) => n + 1);
      setIndex((i) => i + 1);
    } catch (err: any) {
      setError(err.message || "跳过失败");
    } finally {
      setBusy(false);
    }
  }

  if (!task) {
    return (
      <div className="rounded-lg border border-[var(--color-border)] p-6 text-center">
        <div className="mb-2 text-2xl">✅</div>
        <h2 className="mb-2 text-lg font-semibold">今天的复习完成了</h2>
        <p className="mb-4 text-sm text-[var(--color-muted)]">
          共处理 {tasks.length} 条{skipped > 0 ? `，跳过 ${skipped} 条` : ""}。明天继续就好。
        </p>
        <Link href="/dashboard" className="text-sm text-[var(--color-action)] underline">回到首页</Link>
      </div>
    );
  }

  const content = task.content;
  const isMistake = task.item_type === "mistake";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
        <span>第 {index + 1} / {tasks.length} 条 · 到期 {task.due_on}</span>
        <span>{isMistake ? "错误档案" : "表达素材"}</span>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] p-5">
        <p className="mb-4 text-xs text-[var(--color-muted)]">先在心里回想一遍，再点下面的自评，系统会自动安排下次复习。</p>

        {!content ? (
          <p className="text-sm text-[var(--color-mistake)]">这条内容已被删除，可以跳过。</p>
        ) : isMistake ? (
          <div className="space-y-3">
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">之前说错的</div>
              <div className="text-sm text-[var(--color-muted)] line-through"><En>{content.wrong_text}</En></div>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-[var(--color-action)]">正确说法</div>
              <div className="text-lg font-semibold text-[var(--color-action)]"><En>{content.correct_text}</En></div>
            </div>
            {content.explanation_zh && <p className="text-sm text-[var(--color-muted)]">{content.explanation_zh}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">试着想起它的意思</div>
              <div className="text-lg font-semibold"><En>{content.text_en}</En></div>
            </div>
            {content.meaning_zh && <p className="text-sm text-[var(--color-muted)]">含义：{content.meaning_zh}</p>}
            {content.example_en && <p className="text-sm font-serif text-[var(--color-muted)]"><En>例：{content.example_en}</En></p>}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold text-[var(--color-muted)]">这次回忆得怎么样？</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {REVIEW_RESULTS.map((r) => (
            <Button key={r.value} tone="quiet" disabled={busy} onClick={() => rate(r.value)} className="w-full text-left">
              <span className="font-semibold">{r.zh}</span>
              <span className="ml-2 text-xs text-[var(--color-muted)]">{r.hint}</span>
            </Button>
          ))}
        </div>
        {error && <p className="mt-2 text-sm text-[var(--color-mistake)]">{error}</p>}
        <button onClick={skip} disabled={busy} className="mt-3 text-xs text-[var(--color-muted)] underline">跳过这条</button>
      </div>
    </div>
  );
}

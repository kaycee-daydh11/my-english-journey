"use client";
import { completeReviewTask } from "../actions/data";
import { Button } from "@/components/ui";
import { REVIEW_RESULTS } from "@/lib/constants";
import { useState } from "react";

export default function ReviewTask({ task }: { task: any }) {
  const [busy, setBusy] = useState(false);

  async function handleResult(result: any) {
    setBusy(true);
    try {
      await completeReviewTask(task.id, result, task.item_type);
      window.location.reload();
    } catch (err) {
      setBusy(false);
      alert("保存失败：" + (err as any).message);
    }
  }

  return (
    <div className="rounded-lg border border-[var(--color-border)] p-4">
      <div className="mb-3 text-sm text-[var(--color-muted)]">到期：{task.due_on}</div>
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        {REVIEW_RESULTS.map(r => (
          <Button key={r.value} tone="quiet" disabled={busy} onClick={() => handleResult(r.value)} className="w-full text-xs">
            {r.zh}
          </Button>
        ))}
      </div>
    </div>
  );
}

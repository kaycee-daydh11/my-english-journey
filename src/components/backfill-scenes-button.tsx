"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { backfillSceneTags } from "@/app/(app)/actions/scenes";
import { Button, Notice } from "@/components/ui";

/** 一键给所有未分类的资料/表达补上场景标签。完成后刷新页面。 */
export default function BackfillScenesButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function run() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await backfillSceneTags();
      if (r.error) throw new Error(r.error);
      setMsg(`已补齐：资料 ${r.libraryUpdated} 条、表达 ${r.expressionsUpdated} 条。已手动分过的不会改动。`);
      setIsError(false);
      router.refresh();
    } catch (err: any) {
      setMsg(err.message || "补齐失败");
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" tone="quiet" onClick={run} disabled={busy} className="w-full text-xs">
        {busy ? "正在补齐…" : "一键补齐场景标签"}
      </Button>
      {msg && <Notice kind={isError ? "error" : "success"}>{msg}</Notice>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addMistakeToLibrary, addExpressionToLibrary } from "@/app/(app)/actions/library";

/** 把错误档案的纠正表达 / 表达素材库的条目加入资料库，避免重复录入。 */
export default function AddToLibraryButton({
  id,
  mode,
}: {
  id: string;
  mode: "mistake" | "expression";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onClick() {
    if (busy || done) return;
    setBusy(true);
    setErr(null);
    try {
      if (mode === "mistake") await addMistakeToLibrary(id);
      else await addExpressionToLibrary(id);
      setDone(true);
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        onClick={onClick}
        disabled={busy || done}
        className="text-xs text-[var(--color-action)] underline disabled:opacity-50"
      >
        {done ? "已加入 ✓" : busy ? "加入中…" : "加入资料库"}
      </button>
      {err && <span className="mt-0.5 text-[10px] text-[var(--color-mistake)]">{err}</span>}
    </span>
  );
}
